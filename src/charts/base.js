import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, Tooltip, Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Tooltip, Filler);
ChartJS.defaults.font.family = "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

// Opciones comunes: ejes discretos, tooltip legible, sin leyenda (cada gráfica tiene un solo dato).
export function opcionesBase(tema, { horizontal = false, sufijo = '', decimales = 1, min, max } = {}) {
  const valor = horizontal ? 'x' : 'y';
  const cat = horizontal ? 'y' : 'x';
  return {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: horizontal ? 'y' : 'x',
    animation: { duration: 400 },
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: tema.text,
        titleColor: tema.surface,
        bodyColor: tema.surface,
        padding: 10,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: c => `${c.parsed[valor].toLocaleString('es-MX', { maximumFractionDigits: decimales })}${sufijo}`
        }
      }
    },
    scales: {
      [cat]: {
        grid: { display: false },
        border: { color: tema.grid },
        ticks: { color: tema.textMuted, autoSkip: false, font: { size: 12 } }
      },
      [valor]: {
        min, max,
        grid: { color: tema.grid },
        border: { display: false },
        ticks: {
          color: tema.textMuted,
          font: { size: 12 },
          callback: v => `${Number(v).toLocaleString('es-MX')}${sufijo}`
        }
      }
    }
  };
}

// Banda horizontal sombreada (p. ej. el rango meta de Banxico), dibujada detrás de los datos.
export const bandaPlugin = {
  id: 'banda',
  beforeDatasetsDraw(chart, _args, opts) {
    if (!opts || opts.min == null) return;
    const { ctx, chartArea: a, scales: { y } } = chart;
    const top = y.getPixelForValue(opts.max);
    const bottom = y.getPixelForValue(opts.min);
    ctx.save();
    ctx.fillStyle = opts.color;
    ctx.fillRect(a.left, top, a.right - a.left, bottom - top);
    // Leyenda arriba a la derecha: cuadrito del color de la banda + texto
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const y0 = a.top + 8;
    const ancho = ctx.measureText(opts.label).width;
    ctx.fillStyle = opts.textColor;
    ctx.fillText(opts.label, a.right - 4, y0);
    ctx.fillStyle = opts.color;
    ctx.fillRect(a.right - 4 - ancho - 18, y0 - 6, 12, 12);
    ctx.strokeStyle = opts.textColor;
    ctx.globalAlpha = 0.35;
    ctx.strokeRect(a.right - 4 - ancho - 18 + 0.5, y0 - 5.5, 11, 11);
    ctx.restore();
  }
};
