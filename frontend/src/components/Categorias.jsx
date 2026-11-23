import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { EsqTabla } from './Esqueleto';
import { useAvisos } from './Avisos';
import { useConfirmar } from './Modal';

export default function Categorias() {
  const avisos = useAvisos();
  const confirmar = useConfirmar();
  const [lista, setLista] = useState(null);
  const [nombre, setNombre] = useState('');

  const cargar = useCallback(() => api.get('/categorias').then(setLista).catch((e) => { setLista((l) => l || []); avisos.error(e.message); }), [avisos]);
  useEffect(() => { cargar(); }, [cargar]);

  const accion = async (fn, ok) => {
    try { await fn(); avisos.exito(ok); cargar(); }
    catch (e) { avisos.error(e.message); }
  };
  const renombrar = (c) => {
    const n = window.prompt('Nuevo nombre de la categoría:', c.nombre);
    if (n && n.trim() !== c.nombre) accion(() => api.patch(`/categorias/${c.id}`, { nombre: n }), 'Categoría actualizada');
  };
  const eliminar = async (c) => {
    if (!(await confirmar({
      titulo: 'Eliminar categoría', peligro: true, confirmar: 'Eliminar',
      mensaje: `Se eliminará la categoría "${c.nombre}". Solo es posible si no tiene solicitudes asociadas.`,
    }))) return;
    accion(() => api.del(`/categorias/${c.id}`), 'Categoría eliminada');
  };

  return (
    <>
      <div className="cabecera"><div><h1>Categorías</h1><p className="sub">Clasifican las solicitudes. Solo se pueden eliminar las que no tienen solicitudes.</p></div></div>
      <form className="tarjeta" style={{ marginBottom: 16 }} onSubmit={(e) => { e.preventDefault(); accion(async () => { await api.post('/categorias', { nombre }); setNombre(''); }, 'Categoría creada'); }}>
        <h2>Nueva categoría</h2>
        <div className="formulario-fila">
          <label>Nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={50} required /></label>
          <button className="btn">Agregar</button>
        </div>
      </form>
      {!lista ? <EsqTabla columnas={3} /> : (
        <div className="tarjeta tabla-scroll">
          <table>
            <thead><tr><th>Categoría</th><th>Solicitudes</th><th></th></tr></thead>
            <tbody>
              {lista.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.nombre}</strong></td><td>{c.solicitudes}</td>
                  <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                    <button className="btn sec chico" onClick={() => renombrar(c)}>Renombrar</button>{' '}
                    <button className="btn peligro chico" onClick={() => eliminar(c)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
