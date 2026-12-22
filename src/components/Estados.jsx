import { useMemo, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { ESTADOS, ESCOLARIDAD_NACIONAL_2020, FUENTES } from '../data/datos';
import { opcionesBase } from '../charts/base';
import { miles, millones } from '../utils/formato';
import Tarjeta from './Tarjeta';

const METRICAS = {
  poblacion: { etiqueta: 'Población', sufijo: '', decimales: 0 },
  escolaridad: { etiqueta: 'Años de escolaridad', sufijo: ' años', decimales: 1 }
};

const TOTAL = ESTADOS.reduce((s, e) => s + e.poblacion, 0);

export default function Estados({ tema }) {
  const [metrica, setMetrica] = useState('poblacion');
  const [sel, setSel] = useState('VER');
  const m = METRICAS[metrica];

  const ordenados = useMemo(
    () => [...ESTADOS].sort((a, b) => b[metrica] - a[metrica]),
    [metrica]
  );
  const estado = ESTADOS.find(e => e.id === sel);
  const lugar = ordenados.findIndex(e => e.id === sel) + 1;
  const lugarPob = [...ESTADOS].sort((a, b) => b.poblacion - a.poblacion).findIndex(e => e.id === sel) + 1;
  const lugarEsc = [...ESTADOS].sort((a, b) => b.escolaridad - a.escolaridad).findIndex(e => e.id === sel) + 1;
  const difEsc = estado.escolaridad - ESCOLARIDAD_NACIONAL_2020;

  const data = {
    labels: ordenados.map(e => e.nombre),
    datasets: [{
      data: ordenados.map(e => e[metrica]),
      backgroundColor: ordenados.map(e => (e.id === sel ? tema.serie2 : tema.serie1)),
      borderRadius: 4,
      borderSkipped: 'start',
      barPercentage: 0.8,
      categoryPercentage: 0.9
    }]
  };

  const opciones = opcionesBase(tema, {
    horizontal: true, sufijo: m.sufijo, decimales: m.decimales,
    min: 0
  });
  opciones.scales.x.ticks.callback = v =>
    metrica === 'poblacion' ? `${v / 1e6} M` : `${v}`;
  opciones.onClick = (_e, els) => { if (els[0]) setSel(ordenados[els[0].index].id); };
  opciones.onHover = (e, els) => { e.native.target.style.cursor = els[0] ? 'pointer' : 'default'; };

  const controles = (
    <div className="segmentado" role="group" aria-label="Indicador">
      {Object.entries(METRICAS).map(([k, v]) => (
        <button key={k} aria-pressed={metrica === k} onClick={() => setMetrica(k)}>{v.etiqueta}</button>
      ))}
    </div>
  );

  return (
    <div className="estados">
      <Tarjeta
        titulo={metrica === 'poblacion' ? 'Población por estado' : 'Grado promedio de escolaridad por estado'}
        nota={metrica === 'poblacion'
          ? 'Habitantes en 2020. Haz clic en una barra para ver el estado.'
          : 'Años de estudio de la población de 15 años y más, 2020. Promedio nacional: 9.7 años.'}
        fuente={FUENTES.censo2020}
        alto={760}
        extra={controles}
        tabla={{
          columnas: ['#', 'Estado', 'Población', 'Escolaridad (años)'],
          filas: ordenados.map((e, i) => [i + 1, e.nombre, miles(e.poblacion), e.escolaridad.toFixed(1)])
        }}
      >
        <Bar data={data} options={opciones} />
      </Tarjeta>

      <aside className="tarjeta ficha">
        <label className="ficha-label" htmlFor="estado">Estado</label>
        <select id="estado" value={sel} onChange={e => setSel(e.target.value)}>
          {[...ESTADOS].sort((a, b) => a.nombre.localeCompare(b.nombre)).map(e => (
            <option key={e.id} value={e.id}>{e.nombre}</option>
          ))}
        </select>

        <dl>
          <div>
            <dt>Población 2020</dt>
            <dd>{miles(estado.poblacion)}</dd>
            <span className="sub">Lugar {lugarPob} de 32 · {(estado.poblacion / TOTAL * 100).toFixed(1)} % del país</span>
          </div>
          <div>
            <dt>Escolaridad promedio</dt>
            <dd>{estado.escolaridad.toFixed(1)} años</dd>
            <span className="sub">
              Lugar {lugarEsc} de 32 · {difEsc === 0 ? 'igual al' : `${Math.abs(difEsc).toFixed(1)} años ${difEsc > 0 ? 'arriba del' : 'abajo del'}`} promedio nacional
            </span>
          </div>
        </dl>
        <p className="ficha-nota">
          En la gráfica de {m.etiqueta.toLowerCase()}, {estado.nombre} está en el lugar <strong>{lugar}</strong>.
          {metrica === 'poblacion' && ` Equivale a ${millones(estado.poblacion, 2)} de habitantes.`}
        </p>
      </aside>
    </div>
  );
}
