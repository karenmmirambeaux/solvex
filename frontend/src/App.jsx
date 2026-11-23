import { useCallback, useEffect, useState } from 'react';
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
import Auditoria from './components/Auditoria';
import Tiempos from './components/Tiempos';
import Campana from './components/Campana';
import Restablecer from './components/Restablecer';
import Perfil from './components/Perfil';
import BusquedaGlobal from './components/BusquedaGlobal';
import Avatar from './components/Avatar';
import { Modal } from './components/Modal';
import logo from './assets/logo-horizontal.png';
import logoOscuro from './assets/logo-horizontal-oscuro.png';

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
    ['tiempos', 'Tiempos objetivo', 'reloj', 'Administración'],
    ['auditoria', 'Auditoría', 'escudo', 'Administración'],
  ],
};

const MOVIL = '(max-width: 900px)';

const leerToken = () => {
  const m = window.location.hash.match(/^#restablecer=(.+)$/);
  return m ? m[1] : null;
};

const escribiendo = (el) => !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));

function Atajos({ rol, onCerrar }) {
  const lista = [
    [['Ctrl', 'K'], 'Abrir la búsqueda global'],
    ...(rol === 'empleado' ? [[['N'], 'Crear una nueva solicitud']] : []),
    [['?'], 'Mostrar esta ayuda'],
    [['Esc'], 'Cerrar búsqueda, menús y ventanas'],
    [['↑', '↓', 'Enter'], 'Moverse y elegir en la búsqueda y en las menciones'],
    [['@'], 'Mencionar a alguien al escribir un comentario'],
  ];
  return (
    <Modal titulo="Atajos de teclado" onCerrar={onCerrar}>
      <ul className="atajos">
        {lista.map(([teclas, texto]) => (
          <li key={texto}><span>{teclas.map((t) => <kbd key={t}>{t}</kbd>)}</span>{texto}</li>
        ))}
      </ul>
      <p className="sub" style={{ marginTop: 12 }}>Los atajos de una sola tecla no se activan mientras escribes en un campo.</p>
      <div className="acciones modal-acciones"><button className="btn" onClick={onCerrar} data-autofoco="">Entendido</button></div>
    </Modal>
  );
}

