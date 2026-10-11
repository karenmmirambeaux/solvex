import { useState } from 'react';
import Login from './components/Login';
import Inicio from './components/Inicio';
import Solicitudes from './components/Solicitudes';
import NuevaSolicitud from './components/NuevaSolicitud';
import Icono from './components/Icono';
import { leerSesion, guardarSesion, borrarSesion } from './api';
import logo from './assets/logo-horizontal.png';

const MENUS = {
  empleado: [
    { id: 'inicio', texto: 'Inicio' },
    { id: 'solicitudes', texto: 'Mis solicitudes' },
    { id: 'nueva', texto: 'Nueva solicitud' },
  ],
  administrador: [
    { id: 'inicio', texto: 'Inicio' },
    { id: 'solicitudes', texto: 'Todas las solicitudes' },
  ],
};

export default function App() {
  const [sesion, setSesion] = useState(leerSesion);
  const [vista, setVista] = useState('inicio');

  const entrar = (datos) => {
    guardarSesion(datos);
    setSesion(datos);
    setVista('inicio');
  };

  const salir = () => {
    borrarSesion();
    setSesion(null);
  };

  if (!sesion) return <Login onLogin={entrar} />;

  const { usuario } = sesion;
  const menu = MENUS[usuario.rol] || [];
  const actual = menu.some((m) => m.id === vista) ? vista : 'inicio';

  return (
    <div className="app">
      <aside className="barra">
        <img className="barra-logo" src={logo} alt="SolveX" />

        <nav className="menu" aria-label="Menú principal">
          {menu.map((m) => (
            <button
              key={m.id}
              className={`menu-item ${actual === m.id ? 'activo' : ''}`}
              onClick={() => setVista(m.id)}
              aria-current={actual === m.id ? 'page' : undefined}
            >
              <Icono nombre={m.id} />
              {m.texto}
            </button>
          ))}
        </nav>

        <div className="barra-usuario">
          <div className="usuario-datos">
            <span className="avatar" aria-hidden="true">
              {usuario.nombre.charAt(0).toUpperCase()}
            </span>
            <div className="usuario-texto">
              <strong>{usuario.nombre}</strong>
              <span>{usuario.rol === 'administrador' ? 'Administrador' : 'Empleado'}</span>
            </div>
          </div>
          <button className="btn-salir" onClick={salir}>
            <Icono nombre="salir" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="contenido">
        {actual === 'inicio' && <Inicio usuario={usuario} irA={setVista} />}
        {actual === 'solicitudes' && <Solicitudes usuario={usuario} />}
        {actual === 'nueva' && <NuevaSolicitud onCreada={() => setVista('solicitudes')} />}
      </main>
    </div>
  );
}