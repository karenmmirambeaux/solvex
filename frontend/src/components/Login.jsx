import { useState } from 'react';
import { login } from '../api';
import logo from '../assets/logo.png';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const datos = await login(email, password);
      onLogin(datos);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login">
      <section className="login-lado">
        <img className="login-logo" src={logo} alt="SolveX" />
        <p className="login-lema">
          Registra las solicitudes internas, asígnalas y sigue su avance hasta resolverlas.
        </p>
      </section>

      <section className="login-panel">
        <form className="login-form" onSubmit={enviar}>
          <h1>Bienvenido</h1>
          <p className="login-sub">Ingresa con tu cuenta para continuar.</p>

          <label htmlFor="email">Correo</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nombre@empresa.com"
            autoComplete="username"
            required
          />

          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tu contraseña"
            autoComplete="current-password"
            required
          />

          {error && <p className="error" role="alert">{error}</p>}

          <button className="btn btn-bloque" type="submit" disabled={cargando}>
            {cargando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </section>
    </div>
  );
}