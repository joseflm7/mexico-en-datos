const nf = new Intl.NumberFormat('es-MX');

export const miles = n => nf.format(n);
export const millones = (n, d = 1) => `${(n / 1e6).toFixed(d)} M`;
export const pct = (n, d = 1) => `${n.toFixed(d)} %`;
export const signo = (n, d = 1) => `${n > 0 ? '+' : ''}${n.toFixed(d)}`;
