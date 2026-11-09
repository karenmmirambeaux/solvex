import { useState } from 'react';
import { api } from '../api';
import logo from '../assets/logo.png';

export default function Login({ onEntrar }) {
  const [modo, setModo] = useState('login');
  const [f, setF] = useState({ nombre: '', email: '', password: '', confirmar: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const registro = modo === 'registro';

  const poner = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const cambiarModo = () => { setModo(registro ? 'login' : 'registro'); setError(''); setF({ nombre: '', email: '', password: '', confirmar: '' }); };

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
    <div className="login">
      <div className="login-caja">
        <img src={logo} alt="SolveX" />
        <h1>{registro ? 'Crea tu cuenta' : 'Bienvenido a SolveX'}</h1>
        <p className="sub">{registro ? 'Regístrate para enviar y seguir tus solicitudes' : 'Gestión de solicitudes internas'}</p>
        <form onSubmit={enviar}>
          {registro && (
            <label>Nombre completo
              <input value={f.nombre} onChange={poner('nombre')} maxLength={100} required autoFocus />
            </label>
          )}
          <label>Correo electrónico
            <input type="email" value={f.email} onChange={poner('email')} required autoFocus={!registro} />
          </label>
          <label>Contraseña
            <input type="password" value={f.password} onChange={poner('password')} minLength={registro ? 8 : undefined} required />
          </label>
          {registro && (
            <label>Confirmar contraseña
              <input type="password" value={f.confirmar} onChange={poner('confirmar')} minLength={8} required />
            </label>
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
      </div>
    </div>
  );
}