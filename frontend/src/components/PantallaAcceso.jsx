import logo from '../assets/logo.png';
import logoOscuro from '../assets/logo-oscuro.png';

function Ilustracion() {
  return (
    <svg viewBox="0 0 420 320" className="acceso-ilustracion" aria-hidden="true">
      <circle cx="350" cy="60" r="70" className="ia-halo" />
      <circle cx="60" cy="270" r="50" className="ia-halo" />
      <rect x="40" y="56" width="104" height="208" rx="16" className="ia-columna" />
      <rect x="158" y="56" width="104" height="208" rx="16" className="ia-columna" />
      <rect x="276" y="56" width="104" height="208" rx="16" className="ia-columna" />
      <rect x="56" y="72" width="44" height="8" rx="4" className="ia-titulo" />
      <rect x="174" y="72" width="54" height="8" rx="4" className="ia-titulo" />
      <rect x="292" y="72" width="40" height="8" rx="4" className="ia-titulo" />

      <g className="ia-tarjeta">
        <rect x="52" y="94" width="80" height="50" rx="10" />
        <rect x="52" y="94" width="5" height="50" rx="2.5" className="ia-urgente" />
        <rect x="66" y="106" width="52" height="7" rx="3.5" className="ia-linea" />
        <rect x="66" y="120" width="36" height="6" rx="3" className="ia-linea suave" />
      </g>
      <g className="ia-tarjeta">
        <rect x="52" y="154" width="80" height="50" rx="10" />
        <rect x="52" y="154" width="5" height="50" rx="2.5" className="ia-media" />
        <rect x="66" y="166" width="44" height="7" rx="3.5" className="ia-linea" />
        <rect x="66" y="180" width="56" height="6" rx="3" className="ia-linea suave" />
      </g>

      <g className="ia-tarjeta ia-flotante">
        <rect x="170" y="110" width="80" height="58" rx="10" />
        <rect x="170" y="110" width="5" height="58" rx="2.5" className="ia-alta" />
        <rect x="184" y="122" width="50" height="7" rx="3.5" className="ia-linea" />
        <rect x="184" y="136" width="34" height="6" rx="3" className="ia-linea suave" />
        <circle cx="236" cy="154" r="8" className="ia-persona" />
      </g>
      <path d="M140 128c14 0 18-6 28-6" className="ia-flecha" />
      <path d="M162 116l7 6-8 5" className="ia-flecha" />

      <g className="ia-tarjeta">
        <rect x="288" y="94" width="80" height="50" rx="10" />
        <rect x="288" y="94" width="5" height="50" rx="2.5" className="ia-baja" />
        <rect x="302" y="106" width="40" height="7" rx="3.5" className="ia-linea" />
        <circle cx="352" cy="128" r="10" className="ia-ok" />
        <path d="M347 128l3.5 3.5 6.5-7" className="ia-check" />
      </g>
      <g className="ia-tarjeta">
        <rect x="288" y="154" width="80" height="50" rx="10" />
        <rect x="288" y="154" width="5" height="50" rx="2.5" className="ia-media" />
        <rect x="302" y="166" width="48" height="7" rx="3.5" className="ia-linea" />
        <circle cx="352" cy="188" r="10" className="ia-ok" />
        <path d="M347 188l3.5 3.5 6.5-7" className="ia-check" />
      </g>
      <circle cx="384" cy="250" r="6" className="ia-punto" />
      <circle cx="30" cy="40" r="4" className="ia-punto" />
    </svg>
  );
}

export default function PantallaAcceso({ children }) {
  return (
    <div className="acceso">
      <main className="acceso-form">
        <div className="login-caja">
          <img className="acceso-logo solo-claro" src={logo} alt="SolveX" />
          <img className="acceso-logo solo-oscuro" src={logoOscuro} alt="SolveX" />
          {children}
        </div>
      </main>
      <aside className="acceso-panel" aria-label="Sobre SolveX">
        <div className="acceso-panel-centro">
          <h2>Todas las solicitudes, en un solo lugar</h2>
          <p>Registra lo que necesitas, asigna a la persona indicada y sigue cada caso hasta resolverlo.</p>
          <Ilustracion />
        </div>
      </aside>
    </div>
  );
}
