const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);

export default function Barras({ datos, colores = {} }) {
  if (!datos?.length) return <p className="sub">Sin datos todavía</p>;
  const max = Math.max(...datos.map((d) => d.total));
  const total = datos.reduce((t, d) => t + d.total, 0);
  return datos.map((d, i) => (
    <div className="barra-fila" key={d.etiqueta}>
      <span>{d.etiqueta}</span>
      <div className="barra"><i style={{ width: `${(d.total / max) * 100}%`, background: colores[d.etiqueta], animationDelay: `${i * 60}ms` }} /></div>
      <b>{d.total}<small>{pct(d.total, total)}%</small></b>
    </div>
  ));
}

export function Dona({ datos, colores = {} }) {
  const total = datos.reduce((t, d) => t + d.total, 0);
  if (!total) return <p className="sub">Sin datos todavía</p>;
  const r = 52;
  const c = 2 * Math.PI * r;
  const separacion = datos.filter((d) => d.total).length > 1 ? 2 : 0;
  const visibles = datos.filter((d) => d.total);
  const inicios = visibles.reduce((acc, d, i) => [...acc, i ? acc[i - 1] + (visibles[i - 1].total / total) * c : 0], []);
  const descripcion = datos.map((d) => `${d.etiqueta}: ${d.total}`).join(', ');

  return (
    <div className="dona">
      <svg viewBox="0 0 140 140" role="img" aria-label={`Reparto por estado. ${descripcion}`}>
        <circle cx="70" cy="70" r={r} className="dona-fondo" />
        {visibles.map((d, i) => {
          const visible = Math.max((d.total / total) * c - separacion, 0.5);
          return (
            <circle key={d.etiqueta} cx="70" cy="70" r={r} className="dona-seg" stroke={colores[d.etiqueta]}
              strokeDasharray={`${visible} ${c - visible}`} strokeDashoffset={-inicios[i]} transform="rotate(-90 70 70)"
              style={{ animationDelay: `${i * 80}ms` }} />
          );
        })}
        <text x="70" y="68" className="dona-total">{total}</text>
        <text x="70" y="86" className="dona-etiqueta">solicitudes</text>
      </svg>
      <ul className="leyenda">
        {datos.map((d) => (
          <li key={d.etiqueta}>
            <i style={{ background: colores[d.etiqueta] }} />
            <span>{d.etiqueta}</span>
            <b>{d.total}</b>
            <small>{pct(d.total, total)}%</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const COLOR_ESTADO = {
  Pendiente: 'var(--graf-pendiente)', Asignada: 'var(--graf-asignada)', 'En proceso': 'var(--graf-proceso)',
  Resuelta: 'var(--graf-resuelta)', Cerrada: 'var(--graf-cerrada)', Cancelada: 'var(--graf-cancelada)',
};
export const COLOR_PRIORIDAD = { Baja: 'var(--graf-pendiente)', Media: 'var(--graf-asignada)', Alta: 'var(--graf-proceso)', Urgente: 'var(--graf-cancelada)' };

export const ordenar = (datos, orden) => [...datos].sort((a, b) => orden.indexOf(a.etiqueta) - orden.indexOf(b.etiqueta));
