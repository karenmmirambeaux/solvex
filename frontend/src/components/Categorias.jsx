import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';

export default function Categorias() {
  const [lista, setLista] = useState([]);
  const [nombre, setNombre] = useState('');
  const [msg, setMsg] = useState({ tipo: '', texto: '' });

  const cargar = useCallback(() => api.get('/categorias').then(setLista), []);
  useEffect(() => { cargar(); }, [cargar]);

  const accion = async (fn, ok) => {
    try { await fn(); setMsg({ tipo: 'exito', texto: ok }); cargar(); }
    catch (e) { setMsg({ tipo: 'error', texto: e.message }); }
  };
  const renombrar = (c) => {
    const n = window.prompt('Nuevo nombre de la categoría:', c.nombre);
    if (n && n.trim() !== c.nombre) accion(() => api.patch(`/categorias/${c.id}`, { nombre: n }), 'Categoría actualizada');
  };

  return (
    <>
      <div className="cabecera"><div><h1>Categorías</h1><p className="sub">Clasifican las solicitudes. Solo se pueden eliminar las que no tienen solicitudes.</p></div></div>
      {msg.texto && <div className={msg.tipo} style={{ marginBottom: 14 }}>{msg.texto}</div>}
      <form className="tarjeta" style={{ marginBottom: 16 }} onSubmit={(e) => { e.preventDefault(); accion(async () => { await api.post('/categorias', { nombre }); setNombre(''); }, 'Categoría creada'); }}>
        <h2>Nueva categoría</h2>
        <div className="formulario-fila">
          <label>Nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={50} required /></label>
          <button className="btn">Agregar</button>
        </div>
      </form>
      <div className="tarjeta tabla-scroll">
        <table>
          <thead><tr><th>Categoría</th><th>Solicitudes</th><th></th></tr></thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.id}>
                <td><strong>{c.nombre}</strong></td><td>{c.solicitudes}</td>
                <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                  <button className="btn sec chico" onClick={() => renombrar(c)}>Renombrar</button>{' '}
                  <button className="btn peligro chico" onClick={() => window.confirm(`¿Eliminar "${c.nombre}"?`) && accion(() => api.del(`/categorias/${c.id}`), 'Categoría eliminada')}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}