export default function Kpi({ etiqueta, valor, detalle, tendencia }) {
  return (
    <div className="kpi">
      <span className="kpi-etiqueta">{etiqueta}</span>
      <strong className="kpi-valor">{valor}</strong>
      {detalle && (
        <span className={`kpi-detalle ${tendencia ?? ''}`}>
          {tendencia === 'sube' && <span aria-hidden="true">▲ </span>}
          {tendencia === 'baja' && <span aria-hidden="true">▼ </span>}
          {detalle}
        </span>
      )}
    </div>
  );
}
