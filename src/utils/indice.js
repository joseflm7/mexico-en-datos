// Índice de búsqueda: convierte todos los datos de la página en registros buscables.
import { ESTADOS, RESUMEN_2025, SALUD, SERIES, ESCOLARIDAD_NACIONAL_2020 } from '../data/datos';
import { etiqueta, MESES_LARGOS } from './periodo';
import { miles } from './formato';

export const normaliza = s =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9.\s]/g, ' ');

// Palabras que la gente usa y su equivalente en los datos
const SINONIMOS = {
  desempleo: 'desocupacion', desempleados: 'desocupacion', paro: 'desocupacion',
  dolar: 'tipo cambio', dolares: 'tipo cambio', peso: 'tipo cambio', fix: 'tipo cambio',
  habitantes: 'poblacion', gente: 'poblacion', personas: 'poblacion',
  educacion: 'escolaridad', estudios: 'escolaridad', escuela: 'escolaridad',
  economia: 'pib', crecimiento: 'pib', producto: 'pib',
  precios: 'inflacion', inpc: 'inflacion',
  edomex: 'estado mexico', cdmx: 'ciudad mexico', df: 'ciudad mexico',
  seguro: 'salud',
  informal: 'informalidad'
};
const VACIAS = new Set(['de', 'del', 'la', 'el', 'en', 'y', 'los', 'las', 'que', 'cual', 'cuanto', 'cuantos', 'es', 'fue', 'tiene', 'hay', 'a', 'por', 'con']);

function tokens(q) {
  return normaliza(q).split(/\s+/).filter(t => t && !VACIAS.has(t))
    .flatMap(t => (SINONIMOS[t] ?? t).split(' '));
}

const TOTAL = ESTADOS.reduce((s, e) => s + e.poblacion, 0);
const rank = clave => [...ESTADOS].sort((a, b) => b[clave] - a[clave]).map(e => e.id);

function claveTexto(p) {
  // texto extra para que "noviembre 2026" o "2t 2026" encuentren el periodo
  const m = p.match(/^(\d{4})-(\d{2})/);
  const t = p.match(/^(\d{4})-T(\d)/);
  if (t) return `${t[1]} trimestre ${t[2]}t t${t[2]}`;
  if (m) return `${m[1]} ${MESES_LARGOS[m[2] - 1]}`;
  return p;
}

function serieARegistros(serie, { tema, nombre, seccion, sufijo = ' %', dec = 1, prefijo = '' }) {
  return serie.map(d => ({
    titulo: `${nombre} · ${etiqueta(d.periodo, true)}`,
    valor: `${prefijo}${d.valor.toFixed(dec)}${sufijo}`,
    seccion,
    texto: `${tema} ${claveTexto(d.periodo)}`,
    peso: 1
  }));
}

