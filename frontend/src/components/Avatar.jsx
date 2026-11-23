const COLORES = ['#1D4ED8', '#7C3AED', '#BE185D', '#B91C1C', '#B45309', '#047857', '#0F766E', '#4338CA', '#A21CAF', '#475569', '#0369A1', '#9D174D'];

export const iniciales = (nombre = '') =>
  nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';

export const colorDe = (nombre = '') => {
  let h = 0;
  for (const c of nombre.trim().toLowerCase()) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return COLORES[h % COLORES.length];
};

export default function Avatar({ nombre, tamano = 30, titulo = true }) {
  return (
    <span className="avatar-ini" title={titulo ? nombre : undefined} aria-hidden="true"
      style={{ background: colorDe(nombre), width: tamano, height: tamano, fontSize: Math.round(tamano * 0.4) }}>
      {iniciales(nombre)}
    </span>
  );
}
