export const slug = (texto) => texto.toLowerCase().replace(/\s+/g, '-');

export const fecha = (valor) =>
  new Date(valor).toLocaleDateString('es-DO', { day: 'numeric', month: 'short', year: 'numeric' });

export function EstadoPill({ estado }) {
  return <span className={`pill estado-${slug(estado)}`}>{estado}</span>;
}

export function FilaSolicitud({ s, derecha, mostrarSolicitante = true }) {
  return (
    <li className={`fila prio-${slug(s.prioridad)}`}>
      <div className="fila-principal">
        <h3>{s.titulo}</h3>
        <p className="fila-desc">{s.descripcion}</p>
        <div className="meta">
          <span>{s.categoria}</span>
          {mostrarSolicitante && <span>{s.solicitante}</span>}
          <span>{fecha(s.creado_en)}</span>
          <span className="prio-texto">Prioridad {s.prioridad.toLowerCase()}</span>
        </div>
      </div>
      <div className="fila-estado">{derecha}</div>
    </li>
  );
}