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
    ctx.fillStyle = opts.textColor;
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(opts.label, a.right - 8, bottom - 8);
    ctx.restore();
  }
};
