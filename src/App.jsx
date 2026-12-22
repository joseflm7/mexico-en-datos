import { useTema } from './hooks/useTema';
import { RESUMEN_2025, INFLACION, DESOCUPACION, PIB, FUENTES } from './data/datos';
import { millones, signo } from './utils/formato';
import Kpi from './components/Kpi';
import Estados from './components/Estados';
import { Pib, Inflacion, Desocupacion } from './components/Economia';
import Salud from './components/Salud';
import './charts/base';

export default function App() {
  const tema = useTema();
  const r = RESUMEN_2025;
  const inf = INFLACION.at(-1);
  const infAnt = INFLACION.at(-2);
  const des = DESOCUPACION.at(-1);
  const pib = PIB.at(-1);

  return (
    <>
      <header className="hero-head">
        <div className="wrap">
          <p className="kicker">Datos oficiales · INEGI</p>
          <h1>México en datos</h1>
          <p className="lead">
            Un panorama de la población, la economía, la educación y la salud del país,
            con gráficas interactivas a partir de cifras oficiales.
          </p>
          <nav className="nav">
            <a href="#poblacion">Población y educación</a>
            <a href="#economia">Economía</a>
            <a href="#salud">Salud</a>
            <a href="#fuentes">Fuentes</a>
          </nav>
        </div>
      </header>

      <main className="wrap">
        <section className="kpis" aria-label="Indicadores principales">
          <Kpi etiqueta="Población 2025" valor={millones(r.poblacion)}
               detalle={`${signo((r.poblacion - r.poblacion2020) / 1e6)} M desde 2020`} tendencia="sube" />
          <Kpi etiqueta="Edad mediana" valor={`${r.edadMediana} años`} detalle="La mitad tiene 32 o menos" />
          <Kpi etiqueta="Escolaridad promedio" valor={`${r.escolaridad} años`}
               detalle={`${signo(r.escolaridad - r.escolaridad2020)} años desde 2020`} tendencia="sube" />
          <Kpi etiqueta={`Inflación ${inf.anio}`} valor={`${inf.valor.toFixed(2)} %`}
               detalle={`${signo(inf.valor - infAnt.valor, 2)} pts vs ${infAnt.anio}`} tendencia="baja" />
          <Kpi etiqueta={`Desempleo ${des.anio}`} valor={`${des.valor.toFixed(1)} %`} detalle="Promedio anual" />
          <Kpi etiqueta={`Crecimiento PIB ${pib.anio}`} valor={`${pib.valor.toFixed(1)} %`} detalle="Estimación oportuna" />
        </section>
        <p className="fuente kpis-fuente">
          Población, edad y escolaridad: <a href={FUENTES.eic2025.url} target="_blank" rel="noreferrer">{FUENTES.eic2025.nombre}</a>.
        </p>

        <section id="poblacion" className="seccion">
          <h2>Población y educación por estado</h2>
          <Estados tema={tema} />
        </section>

        <section id="economia" className="seccion">
          <h2>Economía</h2>
          <div className="grid-2">
            <Pib tema={tema} />
            <Inflacion tema={tema} />
          </div>
          <div className="mt">
            <Desocupacion tema={tema} />
          </div>
        </section>

        <section id="salud" className="seccion">
          <h2>Salud</h2>
          <Salud tema={tema} />
        </section>

        <section id="fuentes" className="seccion fuentes">
          <h2>Fuentes</h2>
          <ul>
            {Object.values(FUENTES).map(f => (
              <li key={f.url + f.nombre}><a href={f.url} target="_blank" rel="noreferrer">{f.nombre}</a></li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="pie">
        <div className="wrap">
          Hecho por <a href="https://github.com/joseflm7">José Francisco López Macías</a> con React y Chart.js.
        </div>
      </footer>
    </>
  );
}
