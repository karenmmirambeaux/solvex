import { useState } from 'react';
import { leerSesion, guardarSesion, borrarSesion } from './api';
import Login from './components/Login';
import Icono from './components/Icono';
import { BadgeRol } from './components/Badges';
import Inicio from './components/Inicio';
import Solicitudes from './components/Solicitudes';
import NuevaSolicitud from './components/NuevaSolicitud';
import Detalle from './components/Detalle';
import Reportes from './components/Reportes';
import Usuarios from './components/Usuarios';
import Categorias from './components/Categorias';
import logo from './assets/logo-horizontal.png';

const MENUS = {
  empleado: [
    ['inicio', 'Inicio', 'inicio', 'General'],
    ['solicitudes', 'Mis solicitudes', 'lista', 'Solicitudes'],
    ['nueva', 'Nueva solicitud', 'mas', 'Solicitudes'],
  ],
  tecnico: [
    ['inicio', 'Inicio', 'inicio', 'General'],
    ['solicitudes', 'Mis asignaciones', 'lista', 'Trabajo'],
  ],
  encargado: [
    ['inicio', 'Inicio', 'inicio', 'General'],
    ['solicitudes', 'Solicitudes', 'lista', 'Gestión'],
    ['reportes', 'Reportes', 'grafica', 'Gestión'],
  ],
  administrador: [
    ['inicio', 'Inicio', 'inicio', 'General'],
    ['solicitudes', 'Solicitudes', 'lista', 'Gestión'],
    ['reportes', 'Reportes', 'grafica', 'Gestión'],
    ['usuarios', 'Usuarios', 'usuarios', 'Administración'],
    ['categorias', 'Categorías', 'etiqueta', 'Administración'],
  ],
};

const iniciales = (nombre) => nombre.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

export default function App() {
  const [sesion, setSesion] = useState(leerSesion());
  const [vista, setVista] = useState({ nombre: 'inicio' });

  if (!sesion) {
    return <Login onEntrar={(s) => { guardarSesion(s); setSesion(s); setVista({ nombre: 'inicio' }); }} />;
  }

  const ir = (nombre, id = null) => setVista({ nombre, id });
  const u = sesion.usuario;
  const activo = vista.nombre === 'detalle' ? 'solicitudes' : vista.nombre;

  const pantalla = {
    inicio: <Inicio usuario={u} ir={ir} />,
    solicitudes: <Solicitudes usuario={u} ir={ir} />,
    nueva: <NuevaSolicitud ir={ir} />,
    detalle: <Detalle id={vista.id} usuario={u} ir={ir} />,
    reportes: <Reportes />,
    usuarios: <Usuarios yo={u} />,
    categorias: <Categorias />,
  }[vista.nombre];

  let grupoActual = '';

  return (
    <div className="app">
      <aside className="lateral">
        <img className="logo" src={logo} alt="SolveX" />
        <nav className="menu">
          {MENUS[u.rol].map(([clave, texto, icono, grupo]) => {
            const titulo = grupo !== grupoActual ? grupo : null;
            grupoActual = grupo;
            return (
              <div key={clave}>
                {titulo && <div className="menu-grupo">{titulo}</div>}
                <button className={activo === clave ? 'activo' : ''} onClick={() => ir(clave)}>
                  <span className="ico"><Icono nombre={icono} tamano={19} /></span>
                  {texto}
                </button>
              </div>
            );
          })}
        </nav>
        <div className="usuario-caja">
          <div className="usuario-fila">
            <div className="avatar">{iniciales(u.nombre)}</div>
            <div className="usuario-datos">
              <strong title={u.nombre}>{u.nombre}</strong>
              <BadgeRol rol={u.rol} />
            </div>
          </div>
          <button className="salir" onClick={() => { borrarSesion(); setSesion(null); }}>
            <Icono nombre="salir" tamano={18} /> Cerrar sesión
          </button>
        </div>
      </aside>
      <main className="contenido">{pantalla}</main>
    </div>
  );
}