import { useEffect, useState } from 'react';
import { api, fechaHora } from '../api';
import { BadgeRol } from './Badges';
import Avatar from './Avatar';
import Icono from './Icono';
import Mensaje from './Mensaje';
import { EsqFormulario } from './Esqueleto';
import { useAvisos } from './Avisos';

const VACIA = { actual: '', nueva: '', confirmacion: '' };

export default function Perfil({ onNombre }) {
  const avisos = useAvisos();
  const [p, setP] = useState(null);
  const [nombre, setNombre] = useState('');
  const [clave, setClave] = useState(VACIA);
  const [msgNombre, setMsgNombre] = useState({ tipo: '', texto: '' });
  const [msgClave, setMsgClave] = useState({ tipo: '', texto: '' });
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    api.get('/perfil').then((x) => { setP(x); setNombre(x.nombre); }).catch((e) => setError(e.message));
  }, []);

  const guardarNombre = async (e) => {
    e.preventDefault();
    setOcupado(true); setMsgNombre({ tipo: '', texto: '' });
    try {
      const r = await api.patch('/perfil', { nombre });
      setP({ ...p, nombre: r.usuario.nombre });
      setNombre(r.usuario.nombre);
      onNombre(r.usuario.nombre);
      avisos.exito(r.mensaje);
    } catch (err) { setMsgNombre({ tipo: 'error', texto: err.message }); }
    finally { setOcupado(false); }
  };

  const guardarClave = async (e) => {
    e.preventDefault();
    setMsgClave({ tipo: '', texto: '' });
    if (clave.nueva !== clave.confirmacion) return setMsgClave({ tipo: 'error', texto: 'Las contraseñas no coinciden' });
    setOcupado(true);
    try {
      const r = await api.patch('/perfil/clave', clave);
      setClave(VACIA);
      avisos.exito(r.mensaje);
    } catch (err) { setMsgClave({ tipo: 'error', texto: err.message }); }
    finally { setOcupado(false); }
  };

  const ponerClave = (k) => (e) => setClave({ ...clave, [k]: e.target.value });

  if (error) return <Mensaje tipo="error">{error}</Mensaje>;
  if (!p) return <div className="rejilla dos"><EsqFormulario /><EsqFormulario /></div>;

  return (
    <>
      <div className="cabecera"><div><h1><Icono nombre="UserCircle" tamano={26} className="ico-titulo" />Mi perfil</h1><p className="sub">Consulta tus datos y actualiza tu nombre o contraseña.</p></div></div>
      <div className="rejilla dos">
        <div className="tarjeta">
          <div className="perfil-cabeza"><Avatar nombre={p.nombre} tamano={52} /><div><h2>{p.nombre}</h2><BadgeRol rol={p.rol} /></div></div>
          <dl className="datos" style={{ marginBottom: 18 }}>
            <dt>Correo</dt><dd>{p.email}</dd>
            <dt>Rol</dt><dd><BadgeRol rol={p.rol} /></dd>
            <dt>Cuenta creada</dt><dd>{fechaHora(p.creado_en)}</dd>
          </dl>
          <form onSubmit={guardarNombre} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label>Nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} minLength={2} maxLength={100} required /></label>
            {msgNombre.texto && <Mensaje tipo={msgNombre.tipo}>{msgNombre.texto}</Mensaje>}
            <div><button className="btn" disabled={ocupado || nombre.trim() === p.nombre}>Guardar nombre</button></div>
          </form>
        </div>

        <form className="tarjeta" onSubmit={guardarClave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ marginBottom: 2 }}><Icono nombre="Lock" tamano={18} className="ico-titulo" />Cambiar contraseña</h2>
          <label>Contraseña actual<input type="password" value={clave.actual} onChange={ponerClave('actual')} autoComplete="current-password" required /></label>
          <label>Nueva contraseña<input type="password" value={clave.nueva} onChange={ponerClave('nueva')} minLength={8} maxLength={72} autoComplete="new-password" required /></label>
          <label>Confirmar nueva contraseña<input type="password" value={clave.confirmacion} onChange={ponerClave('confirmacion')} minLength={8} maxLength={72} autoComplete="new-password" required /></label>
          <p className="sub" style={{ marginTop: -4 }}>Mínimo 8 caracteres y distinta de la actual.</p>
          {msgClave.texto && <Mensaje tipo={msgClave.tipo}>{msgClave.texto}</Mensaje>}
          <div><button className="btn" disabled={ocupado}>Cambiar contraseña</button></div>
        </form>
      </div>
    </>
  );
}
