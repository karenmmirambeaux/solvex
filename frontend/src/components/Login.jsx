import { useId, useState } from 'react';
import { api } from '../api';
import Icono from './Icono';
import Mensaje from './Mensaje';
import PantallaAcceso from './PantallaAcceso';

function CampoClave({ etiqueta, ...props }) {
  const id = useId();
  const [ver, setVer] = useState(false);
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <div className="clave-caja campo-ico">
        <Icono nombre="Lock" tamano={18} className="campo-ico-svg" />
        <input id={id} type={ver ? 'text' : 'password'} {...props} />
        <button type="button" className="ver-clave" onClick={() => setVer(!ver)} aria-controls={id}
          aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={ver}>
          <Icono nombre={ver ? 'EyeOff' : 'Eye'} tamano={18} />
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
  const registro = modo === 'registro';

  const poner = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const irA = (m) => { setModo(m); setError(''); setF({ nombre: '', email: '', password: '', confirmar: '' }); };
  const cambiarModo = () => irA(registro ? 'login' : 'registro');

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
              <span className="campo-ico"><Icono nombre="Mail" tamano={18} className="campo-ico-svg" />
                <input type="email" value={f.email} onChange={poner('email')} autoComplete="email" required autoFocus={!registro} />
              </span>
            </label>
            <CampoClave etiqueta="Contraseña" value={f.password} onChange={poner('password')} minLength={registro ? 8 : undefined}
              autoComplete={registro ? 'new-password' : 'current-password'} required />
            {registro && (
              <CampoClave etiqueta="Confirmar contraseña" value={f.confirmar} onChange={poner('confirmar')} minLength={8} autoComplete="new-password" required />
            )}
            {registro && <p className="sub" style={{ marginTop: -6 }}>Mínimo 8 caracteres.</p>}
            {error && <Mensaje tipo="error">{error}</Mensaje>}
            <button className="btn" disabled={cargando}>
              {cargando ? 'Un momento…' : registro ? 'Crear cuenta' : 'Iniciar sesión'}
            </button>
          </form>
          <p className="cambio-modo">
            {registro ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
            <button type="button" className="enlace" onClick={cambiarModo}>{registro ? 'Inicia sesión' : 'Regístrate'}</button>
          </p>
      </>
    </PantallaAcceso>
  );
}
