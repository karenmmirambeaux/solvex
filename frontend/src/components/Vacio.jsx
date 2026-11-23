import Icono from './Icono';

const DIBUJOS = {
  bandeja: (
    <>
      <ellipse className="ilu-sombra" cx="80" cy="104" rx="56" ry="6" />
      <rect className="ilu-papel" x="46" y="14" width="68" height="52" rx="6" transform="rotate(-6 80 40)" />
      <path className="ilu-trazo-suave" d="M56 30h34M56 40h44M56 50h24" transform="rotate(-6 80 40)" />
      <path className="ilu-fondo" d="M24 62h30l8 14h36l8-14h30v28a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8z" />
      <path className="ilu-trazo" d="M24 62h30l8 14h36l8-14h30M24 62l14-22h84l14 22v28a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8z" />
      <circle className="ilu-acento" cx="128" cy="22" r="5" />
      <circle className="ilu-acento suave" cx="24" cy="36" r="3.5" />
    </>
  ),
  campana: (
    <>
      <ellipse className="ilu-sombra" cx="80" cy="104" rx="46" ry="6" />
      <path className="ilu-fondo" d="M52 80V56a28 28 0 0 1 56 0v24l8 10H44z" />
      <path className="ilu-trazo" d="M52 80V56a28 28 0 0 1 56 0v24l8 10H44zM70 90a10 10 0 0 0 20 0M80 28v-6" />
      <path className="ilu-trazo-suave" d="M118 26h12l-12 14h12M132 8h8l-8 9h8" />
    </>
  ),
  busqueda: (
    <>
      <ellipse className="ilu-sombra" cx="80" cy="104" rx="50" ry="6" />
      <circle className="ilu-fondo" cx="70" cy="52" r="32" />
      <circle className="ilu-trazo" cx="70" cy="52" r="32" />
      <path className="ilu-trazo" d="M93 75l26 26" strokeWidth="8" />
      <path className="ilu-trazo-suave" d="M60 44a10 10 0 1 1 13 9.5c-2.5 1-3 3-3 5.5M70 66v.5" />
      <circle className="ilu-acento" cx="122" cy="26" r="4.5" />
    </>
  ),
  registro: (
    <>
      <ellipse className="ilu-sombra" cx="80" cy="104" rx="48" ry="6" />
      <rect className="ilu-papel" x="46" y="14" width="68" height="84" rx="8" />
      <rect className="ilu-fondo" x="64" y="8" width="32" height="14" rx="5" />
      <rect className="ilu-trazo" x="46" y="14" width="68" height="84" rx="8" />
      <path className="ilu-trazo-suave" d="M60 40h40M60 52h40M60 64h26" />
      <path className="ilu-trazo" d="M98 70l6 6 12-14" />
      <circle className="ilu-acento suave" cx="128" cy="30" r="4" />
    </>
  ),
};

export default function Vacio({ tipo = 'bandeja', titulo, texto, accion, compacto = false }) {
  return (
    <div className={`vacio-ilustrado ${compacto ? 'compacto' : ''}`}>
      <svg viewBox="0 0 160 112" className="ilustracion" aria-hidden="true">{DIBUJOS[tipo]}</svg>
      {titulo && <strong>{titulo}</strong>}
      {texto && <p>{texto}</p>}
      {accion && (
        <button type="button" className={`btn ${accion.secundario ? 'sec' : ''} chico`} onClick={accion.onClick}>
          {accion.icono && <Icono nombre={accion.icono} tamano={16} />} {accion.texto}
        </button>
      )}
    </div>
  );
}
