import { useId, useState } from 'react';
import { api } from '../api';
import Icono from './Icono';
import PantallaAcceso from './PantallaAcceso';

function CampoClave({ etiqueta, ...props }) {
  const id = useId();
  const [ver, setVer] = useState(false);
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <div className="clave-caja">
        <input id={id} type={ver ? 'text' : 'password'} {...props} />
        <button type="button" className="ver-clave" onClick={() => setVer(!ver)} aria-controls={id}
          aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={ver}>
          <Icono nombre={ver ? 'ojoNo' : 'ojo'} tamano={18} />
        </button>
      </div>
    </div>
  );
}

export default function Login({ onEntrar }) {
  const [modo, setModo] = useState('login');
  const [f, setF] = useState({ nombre: '', email: '', password: '', confirmar: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [enviado, setEnviado] = useState('');
  const registro = modo === 'registro';
  const olvide = modo === 'olvide';

  const poner = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const irA = (m) => { setModo(m); setError(''); setEnviado(''); setF({ nombre: '', email: '', password: '', confirmar: '' }); };
  const cambiarModo = () => irA(registro ? 'login' : 'registro');

  const pedirEnlace = async (e) => {
    e.preventDefault();
    setError(''); setEnviado('');
    setCargando(true);
    try { setEnviado((await api.post('/auth/olvide', { email: f.email })).mensaje); }
    catch (err) { setError(err.message); }
    finally { setCargando(false); }
  };

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    if (registro && f.password !== f.confirmar) return setError('Las contraseñas no coinciden');
    setCargando(true);
    try {
      const datos = registro
        ? await api.post('/auth/registro', { nombre: f.nombre, email: f.email, password: f.password })
        : await api.post('/auth/login', { email: f.email, password: f.password });
      onEntrar(datos);
    } catch (err) { setError(err.message); }
    finally { setCargando(false); }
  };

  return (
    <PantallaAcceso>
      {olvide ? (
        <>
          <h1>Recupera tu contraseña</h1>
          <p className="sub">Te enviaremos un enlace para crear una nueva contraseña</p>
          <form onSubmit={pedirEnlace}>
            <label>Correo electrónico
              <input type="email" value={f.email} onChange={poner('email')} maxLength={120} required autoFocus />
            </label>
            {error && <div className="error">{error}</div>}
            {enviado && <div className="exito">{enviado}</div>}
            <button className="btn" disabled={cargando}>{cargando ? 'Un momento…' : 'Enviar enlace'}</button>
          </form>
          <p className="cambio-modo">
            <button type="button" className="enlace" onClick={() => irA('login')}>Volver a iniciar sesión</button>
          </p>
        </>
      ) : (
        <>
          <h1>{registro ? 'Crea tu cuenta' : 'Inicia sesión'}</h1>
          <p className="sub">{registro ? 'Regístrate para enviar y seguir tus solicitudes' : 'Gestión de solicitudes internas'}</p>
          <form onSubmit={enviar}>
            {registro && (
              <label>Nombre completo
                <input value={f.nombre} onChange={poner('nombre')} maxLength={100} required autoFocus />
              </label>
            )}
            <label>Correo electrónico
              <input type="email" value={f.email} onChange={poner('email')} autoComplete="email" required autoFocus={!registro} />
            </label>
            <CampoClave etiqueta="Contraseña" value={f.password} onChange={poner('password')} minLength={registro ? 8 : undefined}
              autoComplete={registro ? 'new-password' : 'current-password'} required />
            {!registro && (
              <button type="button" className="enlace olvide" onClick={() => irA('olvide')}>¿Olvidaste tu contraseña?</button>
            )}
            {registro && (
              <CampoClave etiqueta="Confirmar contraseña" value={f.confirmar} onChange={poner('confirmar')} minLength={8} autoComplete="new-password" required />
            )}
            {registro && <p className="sub" style={{ marginTop: -6 }}>Mínimo 8 caracteres.</p>}
            {error && <div className="error">{error}</div>}
            <button className="btn" disabled={cargando}>
              {cargando ? 'Un momento…' : registro ? 'Crear cuenta' : 'Iniciar sesión'}
            </button>
          </form>
          <p className="cambio-modo">
            {registro ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
            <button type="button" className="enlace" onClick={cambiarModo}>{registro ? 'Inicia sesión' : 'Regístrate'}</button>
          </p>
        </>
      )}
    </PantallaAcceso>
  );
}
