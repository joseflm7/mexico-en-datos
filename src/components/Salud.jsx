import { Bar } from 'react-chartjs-2';
import { SALUD, FUENTES } from '../data/datos';
import { opcionesBase } from '../charts/base';
import Tarjeta from './Tarjeta';

export default function Salud({ tema }) {
  const inst = SALUD.instituciones;
  const data = {
    labels: inst.map(d => d.nombre),
    datasets: [{
      data: inst.map(d => d.valor),
      backgroundColor: tema.serie1,
      borderRadius: 4,
      borderSkipped: 'start',
      barPercentage: 0.6
    }]
  };
  const op = opcionesBase(tema, { horizontal: true, sufijo: ' %', decimales: 0, min: 0, max: 60 });

  return (
    <div className="salud">
      <div className="tarjeta salud-hero">
        <span className="kpi-etiqueta">Población afiliada a algún servicio de salud</span>
        <div className="salud-cifras">
          <div>
            <strong className="hero">{SALUD.afiliados2020} %</strong>
            <span className="sub">en 2020</span>
          </div>
          <div className="antes">
            <strong>{SALUD.afiliados2010} %</strong>
            <span className="sub">en 2010</span>
          </div>
        </div>
        <div className="barra-progreso" role="img" aria-label={`${SALUD.afiliados2020} por ciento afiliada`}>
          <span style={{ width: `${SALUD.afiliados2020}%` }} />
        </div>
        <p className="nota">Casi 3 de cada 4 personas tenían afiliación en 2020, 8.9 puntos más que en 2010.</p>
        <p className="fuente">Fuente: <a href={FUENTES.censo2020.url} target="_blank" rel="noreferrer">{FUENTES.censo2020.nombre}</a></p>
      </div>

      <Tarjeta
        titulo="¿A qué institución están afiliados?"
        nota="Reparto aproximado de la población afiliada, 2020."
        fuente={FUENTES.salud}
        alto={230}
        tabla={{ columnas: ['Institución', '% de afiliados'], filas: inst.map(d => [d.nombre, `${d.valor} %`]) }}
      >
        <Bar data={data} options={op} />
      </Tarjeta>
    </div>
  );
}
