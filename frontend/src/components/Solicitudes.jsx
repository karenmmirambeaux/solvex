import { useCallback, useEffect, useState } from 'react';
import { cambiarEstado, getSolicitudes } from '../api';
import { EstadoPill, FilaSolicitud } from './Badges';

const ESTADOS = ['Pendiente', 'En proceso', 'Resuelta'];

export default function Solicitudes({ usuario }) {
  const [filtro, setFiltro] = useState('');
  const [lista, setLista] = useState([]);
  const [error, setError] = useState('');
  const esAdmin = usuario.rol === 'administrador';

  const cargar = useCallback(() => {
    getSolicitudes(filtro)
      .then((datos) => {
        setLista(datos);
        setError('');
      })
      .catch((e) => setError(e.message));
  }, [filtro]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const cambiar = async (id, estado) => {
    try {
      await cambiarEstado(id, estado);
      cargar();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <>
      <header className="encabezado">
        <h1>{esAdmin ? 'Todas las solicitudes' : 'Mis solicitudes'}</h1>
        <div className="filtro">
          <label htmlFor="filtro">Mostrar</label>
          <select id="filtro" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="">Todas</option>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
        </div>
      </header>

      {error && <p className="error" role="alert">{error}</p>}

      {lista.length === 0 && !error ? (
        <p className="vacio">
          {filtro
            ? 'No hay solicitudes con este estado.'
            : esAdmin
              ? 'Aún no hay solicitudes registradas.'
              : 'Aún no tienes solicitudes registradas.'}
        </p>
      ) : (
        <ul className="lista">
          {lista.map((s) => (
            <FilaSolicitud
              key={s.id}
              s={s}
              mostrarSolicitante={esAdmin}
              derecha={
                esAdmin ? (
                  <select
                    className="select-estado"
                    aria-label={`Estado de ${s.titulo}`}
                    value={s.estado}
                    onChange={(e) => cambiar(s.id, e.target.value)}
                  >
                    {ESTADOS.map((e) => (
                      <option key={e} value={e}>{e}</option>
                    ))}
                  </select>
                ) : (
                  <EstadoPill estado={s.estado} />
                )
              }
            />
          ))}
        </ul>
      )}
    </>
  );
}