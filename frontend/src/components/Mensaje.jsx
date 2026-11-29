import Icono from './Icono';

const ICONO = { error: 'AlertCircle', exito: 'CheckCircle2', info: 'Info' };

export default function Mensaje({ tipo = 'error', style, children }) {
  return (
    <div className={`${tipo} con-icono`} style={style}>
      <Icono nombre={ICONO[tipo] || 'Info'} tamano={18} />
      <span>{children}</span>
    </div>
  );
}
