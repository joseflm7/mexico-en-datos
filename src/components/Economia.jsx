import { Bar, Line } from 'react-chartjs-2';
import { PIB, INFLACION, META_BANXICO, DESOCUPACION, INFORMALIDAD_2025_T4, FUENTES } from '../data/datos';
import { opcionesBase, bandaPlugin } from '../charts/base';
import Tarjeta from './Tarjeta';

export function Pib({ tema }) {
  const data = {
    labels: PIB.map(d => (d.preliminar ? `${d.anio}*` : d.anio)),
    datasets: [{
      data: PIB.map(d => d.valor),
      backgroundColor: PIB.map(d => (d.valor < 0 ? tema.negativo : tema.serie1)),
      borderRadius: 4,
      borderSkipped: false,
      barPercentage: 0.6
    }]
  };
  const op = opcionesBase(tema, { sufijo: ' %' });
  return (
    <Tarjeta
      titulo="Crecimiento de la economía (PIB)"
      nota="Variación real anual. La caída de 2020 es por la pandemia. *2025 es estimación oportuna."
      fuente={FUENTES.pib}
      tabla={{ columnas: ['Año', 'Crecimiento'], filas: PIB.map(d => [d.anio + (d.preliminar ? '*' : ''), `${d.valor.toFixed(1)} %`]) }}
    >
      <Bar data={data} options={op} />
    </Tarjeta>
  );
}

export function Inflacion({ tema }) {
  const data = {
    labels: INFLACION.map(d => d.anio),
    datasets: [{
      data: INFLACION.map(d => d.valor),
      borderColor: tema.serie1,
      backgroundColor: tema.serie1,
      borderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      pointBorderColor: tema.surface,
      pointBorderWidth: 2,
      tension: 0
    }]
  };
  const op = opcionesBase(tema, { sufijo: ' %', decimales: 2, min: 0, max: 9 });
  op.plugins.banda = {
    min: META_BANXICO.min, max: META_BANXICO.max,
    color: tema.banda, textColor: tema.textMuted,
    label: 'Rango meta de Banxico (3 % ± 1)'
  };
  return (
    <Tarjeta
      titulo="Inflación"
      nota={"Aumento de precios en el año, medido a diciembre. En 2025 cerró en 3.69\u00a0%, dentro del rango de Banxico."}
      fuente={FUENTES.inpc}
      tabla={{ columnas: ['Año', 'Inflación'], filas: INFLACION.map(d => [d.anio, `${d.valor.toFixed(2)} %`]) }}
    >
      <Line data={data} options={op} plugins={[bandaPlugin]} />
    </Tarjeta>
  );
}

export function Desocupacion({ tema }) {
  const data = {
    labels: DESOCUPACION.map(d => d.anio),
    datasets: [{
      data: DESOCUPACION.map(d => d.valor),
      backgroundColor: tema.serie1,
      borderRadius: 4,
      borderSkipped: 'start',
      barPercentage: 0.55
    }]
  };
  const op = opcionesBase(tema, { sufijo: ' %', min: 0, max: 4 });
  return (
    <div className="salud">
      <div className="tarjeta salud-hero">
        <span className="kpi-etiqueta">Informalidad laboral</span>
        <div className="salud-cifras">
          <div>
            <strong className="hero">{INFORMALIDAD_2025_T4.toFixed(1)} %</strong>
            <span className="sub">de las personas ocupadas, 4.º trimestre de 2025</span>
          </div>
        </div>
        <div className="barra-progreso" role="img" aria-label={`${INFORMALIDAD_2025_T4} por ciento en la informalidad`}>
          <span style={{ width: `${INFORMALIDAD_2025_T4}%` }} />
        </div>
        <p className="nota">Más de la mitad trabaja sin prestaciones ni seguridad social. Por eso el desempleo es bajo: mucha gente que no encuentra empleo formal trabaja por su cuenta.</p>
        <p className="fuente">Fuente: <a href={FUENTES.enoe.url} target="_blank" rel="noreferrer">INEGI · ENOE</a></p>
      </div>
    <Tarjeta
      titulo="Desempleo"
      nota="Personas sin trabajo que buscan uno, % de la población económicamente activa."
      alto={240}
      fuente={FUENTES.enoe}
      tabla={{ columnas: ['Año', 'Tasa de desocupación'], filas: DESOCUPACION.map(d => [d.anio, `${d.valor.toFixed(1)} %`]) }}
    >
      <Bar data={data} options={op} />
    </Tarjeta>
    </div>
  );
}