export function construirIndice() {
  const r = [];
  const rPob = rank('poblacion');
  const rEsc = rank('escolaridad');

  // Estados
  for (const e of ESTADOS) {
    const base = `${e.nombre} ${e.id} estado entidad`;
    r.push({
      titulo: `${e.nombre} · población 2020`,
      valor: `${miles(e.poblacion)} hab.`,
      detalle: `Lugar ${rPob.indexOf(e.id) + 1} de 32 · ${(e.poblacion / TOTAL * 100).toFixed(1)} % del país`,
      seccion: 'poblacion', estado: e.id,
      texto: `${base} poblacion habitantes`, peso: 3
    });
    r.push({
      titulo: `${e.nombre} · escolaridad promedio`,
      valor: `${e.escolaridad.toFixed(1)} años`,
      detalle: `Lugar ${rEsc.indexOf(e.id) + 1} de 32 · nacional ${ESCOLARIDAD_NACIONAL_2020} años`,
      seccion: 'poblacion', estado: e.id,
      texto: `${base} escolaridad educacion`, peso: 2
    });
  }

  // Indicadores principales (lo más reciente)
  const { inflacion, desocupacion, informalidad, pib, tipoCambio } = SERIES;
  r.push(
    { titulo: 'Población de México', valor: `${miles(RESUMEN_2025.poblacion)} hab.`, detalle: 'Encuesta Intercensal 2025', seccion: 'top', texto: 'poblacion mexico total nacional pais 2025 habitantes', peso: 6 },
    { titulo: 'Edad mediana', valor: `${RESUMEN_2025.edadMediana} años`, detalle: '2025', seccion: 'top', texto: 'edad mediana poblacion 2025', peso: 5 },
    { titulo: 'Escolaridad promedio nacional', valor: `${RESUMEN_2025.escolaridad} años`, detalle: `2025 · en 2020 era ${RESUMEN_2025.escolaridad2020}`, seccion: 'top', texto: 'escolaridad nacional mexico pais 2025', peso: 5 },
    { titulo: 'Hijos por mujer', valor: `${RESUMEN_2025.hijosPorMujer}`, detalle: `2025 · en 2020 era ${RESUMEN_2025.hijosPorMujer2020}`, seccion: 'top', texto: 'hijos mujer fecundidad natalidad 2025', peso: 4 },
    { titulo: 'Inflación más reciente', valor: `${inflacion.ultimo.valor.toFixed(2)} %`, detalle: etiqueta(inflacion.ultimo.periodo, true), seccion: 'economia', texto: `inflacion actual reciente hoy ultima ${claveTexto(inflacion.ultimo.periodo)}`, peso: 6 },
    { titulo: 'Desempleo más reciente', valor: `${desocupacion.ultimo.valor.toFixed(1)} %`, detalle: etiqueta(desocupacion.ultimo.periodo, true), seccion: 'economia', texto: `desocupacion actual reciente hoy ultima ${claveTexto(desocupacion.ultimo.periodo)}`, peso: 6 },
    { titulo: 'Informalidad laboral', valor: `${informalidad.ultimo.valor.toFixed(1)} %`, detalle: etiqueta(informalidad.ultimo.periodo, true), seccion: 'economia', texto: `informalidad laboral trabajo actual ${claveTexto(informalidad.ultimo.periodo)}`, peso: 6 },
    { titulo: 'Crecimiento del PIB más reciente', valor: `${pib.ultimo.valor.toFixed(1)} %`, detalle: etiqueta(pib.ultimo.periodo, true), seccion: 'economia', texto: `pib actual reciente ultimo ${claveTexto(pib.ultimo.periodo)}`, peso: 6 },
    { titulo: 'Tipo de cambio (FIX)', valor: `$${tipoCambio.ultimo.valor.toFixed(4)}`, detalle: etiqueta(tipoCambio.ultimo.periodo, true), seccion: 'economia', texto: `tipo cambio actual hoy ${claveTexto(tipoCambio.ultimo.periodo)}`, peso: 6 },
    { titulo: 'Población afiliada a servicios de salud', valor: `${SALUD.afiliados2020} %`, detalle: `2020 · en 2010 era ${SALUD.afiliados2010} %`, seccion: 'salud', texto: 'salud afiliacion afiliados 2020', peso: 5 },
    ...SALUD.instituciones.map(i => ({ titulo: `Afiliados al ${i.nombre}`, valor: `${i.valor} %`, detalle: 'de la población afiliada, 2020', seccion: 'salud', texto: `salud ${i.nombre} institucion`, peso: 3 }))
  );

  // Historial de cada serie
  r.push(
    ...serieARegistros(inflacion.serie, { tema: 'inflacion', nombre: 'Inflación', seccion: 'economia', dec: 2 }),
    ...serieARegistros(desocupacion.serie, { tema: 'desocupacion', nombre: 'Desempleo', seccion: 'economia' }),
    ...serieARegistros(informalidad.serie, { tema: 'informalidad', nombre: 'Informalidad', seccion: 'economia' }),
    ...serieARegistros(pib.serie, { tema: 'pib', nombre: 'Crecimiento del PIB', seccion: 'economia' }),
    ...serieARegistros(tipoCambio.serie, { tema: 'tipo cambio', nombre: 'Tipo de cambio', seccion: 'economia', sufijo: '', dec: 4, prefijo: '$' })
  );

  return r.map(x => ({ ...x, _n: normaliza(`${x.titulo} ${x.texto}`) }));
}

export function buscar(indice, q, limite = 8) {
  const ts = tokens(q);
  if (!ts.length) return [];
  const out = [];
  for (const reg of indice) {
    let puntos = 0;
    let todas = true;
    for (const t of ts) {
      const palabras = reg._n.split(' ');
      if (palabras.includes(t)) puntos += 3;
      else if (palabras.some(p => p.startsWith(t))) puntos += t.length >= 3 ? 2 : 0;
      else { todas = false; break; }
    }
    if (todas && puntos > 0) out.push({ reg, puntos: puntos + reg.peso });
  }
  return out.sort((a, b) => b.puntos - a.puntos).slice(0, limite).map(x => x.reg);
}