export default function App() {
  const [sesion, setSesion] = useState(leerSesion());
  const [vista, setVista] = useState({ nombre: 'inicio' });
  const [token, setToken] = useState(leerToken);
  const [tema, setTema] = useState(() => document.documentElement.getAttribute('data-tema') || 'claro');
  const [movil, setMovil] = useState(() => window.matchMedia(MOVIL).matches);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [atajos, setAtajos] = useState(false);

  const ir = useCallback((nombre, id = null) => { setVista({ nombre, id }); setMenuAbierto(false); window.scrollTo(0, 0); }, []);
  const rol = sesion?.usuario.rol;

  useEffect(() => {
    const mq = window.matchMedia(MOVIL);
    const cambio = (e) => { setMovil(e.matches); if (!e.matches) setMenuAbierto(false); };
    mq.addEventListener('change', cambio);
    return () => mq.removeEventListener('change', cambio);
  }, []);

  useEffect(() => {
    if (!menuAbierto) return;
    const tecla = (e) => { if (e.key === 'Escape') setMenuAbierto(false); };
    document.addEventListener('keydown', tecla);
    document.body.classList.add('sin-scroll');
    return () => { document.removeEventListener('keydown', tecla); document.body.classList.remove('sin-scroll'); };
  }, [menuAbierto]);

  useEffect(() => {
    if (!rol) return;
    const tecla = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (escribiendo(e.target) || escribiendo(document.activeElement)) return;
      if (document.querySelector('.modal-fondo')) return;
      if ((e.key === 'n' || e.key === 'N') && rol === 'empleado') { e.preventDefault(); ir('nueva'); }
      else if (e.key === '?') { e.preventDefault(); setAtajos(true); }
    };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }, [rol, ir]);

  const cambiarTema = () => {
    const t = tema === 'oscuro' ? 'claro' : 'oscuro';
    document.documentElement.setAttribute('data-tema', t);
    try { localStorage.setItem('solvex_tema', t); } catch { }
    setTema(t);
  };

  if (token) {
    return <Restablecer token={token} onListo={() => { window.history.replaceState(null, '', window.location.pathname + window.location.search); setToken(null); }} />;
  }

  if (!sesion) {
    return <Login onEntrar={(s) => { guardarSesion(s); setSesion(s); setVista({ nombre: 'inicio' }); }} />;
  }

  const u = sesion.usuario;
  const cambiarNombre = (nombre) => {
    const s = { ...sesion, usuario: { ...sesion.usuario, nombre } };
    guardarSesion(s);
    setSesion(s);
  };
  const activo = vista.nombre === 'detalle' ? 'solicitudes' : vista.nombre;

  const pantalla = {
    inicio: <Inicio usuario={u} ir={ir} />,
    solicitudes: <Solicitudes usuario={u} ir={ir} />,
    nueva: <NuevaSolicitud ir={ir} />,
    detalle: <Detalle id={vista.id} usuario={u} ir={ir} />,
    reportes: <Reportes />,
    usuarios: <Usuarios yo={u} filtroId={vista.id} onVerTodos={() => ir('usuarios')} />,
    categorias: <Categorias />,
    auditoria: <Auditoria />,
    tiempos: <Tiempos />,
    perfil: <Perfil onNombre={cambiarNombre} />,
  }[vista.nombre];

  const grupos = MENUS[u.rol].reduce((acc, item) => {
    const g = acc.find((x) => x.nombre === item[3]);
    if (g) g.items.push(item); else acc.push({ nombre: item[3], items: [item] });
    return acc;
  }, []);

  return (
    <div className="app">
      {movil && (
        <header className="barra-movil">
          <button type="button" className="icono-btn hamburguesa" onClick={() => setMenuAbierto(true)} aria-label="Abrir menú" aria-expanded={menuAbierto} aria-controls="menu-lateral">
            <Icono nombre="menu" tamano={22} />
          </button>
          <img className="logo solo-claro" src={logo} alt="SolveX" />
          <img className="logo solo-oscuro" src={logoOscuro} alt="SolveX" />
          <Campana ir={ir} clave={`${vista.nombre}-${vista.id ?? ''}`} />
        </header>
      )}
      {movil && menuAbierto && <div className="velo-menu" onClick={() => setMenuAbierto(false)} />}
      <aside className={`lateral ${movil ? 'cajon' : ''} ${menuAbierto ? 'abierto' : ''}`} id="menu-lateral" inert={movil && !menuAbierto ? true : undefined}>
        <div className="lateral-cabeza">
          <img className="logo solo-claro" src={logo} alt="SolveX" />
          <img className="logo solo-oscuro" src={logoOscuro} alt="SolveX" />
          {movil
            ? <button type="button" className="icono-btn" onClick={() => setMenuAbierto(false)} aria-label="Cerrar menú"><Icono nombre="cerrar" tamano={20} /></button>
            : <Campana ir={ir} clave={`${vista.nombre}-${vista.id ?? ''}`} />}
        </div>
        <nav className="menu" aria-label="Principal">
          {grupos.map((g) => (
            <div key={g.nombre}>
              <div className="menu-grupo">{g.nombre}</div>
              {g.items.map(([clave, texto, icono]) => (
                <button key={clave} className={activo === clave ? 'activo' : ''} aria-current={activo === clave ? 'page' : undefined} onClick={() => ir(clave)}>
                  <span className="ico"><Icono nombre={icono} tamano={19} /></span>
                  {texto}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="usuario-caja">
          <button type="button" className={`usuario-fila ${activo === 'perfil' ? 'activo' : ''}`} onClick={() => ir('perfil')} title="Mi perfil">
            <Avatar nombre={u.nombre} tamano={38} titulo={false} />
            <div className="usuario-datos">
              <strong title={u.nombre}>{u.nombre}</strong>
              <BadgeRol rol={u.rol} />
            </div>
          </button>
          <button className="salir tema" onClick={cambiarTema}>
            <Icono nombre={tema === 'oscuro' ? 'sol' : 'luna'} tamano={18} /> {tema === 'oscuro' ? 'Modo claro' : 'Modo oscuro'}
          </button>
          <button className="salir tema" onClick={() => setAtajos(true)}>
            <Icono nombre="teclado" tamano={18} /> Atajos de teclado
          </button>
          <button className="salir" onClick={() => { borrarSesion(); setSesion(null); }}>
            <Icono nombre="salir" tamano={18} /> Cerrar sesión
          </button>
        </div>
      </aside>
      <main className="contenido">
        <div className="barra-superior"><BusquedaGlobal usuario={u} ir={ir} /></div>
        <div className="pantalla" key={`${vista.nombre}-${vista.id ?? ''}`}>{pantalla}</div>
      </main>
      {atajos && <Atajos rol={u.rol} onCerrar={() => setAtajos(false)} />}
    </div>
  );
}
