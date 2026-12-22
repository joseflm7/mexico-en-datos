import { useState } from 'react';

// Contenedor de cada gráfica: título, nota, botón de "ver tabla" y fuente.
export default function Tarjeta({ titulo, nota, fuente, tabla, alto = 300, children, extra }) {
  const [verTabla, setVerTabla] = useState(false);
  return (
    <article className="tarjeta">
      <header className="tarjeta-head">
        <div>
          <h3>{titulo}</h3>
          {nota && <p className="nota">{nota}</p>}
        </div>
        <div className="tarjeta-acciones">
          {extra}
          {tabla && (
            <button className="btn-ghost" onClick={() => setVerTabla(v => !v)} aria-pressed={verTabla}>
              {verTabla ? 'Ver gráfica' : 'Ver tabla'}
            </button>
          )}
        </div>
      </header>

      {verTabla && tabla ? (
        <div className="tabla-wrap" style={{ maxHeight: alto }}>
          <table>
            <thead><tr>{tabla.columnas.map(c => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>
              {tabla.filas.map((f, i) => (
                <tr key={i}>{f.map((v, j) => <td key={j}>{v}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grafica" style={{ height: alto }}>{children}</div>
      )}

      {fuente && (
        <p className="fuente">
          Fuente: <a href={fuente.url} target="_blank" rel="noreferrer">{fuente.nombre}</a>
        </p>
      )}
    </article>
  );
}
