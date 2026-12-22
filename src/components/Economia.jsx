import { Bar, Line } from 'react-chartjs-2';
import { SERIES, META_BANXICO, FUENTES } from '../data/datos';
import { opcionesBase, bandaPlugin } from '../charts/base';
import { etiqueta } from '../utils/periodo';
import Tarjeta from './Tarjeta';

const FREQ = { anual: 'al cierre de cada año', mensual: 'por mes', trimestral: 'por trimestre', diaria: 'por día' };

function tabla(serie, nombre, sufijo = ' %', dec = 1) {
  return {
    columnas: ['Periodo', nombre],
    filas: [...serie].reverse().map(d => [etiqueta(d.periodo), `${d.valor.toFixed(dec)}${sufijo}`])
  };
}

// Menos etiquetas en el eje cuando hay muchos puntos
function ticksCompactos(op, serie) {
  op.scales.x.ticks.autoSkip = serie.length > 16;
  op.scales.x.ticks.maxRotation = 0;
  op.scales.x.ticks.maxTicksLimit = 10;
  op.plugins.tooltip.callbacks.title = items => etiqueta(serie[items[0].dataIndex].periodo, true);
}

export function Pib({ tema }) {
  const { serie, frecuencia, ultimo } = SERIES.pib;
  const data = {
    labels: serie.map(d => etiqueta(d.periodo)),
    datasets: [{
      data: serie.map(d => d.valor),
      backgroundColor: serie.map(d => (d.valor < 0 ? tema.negativo : tema.serie1)),
      borderRadius: 4,
      borderSkipped: false,
      barPercentage: serie.length > 16 ? 0.85 : 0.6
    }]
  };
  const op = opcionesBase(tema, { sufijo: ' %' });
  ticksCompactos(op, serie);
  return (
    <Tarjeta
      titulo="Crecimiento de la economía (PIB)"
      nota={`Variación real anual ${FREQ[frecuencia]}. Último dato: ${ultimo.valor.toFixed(1)}\u00a0% en el ${etiqueta(ultimo.periodo, true)}. La caída de 2020 es por la pandemia.`}
      fuente={FUENTES.pib}
      tabla={tabla(serie, 'Crecimiento')}
    >
      <Bar data={data} options={op} />
    </Tarjeta>
  );
}

export function Inflacion({ tema }) {
  const { serie, frecuencia, ultimo } = SERIES.inflacion;
  const muchos = serie.length > 24;
  const data = {
    labels: serie.map(d => etiqueta(d.periodo)),
    datasets: [{
      data: serie.map(d => d.valor),
      borderColor: tema.serie1,
      backgroundColor: tema.serie1,
      borderWidth: 2,
      pointRadius: muchos ? 0 : 4,
      pointHoverRadius: 6,
      pointBorderColor: tema.surface,
      pointBorderWidth: 2,
      tension: 0
    }]
  };
  const max = Math.max(10, Math.ceil(Math.max(...serie.map(d => d.valor)) + 2));
  const op = opcionesBase(tema, { sufijo: ' %', decimales: 2, min: 0, max });
  ticksCompactos(op, serie);
  op.plugins.banda = {
    min: META_BANXICO.min, max: META_BANXICO.max,
    color: tema.banda, textColor: tema.textMuted,
    label: 'Rango meta de Banxico (3 % ± 1)'
  };
  const dentro = ultimo.valor >= META_BANXICO.min && ultimo.valor <= META_BANXICO.max;
  return (
    <Tarjeta
      titulo="Inflación"
      nota={`Aumento de precios en 12 meses, ${FREQ[frecuencia]}. En ${etiqueta(ultimo.periodo, true)} fue de ${ultimo.valor.toFixed(2)}\u00a0%, ${dentro ? 'dentro' : 'fuera'} del rango de Banxico.`}
      fuente={FUENTES.inpc}
      tabla={tabla(serie, 'Inflación anual', ' %', 2)}
    >
      <Line data={data} options={op} plugins={[bandaPlugin]} />
    </Tarjeta>
  );
}

export function Desocupacion({ tema }) {
  const { serie, frecuencia, ultimo } = SERIES.desocupacion;
  const inf = SERIES.informalidad.ultimo;
  const linea = serie.length > 12;
  const ds = {
    data: serie.map(d => d.valor),
    backgroundColor: tema.serie1,
    borderColor: tema.serie1,
    borderRadius: 4,
    borderSkipped: 'start',
    barPercentage: 0.55,
    borderWidth: 2,
    pointRadius: 0,
    pointHoverRadius: 5
  };
  const data = { labels: serie.map(d => etiqueta(d.periodo)), datasets: [ds] };
  const op = opcionesBase(tema, { sufijo: ' %', min: 0, max: Math.max(5, Math.ceil(Math.max(...serie.map(d => d.valor)) + 1)) });
  ticksCompactos(op, serie);
  return (
    <div className="salud">
      <div className="tarjeta salud-hero">
        <span className="kpi-etiqueta">Informalidad laboral</span>
        <div className="salud-cifras">
          <div>
            <strong className="hero">{inf.valor.toFixed(1)} %</strong>
            <span className="sub">de las personas ocupadas, {etiqueta(inf.periodo, true)}</span>
          </div>
        </div>
        <div className="barra-progreso" role="img" aria-label={`${inf.valor} por ciento en la informalidad`}>
          <span style={{ width: `${inf.valor}%` }} />
        </div>
        <p className="nota">Más de la mitad trabaja sin prestaciones ni seguridad social. Por eso el desempleo es bajo: mucha gente que no encuentra empleo formal trabaja por su cuenta.</p>
        <p className="fuente">Fuente: <a href={FUENTES.enoe.url} target="_blank" rel="noreferrer">INEGI · ENOE</a></p>
      </div>
      <Tarjeta
        titulo="Desempleo"
        nota={`Personas sin trabajo que buscan uno, % de la población económicamente activa, ${FREQ[frecuencia]}. Último dato: ${ultimo.valor.toFixed(1)}\u00a0% en ${etiqueta(ultimo.periodo, true)}.`}
        alto={240}
        fuente={FUENTES.enoe}
        tabla={tabla(serie, 'Tasa de desocupación')}
      >
        {linea ? <Line data={data} options={op} /> : <Bar data={data} options={op} />}
      </Tarjeta>
    </div>
  );
}

export function TipoCambio({ tema }) {
  const { serie, ultimo } = SERIES.tipoCambio;
  if (serie.length < 2) return null;
  const data = {
    labels: serie.map(d => etiqueta(d.periodo)),
    datasets: [{
      data: serie.map(d => d.valor),
      borderColor: tema.serie1,
      backgroundColor: tema.serie1,
      borderWidth: 2,
      pointRadius: 0,
      pointHoverRadius: 5,
      tension: 0
    }]
  };
  const op = opcionesBase(tema, { decimales: 4 });
  op.plugins.tooltip.callbacks.label = c => `$${c.parsed.y.toFixed(4)} por dólar`;
  op.scales.y.ticks.callback = v => `$${Number(v).toFixed(2)}`;
  ticksCompactos(op, serie);
  return (
    <Tarjeta
      titulo="Tipo de cambio (peso por dólar)"
      nota={`Tipo de cambio FIX diario. Último: $${ultimo.valor.toFixed(4)} el ${etiqueta(ultimo.periodo, true)}.`}
      fuente={FUENTES.fix}
      alto={240}
      tabla={tabla(serie, 'Pesos por dólar', '', 4)}
    >
      <Line data={data} options={op} />
    </Tarjeta>
  );
}
