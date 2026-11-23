import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { BadgeRol, ROLES_NOMBRE } from './Badges';
import Avatar from './Avatar';
import { EsqTabla } from './Esqueleto';
import { useAvisos } from './Avisos';
import { useConfirmar } from './Modal';

const ROLES = Object.keys(ROLES_NOMBRE);

export default function Usuarios({ yo, filtroId, onVerTodos }) {
  const avisos = useAvisos();
  const confirmar = useConfirmar();
  const [lista, setLista] = useState(null);
  const [nuevo, setNuevo] = useState({ nombre: '', email: '', password: '', rol: 'empleado' });

  const cargar = useCallback(() => api.get('/usuarios').then(setLista).catch((e) => { setLista((l) => l || []); avisos.error(e.message); }), [avisos]);
  useEffect(() => { cargar(); }, [cargar]);

  const accion = async (fn, ok) => {
    try { await fn(); avisos.exito(ok); cargar(); }
    catch (e) { avisos.error(e.message); }
  };

  const crear = (e) => {
    e.preventDefault();
    accion(async () => { await api.post('/usuarios', nuevo); setNuevo({ nombre: '', email: '', password: '', rol: 'empleado' }); }, 'Usuario creado');
  };
  const visibles = filtroId ? (lista || []).filter((u) => u.id === filtroId) : lista || [];
  const reset = (u) => {
    const p = window.prompt(`Nueva contraseña para ${u.nombre} (mínimo 8 caracteres):`);
    if (p) accion(() => api.post(`/usuarios/${u.id}/password`, { password: p }), 'Contraseña restablecida');
  };
  const alternarActivo = async (u) => {
    if (u.activo && !(await confirmar({
      titulo: 'Desactivar usuario', peligro: true, confirmar: 'Desactivar',
      mensaje: `${u.nombre} ya no podrá iniciar sesión hasta que lo vuelvas a activar.`,
    }))) return;
    accion(() => api.patch(`/usuarios/${u.id}`, { activo: !u.activo }), u.activo ? 'Usuario desactivado' : 'Usuario activado');
  };

  return (
    <>
      <div className="cabecera"><div><h1>Usuarios</h1><p className="sub">Crea cuentas, asigna roles y activa o desactiva el acceso.</p></div></div>

      <form className="tarjeta" onSubmit={crear} style={{ marginBottom: 16 }}>
        <h2>Nuevo usuario</h2>
        <div className="formulario-fila">
          <label>Nombre<input value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} required /></label>
          <label>Correo<input type="email" value={nuevo.email} onChange={(e) => setNuevo({ ...nuevo, email: e.target.value })} required /></label>
          <label>Contraseña<input type="password" minLength={8} value={nuevo.password} onChange={(e) => setNuevo({ ...nuevo, password: e.target.value })} required /></label>
          <label>Rol<select value={nuevo.rol} onChange={(e) => setNuevo({ ...nuevo, rol: e.target.value })}>{ROLES.map((r) => <option key={r} value={r}>{ROLES_NOMBRE[r]}</option>)}</select></label>
          <button className="btn">Crear</button>
        </div>
      </form>

      {filtroId && (
        <div className="filtro-activo">
          Mostrando solo a <strong>{visibles[0]?.nombre || 'este usuario'}</strong>
          <button type="button" className="enlace" onClick={onVerTodos}>Ver todos</button>
        </div>
      )}
      {!lista ? <EsqTabla columnas={5} /> : (
        <div className="tarjeta tabla-scroll">
          <table>
            <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Actividad</th><th></th></tr></thead>
            <tbody>
              {visibles.map((u) => (
                <tr key={u.id} className={u.activo ? '' : 'inactivo'}>
                  <td><span className="con-avatar"><Avatar nombre={u.nombre} tamano={28} /><strong>{u.nombre}</strong></span></td>
                  <td>{u.email}</td>
                  <td>
                    {u.id === yo.id ? <BadgeRol rol={u.rol} /> : (
                      <select value={u.rol} aria-label={`Rol de ${u.nombre}`} onChange={(e) => accion(() => api.patch(`/usuarios/${u.id}`, { rol: e.target.value }), 'Rol actualizado')}>
                        {ROLES.map((r) => <option key={r} value={r}>{ROLES_NOMBRE[r]}</option>)}
                      </select>
                    )}
                  </td>
                  <td className="sub">{u.solicitudes_creadas} creadas · {u.solicitudes_activas} activas</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn sec chico" onClick={() => reset(u)}>Contraseña</button>{' '}
                    {u.id !== yo.id && (
                      <button className={`btn chico ${u.activo ? 'peligro' : ''}`} onClick={() => alternarActivo(u)}>
                        {u.activo ? 'Desactivar' : 'Activar'}
                      </button>
                    )}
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
