import { useEffect, useState } from 'react';

const VARS = [
  'surface', 'text', 'textMuted', 'grid', 'serie1', 'serie2', 'banda', 'negativo'
];
const CSS = {
  surface: '--surface', text: '--text', textMuted: '--text-muted', grid: '--grid',
  serie1: '--serie-1', serie2: '--serie-2', banda: '--banda', negativo: '--negativo'
};

function leer() {
  const s = getComputedStyle(document.documentElement);
  return Object.fromEntries(VARS.map(k => [k, s.getPropertyValue(CSS[k]).trim()]));
}

// Devuelve los colores del tema actual y se actualiza si cambia claro/oscuro.
export function useTema() {
  const [tema, setTema] = useState(leer);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const al = () => setTema(leer());
    mq.addEventListener('change', al);
    return () => mq.removeEventListener('change', al);
  }, []);
  return tema;
}
