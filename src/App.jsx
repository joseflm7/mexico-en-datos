import { useState } from 'react';
import { useTema } from './hooks/useTema';
import { RESUMEN_2025, SERIES, FUENTES } from './data/datos';
import { millones, signo } from './utils/formato';
import { etiqueta, fechaLarga } from './utils/periodo';
import Kpi from './components/Kpi';
import Buscador from './components/Buscador';
import Estados from './components/Estados';
import { Pib, Inflacion, Desocupacion, TipoCambio } from './components/Economia';
import Salud from './components/Salud';
import './charts/base';

function previo(serie) {
  return serie.length > 1 ? serie.at(-2) : null;
}

export default function App() {
  const tema = useTema();
  const [estado, setEstado] = useState('VER');
  const r = RESUMEN_2025;
  const { inflacion, desocupacion, pib, tipoCambio } = SERIES;
  const infAnt = inflacion.frecuencia === 'mensual' ? previo(inflacion.serie) : null;
  const fixAnt = previo(tipoCambio.serie);

  // Al elegir un resultado del buscador: lleva a su sección y, si es un estado, lo selecciona
  const irA = res => {
    if (res.estado) setEstado(res.estado);
    const id = res.seccion === 'top' ? 'indicadores' : res.seccion;
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el?.classList.remove('destello');
    void el?.offsetWidth;
    el?.classList.add('destello');
  };

  return (
    <>
      <header className="hero-head">
        <div className="wrap">
          <p className="kicker">Datos oficiales · INEGI y Banxico</p>
          <h1>México en datos</h1>
          <p className="lead">
            Un panorama de la población, la economía, la educación y la salud del país,
            con gráficas interactivas a partir de cifras oficiales.
          </p>
          <p className="actualizado">
            <span className="punto" aria-hidden="true" />
            Datos actualizados el {fechaLarga(SERIES.actualizado)}
            {SERIES.origen === 'api' ? ' · se actualizan solos cada día' : ''}
          </p>
          <Buscador onElegir={irA} />
          <nav className="nav">
            <a href="#poblacion">Población y educación</a>
            <a href="#economia">Economía</a>
            <a href="#salud">Salud</a>
            <a href="#fuentes">Fuentes</a>
          </nav>
        </div>
      </header>

      <main className="wrap">
        <section id="indicadores" className="kpis" aria-label="Indicadores principales">
          <Kpi etiqueta="Población 2025" valor={millones(r.poblacion)}
               detalle={`${signo((r.poblacion - r.poblacion2020) / 1e6)} M desde 2020`} tendencia="sube" />
          <Kpi etiqueta="Escolaridad promedio" valor={`${r.escolaridad} años`}
               detalle={`${signo(r.escolaridad - r.escolaridad2020)} años desde 2020`} tendencia="sube" />
          <Kpi etiqueta={`Inflación · ${etiqueta(inflacion.ultimo.periodo)}`} valor={`${inflacion.ultimo.valor.toFixed(2)} %`}
               detalle={infAnt ? `${signo(inflacion.ultimo.valor - infAnt.valor, 2)} pts vs mes anterior` : 'Anual, a 12 meses'}
               tendencia={infAnt ? (inflacion.ultimo.valor > infAnt.valor ? 'sube' : 'baja') : undefined} />
          <Kpi etiqueta={`Desempleo · ${etiqueta(desocupacion.ultimo.periodo)}`} valor={`${desocupacion.ultimo.valor.toFixed(1)} %`} detalle="De la población activa" />
          <Kpi etiqueta={`PIB · ${etiqueta(pib.ultimo.periodo)}`} valor={`${signo(pib.ultimo.valor)} %`} detalle="Crecimiento anual" />
          <Kpi etiqueta={`Dólar FIX · ${etiqueta(tipoCambio.ultimo.periodo)}`} valor={`$${tipoCambio.ultimo.valor.toFixed(2)}`}
               detalle={fixAnt ? `${signo(tipoCambio.ultimo.valor - fixAnt.valor, 2)} vs día anterior` : 'Pesos por dólar'} />
        </section>
        <p className="fuente kpis-fuente">
          Población y escolaridad: <a href={FUENTES.eic2025.url} target="_blank" rel="noreferrer">{FUENTES.eic2025.nombre}</a>.
          Inflación y dólar: Banxico. Desempleo y PIB: INEGI.
        </p>

        <section id="poblacion" className="seccion">
          <h2>Población y educación por estado</h2>
          <Estados tema={tema} sel={estado} setSel={setEstado} />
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
          {tipoCambio.serie.length > 1 && <div className="mt"><TipoCambio tema={tema} /></div>}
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
          Hecho por <a href="https://github.com/joseflm7">José Francisco López Macías</a> con React y Chart.js ·
          Datos de INEGI y Banxico, actualizados automáticamente con GitHub Actions.
        </div>
      </footer>
    </>
  );
}
