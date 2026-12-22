const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// "2026" · "2026-11" · "2026-T3" · "2026-12-11" -> texto corto en español
export function etiqueta(p, largo = false) {
  if (!p) return '';
  const t = p.match(/^(\d{4})-T(\d)$/);
  if (t) return largo ? `${t[2]}.º trimestre de ${t[1]}` : `${t[2]}T ${t[1]}`;
  const d = p.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (d) return `${Number(d[3])} ${(largo ? MESES_LARGOS : MESES)[d[2] - 1]} ${d[1]}`;
  const m = p.match(/^(\d{4})-(\d{2})$/);
  if (m) return largo ? `${MESES_LARGOS[m[2] - 1]} de ${m[1]}` : `${MESES[m[2] - 1]} ${m[1]}`;
  return p;
}

export function fechaLarga(iso) {
  const d = new Date(iso);
  return `${d.getDate()} de ${MESES_LARGOS[d.getMonth()]} de ${d.getFullYear()}`;
}
