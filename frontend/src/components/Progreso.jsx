import Icono from './Icono';

const PASOS = ['Pendiente', 'Asignada', 'En proceso', 'Resuelta', 'Cerrada'];

export default function Progreso({ estado }) {
  const cancelada = estado === 'Cancelada';
  const actual = PASOS.indexOf(estado);

  return (
    <div className={`progreso-caja no-imprimir ${cancelada ? 'cancelada' : ''}`}>
      <ol className="progreso" aria-label="Progreso de la solicitud">
        {PASOS.map((p, i) => {
          const tipo = cancelada ? 'inactivo' : i < actual ? 'hecho' : i === actual ? 'actual' : 'pendiente';
          return (
            <li key={p} className={tipo} aria-current={tipo === 'actual' ? 'step' : undefined}>
              <span className="paso-punto">{tipo === 'hecho' ? <Icono nombre="Check" tamano={14} /> : i + 1}</span>
              <span className="paso-nombre">{p}<span className="solo-lector">{tipo === 'hecho' ? ' (completado)' : tipo === 'actual' ? ' (actual)' : ''}</span></span>
            </li>
          );
        })}
      </ol>
      {cancelada && <p className="progreso-cancelada"><Icono nombre="XCircle" tamano={16} /> Solicitud cancelada: el proceso se detuvo y no admite más cambios.</p>}
    </div>
  );
}
