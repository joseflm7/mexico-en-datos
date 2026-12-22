import { useEffect, useMemo, useRef, useState } from 'react';
import { construirIndice, buscar } from '../utils/indice';

const SUGERENCIAS = ['Veracruz', 'inflación noviembre 2026', 'desempleo', 'PIB 2020', 'dólar', 'escolaridad Chiapas'];

export default function Buscador({ onElegir }) {
  const indice = useMemo(construirIndice, []);
  const [q, setQ] = useState('');
  const [activo, setActivo] = useState(0);
  const [abierto, setAbierto] = useState(false);
  const input = useRef(null);
  const resultados = useMemo(() => buscar(indice, q), [indice, q]);

  // Atajo: "/" enfoca el buscador
  useEffect(() => {
    const f = e => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') { e.preventDefault(); input.current?.focus(); }
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, []);

  useEffect(() => setActivo(0), [q]);

  const elegir = r => { onElegir(r); setAbierto(false); input.current?.blur(); };

  const onKey = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActivo(a => Math.min(a + 1, resultados.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActivo(a => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter' && resultados[activo]) elegir(resultados[activo]);
    else if (e.key === 'Escape') { setQ(''); input.current?.blur(); }
  };

  const mostrar = abierto && q.trim().length > 0;

  return (
    <div className="buscador" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setAbierto(false); }}>
      <label htmlFor="buscar" className="sr-only">Buscar un dato</label>
      <div className="buscador-caja">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        <input
          id="buscar" ref={input} type="search" autoComplete="off"
          placeholder="Busca un dato: “Veracruz”, “inflación 2022”, “dólar”…"
          value={q}
          onChange={e => { setQ(e.target.value); setAbierto(true); }}
          onFocus={() => setAbierto(true)}
          onKeyDown={onKey}
          role="combobox" aria-expanded={mostrar} aria-controls="resultados" aria-autocomplete="list"
          aria-activedescendant={mostrar && resultados[activo] ? `res-${activo}` : undefined}
        />
        <kbd>/</kbd>
      </div>

      {mostrar && (
        <ul className="resultados" id="resultados" role="listbox">
          {resultados.length ? resultados.map((r, i) => (
            <li key={r.titulo} id={`res-${i}`} role="option" aria-selected={i === activo}>
              <button type="button" className={i === activo ? 'activo' : ''} onMouseEnter={() => setActivo(i)} onClick={() => elegir(r)}>
                <span className="res-texto">
                  <span className="res-titulo">{r.titulo}</span>
                  {r.detalle && <span className="res-detalle">{r.detalle}</span>}
                </span>
                <strong className="res-valor">{r.valor}</strong>
              </button>
            </li>
          )) : (
            <li className="sin-res">
              No encontré ese dato. Prueba con: {SUGERENCIAS.slice(0, 3).map((s, i) => (
                <button key={s} type="button" className="link" onClick={() => setQ(s)}>{s}{i < 2 ? ',' : ''}</button>
              ))}
            </li>
          )}
        </ul>
      )}

      {!q && (
        <div className="sugerencias" aria-label="Búsquedas sugeridas">
          {SUGERENCIAS.map(s => (
            <button key={s} type="button" className="chip" onClick={() => { setQ(s); setAbierto(true); input.current?.focus(); }}>{s}</button>
          ))}
        </div>
      )}
    </div>
  );
}
