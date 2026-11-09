export default function Barras({ datos, colores = {} }) {
  if (!datos?.length) return <p className="sub">Sin datos todavía</p>;
  const max = Math.max(...datos.map((d) => d.total));
  return datos.map((d) => (
    <div className="barra-fila" key={d.etiqueta}>
      <span>{d.etiqueta}</span>
      <div className="barra"><i style={{ width: `${(d.total / max) * 100}%`, background: colores[d.etiqueta] }} /></div>
      <b>{d.total}</b>
    </div>
  ));
}

export const COLOR_ESTADO = { Pendiente: '#98A2B3', Asignada: '#1181FB', 'En proceso': '#F79009', Resuelta: '#17B26A', Cerrada: '#031C3B' };
export const COLOR_PRIORIDAD = { Baja: '#98A2B3', Media: '#1181FB', Alta: '#F79009', Urgente: '#D92D20' };

export const ordenar = (datos, orden) => [...datos].sort((a, b) => orden.indexOf(a.etiqueta) - orden.indexOf(b.etiqueta));