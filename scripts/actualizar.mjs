#!/usr/bin/env node
// Descarga las cifras más recientes de Banxico (SIE) y del INEGI (BIE) y actualiza src/data/series.json.
// Uso:  BANXICO_TOKEN=... INEGI_TOKEN=... node scripts/actualizar.mjs
// Si una fuente falla o no valida, conserva los datos anteriores de esa serie y sigue con las demás.

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { BANXICO, INEGI, INEGI_FUENTE, DESDE } from './fuentes.config.mjs';

const RAIZ = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ARCHIVO = process.env.SERIES_PATH ?? path.join(RAIZ, 'src/data/series.json');

const { BANXICO_TOKEN, INEGI_TOKEN } = process.env;
const fetchImpl = globalThis.__fetchMock ?? fetch;

const log = (...a) => console.log(...a);
const hoy = () => new Date().toISOString().slice(0, 10);
const sinAcentos = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const redondea = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

function valida(titulo, palabras) {
  const t = sinAcentos(titulo ?? '');
  return palabras.every(p => t.includes(sinAcentos(p)));
}

async function getJson(url, opciones = {}) {
  const r = await fetchImpl(url, { ...opciones, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

// ---------- Banxico SIE ----------
async function banxico(cfg, desde) {
  const url = `https://www.banxico.org.mx/SieAPIRest/service/v1/series/${cfg.id}/datos/${desde}/${hoy()}`;
  const j = await getJson(url, { headers: { 'Bmx-Token': BANXICO_TOKEN, Accept: 'application/json' } });
  const s = j?.bmx?.series?.[0];
  if (!s) throw new Error('respuesta sin series');
  if (!valida(s.titulo, cfg.debeContener)) throw new Error(`el título no coincide: "${s.titulo}"`);
  const datos = (s.datos ?? [])
    .filter(d => d.dato && d.dato !== 'N/E')
    .map(d => {
      const [dd, mm, aaaa] = d.fecha.split('/');
      return { fecha: `${aaaa}-${mm}-${dd}`, valor: Number(d.dato.replace(/,/g, '')) };
    })
    .filter(d => Number.isFinite(d.valor));
  if (!datos.length) throw new Error('sin observaciones');
  return { titulo: s.titulo, datos };
}

// ---------- INEGI BIE ----------
const INEGI_BASE = 'https://www.inegi.org.mx/app/api/indicadores/desarrolladores/jsonxml';

async function inegi(cfg) {
  // Valida el nombre oficial de la serie. Si el catálogo no responde, se confía en la clave
  // (las claves de fuentes.config.mjs se verificaron a mano en el BIE).
  let titulo = '';
  try {
    const meta = await getJson(`${INEGI_BASE}/CL_INDICATOR/${cfg.id}/es/${INEGI_FUENTE}/2.0/${INEGI_TOKEN}?type=json`);
    titulo = meta?.CODE?.[0]?.Description ?? '';
  } catch (e) {
    log(`    (aviso: no se pudo leer el catálogo del INEGI para ${cfg.id}: ${e.message})`);
  }
  if (titulo && !valida(titulo, cfg.debeContener)) throw new Error(`el título no coincide: "${titulo}"`);

  // Área geográfica nacional: "00" (formato actual) o "0700" (formato anterior del BIE)
  let j, ultimoError;
  for (const area of ['00', '0700']) {
    try {
      j = await getJson(`${INEGI_BASE}/INDICATOR/${cfg.id}/es/${area}/false/${INEGI_FUENTE}/2.0/${INEGI_TOKEN}?type=json`);
      break;
    } catch (e) { ultimoError = e; }
  }
  if (!j) throw ultimoError;
  const obs = j?.Series?.[0]?.OBSERVATIONS ?? [];
  const datos = obs
    .filter(o => o.OBS_VALUE !== null && o.OBS_VALUE !== '' && o.OBS_VALUE !== undefined)
    .map(o => ({ periodo: o.TIME_PERIOD, valor: Number(o.OBS_VALUE) }))
    .filter(d => Number.isFinite(d.valor));
  if (!datos.length) throw new Error('sin observaciones');
  return { titulo, datos };
}

// "2026/11" -> "2026-11" (mensual) · "2026/03" en serie trimestral -> "2026-T3"
function periodoInegi(p, trimestral) {
  const [a, sub] = p.split('/');
  if (!sub) return a;
  const n = Number(sub);
  return trimestral ? `${a}-T${n}` : `${a}-${String(n).padStart(2, '0')}`;
}

function esTrimestral(datos) {
  const subs = new Set(datos.map(d => Number(d.periodo.split('/')[1])).filter(Boolean));
  return subs.size > 0 && Math.max(...subs) <= 4;
}

// ---------- Transformaciones ----------
function aMensual(datos) {
  // Banxico mensual: fecha 2026-11-01 -> 2026-11
  return datos.map(d => ({ periodo: d.fecha.slice(0, 7), valor: redondea(d.valor) }));
}

function desdeAnio(serie, anio) {
  return serie.filter(d => Number(d.periodo.slice(0, 4)) >= anio);
}

// ---------- Principal ----------
async function paso(nombre, fn, resumen) {
  try {
    const r = await fn();
    resumen.push(`✔ ${nombre}: ${r}`);
    return true;
  } catch (e) {
    resumen.push(`✖ ${nombre}: se conservan los datos anteriores (${e.message})`);
    return false;
  }
}

export async function actualizar() {
  const actual = JSON.parse(await readFile(ARCHIVO, 'utf8'));
  const nuevo = structuredClone(actual);
  const resumen = [];
  let algunaOk = false;

  if (!BANXICO_TOKEN) resumen.push('• Falta BANXICO_TOKEN: se omiten inflación y tipo de cambio');
  else {
    algunaOk |= await paso('Inflación (Banxico)', async () => {
      const { datos } = await banxico(BANXICO.inflacion, DESDE);
      const serie = aMensual(datos);
      nuevo.inflacion = { frecuencia: 'mensual', serie, ultimo: serie.at(-1) };
      return `${serie.length} meses, último ${serie.at(-1).periodo} = ${serie.at(-1).valor} %`;
    }, resumen);

    algunaOk |= await paso('Tipo de cambio FIX (Banxico)', async () => {
      const desde = new Date(Date.now() - BANXICO.tipoCambio.dias * 864e5).toISOString().slice(0, 10);
      const { datos } = await banxico(BANXICO.tipoCambio, desde);
      const serie = datos.map(d => ({ periodo: d.fecha, valor: redondea(d.valor, 4) }));
      nuevo.tipoCambio = { frecuencia: 'diaria', serie, ultimo: serie.at(-1) };
      return `${serie.length} días, último ${serie.at(-1).periodo} = ${serie.at(-1).valor}`;
    }, resumen);
  }

  if (!INEGI_TOKEN) resumen.push('• Falta INEGI_TOKEN: se omiten desempleo, informalidad y PIB');
  else {
    for (const clave of ['desocupacion', 'informalidad']) {
      algunaOk |= await paso(`${INEGI[clave].descripcion} (INEGI)`, async () => {
        const { datos } = await inegi(INEGI[clave]);
        const serie = desdeAnio(datos.map(d => ({ periodo: periodoInegi(d.periodo, false), valor: redondea(d.valor, 1) }))
          .sort((a, b) => a.periodo.localeCompare(b.periodo)), 2018);
        nuevo[clave] = { frecuencia: 'mensual', serie, ultimo: serie.at(-1) };
        return `${serie.length} meses, último ${serie.at(-1).periodo} = ${serie.at(-1).valor} %`;
      }, resumen);
    }

    algunaOk |= await paso('PIB (INEGI)', async () => {
      const { datos } = await inegi(INEGI.pib);
      if (!esTrimestral(datos)) throw new Error('se esperaba una serie trimestral');
      const serie = desdeAnio(datos.map(d => ({ periodo: periodoInegi(d.periodo, true), valor: redondea(d.valor, 1) }))
        .sort((a, b) => a.periodo.localeCompare(b.periodo)), 2018);
      if (!serie.length) throw new Error('sin datos desde 2018');
      nuevo.pib = { frecuencia: 'trimestral', serie, ultimo: serie.at(-1) };
      return `${serie.length} trimestres, último ${serie.at(-1).periodo} = ${serie.at(-1).valor} %`;
    }, resumen);
  }

  if (algunaOk) nuevo.origen = 'api';
  const cambio = JSON.stringify({ ...nuevo, actualizado: 0 }) !== JSON.stringify({ ...actual, actualizado: 0 });
  if (cambio) nuevo.actualizado = new Date().toISOString();

  log('\nActualización de datos — ' + new Date().toISOString());
  resumen.forEach(l => log('  ' + l));

  if (cambio) {
    await writeFile(ARCHIVO, JSON.stringify(nuevo, null, 2) + '\n');
    log('\nDatos nuevos guardados en src/data/series.json');
  } else {
    log('\nSin cambios en los datos.');
  }
  return { cambio, resumen, nuevo };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  actualizar().catch(e => {
    // Nunca rompe la publicación: si algo inesperado falla, se publica con los datos que ya había.
    console.error('Error inesperado al actualizar:', e);
  });
}
