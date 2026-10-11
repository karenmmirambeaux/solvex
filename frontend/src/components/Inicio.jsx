import { useEffect, useState } from 'react';
import { getResumen, getSolicitudes } from '../api';
import { EstadoPill, FilaSolicitud } from './Badges';
import Icono from './Icono';

const ESTADOS = ['Pendiente', 'En proceso', 'Resuelta'];

const META = {
  Pendiente: { icono: 'reloj', tono: 'tono-pendiente' },
  'En proceso': { icono: 'proceso', tono: 'tono-proceso' },
  Resuelta: { icono: 'check', tono: 'tono-resuelta' },
};

export default function Inicio({ usuario, irA }) {
  const [conteo, setConteo] = useState({});
  const [recientes, setRecientes] = useState([]);
  const [error, setError] = useState('');
  const esAdmin = usuario.rol === 'administrador';

  useEffect(() => {
    Promise.all([getResumen(), getSolicitudes()])
      .then(([resumen, lista]) => {
        setConteo(Object.fromEntries(resumen.map((r) => [r.estado, r.total])));
        setRecientes(lista.slice(0, 5));
      })
      .catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <header className="encabezado">
        <div>
          <h1>Hola, {usuario.nombre.split(' ')[0]}</h1>
          <p className="encabezado-sub">
            {esAdmin
              ? 'Estas son las solicitudes de todos los empleados.'
              : 'Este es el resumen de tus solicitudes.'}
          </p>
        </div>
        {!esAdmin && (
          <button className="btn" onClick={() => irA('nueva')}>Nueva solicitud</button>
        )}
      </header>

      {error && <p className="error" role="alert">{error}</p>}

      <section className="resumen" aria-label="Resumen de solicitudes">
        {ESTADOS.map((estado) => (
          <button key={estado} className="resumen-item" onClick={() => irA('solicitudes')}>
            <span className={`resumen-icono ${META[estado].tono}`}>
              <Icono nombre={META[estado].icono} />
            </span>
            <span className="resumen-num">{conteo[estado] || 0}</span>
            <span className="resumen-txt">{estado}</span>
          </button>
        ))}
      </section>

      <section>
        <h2 className="subtitulo">
          {esAdmin ? 'Últimas solicitudes recibidas' : 'Mis últimas solicitudes'}
        </h2>
        {recientes.length === 0 && !error ? (
          <p className="vacio">
            {esAdmin
              ? 'Aún no hay solicitudes registradas.'
              : 'Aún no tienes solicitudes. Crea la primera con el botón de arriba.'}
          </p>
        ) : (
          <ul className="lista">
            {recientes.map((s) => (
              <FilaSolicitud
                key={s.id}
                s={s}
                mostrarSolicitante={esAdmin}
                derecha={<EstadoPill estado={s.estado} />}
              />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}