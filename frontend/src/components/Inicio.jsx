import { useEffect, useState } from 'react';
import { api, duracion } from '../api';
import Icono from './Icono';
import Barras, { COLOR_ESTADO, COLOR_PRIORIDAD, ordenar } from './Barras';
import { ESTADOS, PRIORIDADES } from './Badges';

const SALUDO = {
  empleado: 'Aquí puedes seguir el avance de tus solicitudes.',
  tecnico: 'Estas son las solicitudes que tienes asignadas.',
  encargado: 'Resumen general de la atención del área.',
  administrador: 'Resumen general del sistema.',
};

export default function Inicio({ usuario, ir }) {
  const [r, setR] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api.get('/reportes/resumen').then(setR).catch((e) => setError(e.message)); }, []);

  if (error) return <div className="error">{error}</div>;
  if (!r) return <p className="sub">Cargando…</p>;

  const conteo = Object.fromEntries(r.tendencia.map((d) => [d.dia, d.total]));
  const dias = Array.from({ length: 14 }, (_, i) => {
    const f = new Date(); f.setDate(f.getDate() - (13 - i));
    const dia = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
    return { dia, total: conteo[dia] || 0 };
  });
  const maxDia = Math.max(1, ...dias.map((d) => d.total));
  const gestion = ['encargado', 'administrador'].includes(usuario.rol);

  return (
    <>
      <div className="cabecera">
        <div><h1>Hola, {usuario.nombre.split(' ')[0]}</h1><p className="sub">{SALUDO[usuario.rol]}</p></div>
        {usuario.rol === 'empleado' && <button className="btn" onClick={() => ir('nueva')}><Icono nombre="mas" tamano={18} /> Nueva solicitud</button>}
      </div>

      <div className="rejilla kpis">
        <div className="kpi"><span>Total</span><strong>{r.total}</strong></div>
        <div className="kpi"><span>Abiertas</span><strong>{r.abiertas}</strong></div>
        {gestion && <div className="kpi"><span>Sin asignar</span><strong>{r.sin_asignar}</strong></div>}
        <div className={`kpi ${r.vencidas ? 'alerta' : ''}`}><span>Vencidas</span><strong>{r.vencidas}</strong><small>fuera del tiempo objetivo</small></div>
        <div className="kpi"><span>Tiempo promedio</span><strong style={{ fontSize: 22, lineHeight: '38px' }}>{duracion(r.promedio_minutos)}</strong><small>de resolución</small></div>
        <div className={`kpi ${r.cumplimiento_sla >= 80 ? 'ok' : ''}`}><span>Cumplimiento</span><strong>{r.cumplimiento_sla == null ? '—' : `${r.cumplimiento_sla}%`}</strong><small>resueltas a tiempo</small></div>
      </div>

      <div className="rejilla dos">
        <div className="tarjeta"><h2>Por estado</h2><Barras datos={ordenar(r.por_estado, ESTADOS)} colores={COLOR_ESTADO} /></div>
        <div className="tarjeta"><h2>Por prioridad</h2><Barras datos={ordenar(r.por_prioridad, PRIORIDADES)} colores={COLOR_PRIORIDAD} /></div>
        <div className="tarjeta"><h2>Por categoría</h2><Barras datos={r.por_categoria} /></div>
        <div className="tarjeta">
          <h2>Solicitudes creadas · últimos 14 días</h2>
          {r.tendencia.length ? (
            <div className="tendencia">
              {dias.map((d) => (
                <div key={d.dia} title={`${d.dia}: ${d.total}`}>
                  <span>{d.total}</span><i style={{ height: `${(d.total / maxDia) * 85}%` }} />
                  <span>{d.dia.slice(8)}</span>
                </div>
              ))}
            </div>
          ) : <p className="sub">Sin solicitudes en este período</p>}
        </div>
      </div>
    </>
  );
}