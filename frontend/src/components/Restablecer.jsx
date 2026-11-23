import { useState } from 'react';
import { api } from '../api';
import PantallaAcceso from './PantallaAcceso';

export default function Restablecer({ token, onListo }) {
  const [f, setF] = useState({ password: '', confirmar: '' });
  const [error, setError] = useState('');
  const [listo, setListo] = useState('');
  const [cargando, setCargando] = useState(false);
  const poner = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    if (f.password !== f.confirmar) return setError('Las contraseñas no coinciden');
    setCargando(true);
    try {
      const r = await api.post('/auth/restablecer', { token, password: f.password });
      setListo(r.mensaje);
    } catch (err) { setError(err.message); }
    finally { setCargando(false); }
  };

  return (
    <PantallaAcceso>
      <h1>Nueva contraseña</h1>
      <p className="sub">Escribe la contraseña que usarás para entrar a SolveX</p>
      {listo ? (
        <div className="login-form">
          <div className="exito">{listo}</div>
          <button className="btn" onClick={onListo}>Ir a iniciar sesión</button>
        </div>
      ) : (
        <form onSubmit={enviar}>
          <label>Nueva contraseña
            <input type="password" value={f.password} onChange={poner('password')} minLength={8} maxLength={72} required autoFocus />
          </label>
          <label>Confirmar contraseña
            <input type="password" value={f.confirmar} onChange={poner('confirmar')} minLength={8} maxLength={72} required />
          </label>
          <p className="sub" style={{ marginTop: -6 }}>Mínimo 8 caracteres.</p>
          {error && <div className="error">{error}</div>}
          <button className="btn" disabled={cargando}>{cargando ? 'Un momento…' : 'Guardar contraseña'}</button>
        </form>
      )}
      <p className="cambio-modo">
        <button type="button" className="enlace" onClick={onListo}>Volver a iniciar sesión</button>
      </p>
    </PantallaAcceso>
  );
}
