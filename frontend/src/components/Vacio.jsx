import Icono from './Icono';

const ICONOS = {
  bandeja: 'Inbox',
  campana: 'CheckCircle2',
  busqueda: 'SearchX',
  registro: 'History',
};

export default function Vacio({ tipo = 'bandeja', titulo, texto, accion, compacto = false }) {
  return (
    <div className={`vacio-ilustrado ${compacto ? 'compacto' : ''}`}>
      <span className={`vacio-icono tipo-${tipo}`}><Icono nombre={ICONOS[tipo] || 'Inbox'} tamano={compacto ? 26 : 34} /></span>
      {titulo && <strong>{titulo}</strong>}
      {texto && <p>{texto}</p>}
      {accion && (
        <button type="button" className={`btn ${accion.secundario ? 'sec' : ''} chico`} onClick={accion.onClick}>
          {accion.icono && <Icono nombre={accion.icono} tamano={18} />} {accion.texto}
        </button>
      )}
    </div>
  );
}
