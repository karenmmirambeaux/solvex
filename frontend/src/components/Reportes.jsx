import { useEffect, useState } from 'react';
import { api, aQuery, duracion } from '../api';
import Icono from './Icono';
import Mensaje from './Mensaje';
import Avatar from './Avatar';
import { ESTADOS, PRIORIDADES } from './Badges';
import { Bloque, EsqKpis, EsqTabla } from './Esqueleto';
import { useAvisos } from './Avisos';

export default function Reportes() {
  const avisos = useAvisos();
  const [r, setR] = useState(null);
  const [tiempos, setTiempos] = useState(null);
  const [error, setError] = useState('');
  const [f, setF] = useState({ estado: '', prioridad: '', desde: '', hasta: '' });

  useEffect(() => {
    api.get('/reportes/resumen').then(setR).catch((e) => setError(e.message));
    api.get('/tiempos').then(setTiempos).catch(() => setTiempos([]));
  }, []);
  const poner = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (error) return <Mensaje tipo="error">{error}</Mensaje>;
  if (!r) {
    return (
      <div role="status" aria-busy="true"><span className="solo-lector">Cargando…</span>
        <div className="cabecera"><div><Bloque ancho={180} alto={28} /><Bloque ancho={300} alto={14} style={{ marginTop: 10 }} /></div></div>
        <div className="tarjeta" style={{ marginBottom: 16 }}><Bloque ancho="35%" alto={16} style={{ marginBottom: 16 }} /><Bloque alto={40} radio={10} /></div>
        <EsqKpis n={4} />
        <EsqTabla columnas={6} filas={4} />
      </div>
    );
  }

  return (
    <>
      <div className="cabecera"><div><h1>Reportes</h1><p className="sub">Desempeño de la atención y exportación de datos.</p></div></div>

      <div className="tarjeta" style={{ marginBottom: 16 }}>
        <h2>Exportar solicitudes (CSV para Excel)</h2>
        <div className="formulario-fila">
          <label>Estado<select value={f.estado} onChange={poner('estado')}><option value="">Todos</option>{ESTADOS.map((e) => <option key={e}>{e}</option>)}</select></label>
          <label>Prioridad<select value={f.prioridad} onChange={poner('prioridad')}><option value="">Todas</option>{PRIORIDADES.map((p) => <option key={p}>{p}</option>)}</select></label>
          <label>Desde<input type="date" value={f.desde} onChange={poner('desde')} /></label>
          <label>Hasta<input type="date" value={f.hasta} onChange={poner('hasta')} /></label>
          <button className="btn" onClick={() => api.descargar(`/reportes/solicitudes.csv?${aQuery(f)}`, 'solvex_solicitudes.csv').catch((e) => avisos.error(e.message))}>
            <Icono nombre="Download" tamano={18} /> Descargar
          </button>
        </div>
      </div>

      <div className="rejilla kpis">
        <div className="kpi"><span className="kpi-icono"><Icono nombre="CheckCircle2" tamano={22} /></span><span>Resueltas</span><strong>{r.resueltas}</strong></div>
        <div className="kpi"><span className="kpi-icono"><Icono nombre="Clock" tamano={22} /></span><span>Tiempo promedio</span><strong>{duracion(r.promedio_minutos)}</strong></div>
        <div className={`kpi ${r.cumplimiento_sla >= 80 ? 'ok' : ''}`}><span className="kpi-icono"><Icono nombre="BarChart3" tamano={22} /></span><span>Cumplimiento del objetivo</span><strong>{r.cumplimiento_sla == null ? '—' : `${r.cumplimiento_sla}%`}</strong></div>
        <div className={`kpi ${r.vencidas ? 'alerta' : ''}`}><span className="kpi-icono"><Icono nombre="AlertTriangle" tamano={22} /></span><span>Abiertas vencidas</span><strong>{r.vencidas}</strong></div>
      </div>

      <div className="tarjeta">
        <h2>Desempeño por técnico</h2>
        <div className="tabla-scroll">
          <table>
            <thead><tr><th>Técnico</th><th>Asignadas</th><th>Activas</th><th>Resueltas</th><th>Tiempo promedio</th><th>Calificación</th></tr></thead>
            <tbody>
              {r.por_tecnico.map((t) => (
                <tr key={t.id}><td><span className="con-avatar"><Avatar nombre={t.nombre} tamano={26} /><strong>{t.nombre}</strong></span></td><td>{t.asignadas}</td><td>{t.activas}</td><td>{t.resueltas}</td><td>{duracion(t.promedio_minutos == null ? null : Number(t.promedio_minutos))}</td><td>{t.calificacion_promedio == null ? '—' : <span className="con-ico"><Icono nombre="Star" tamano={14} fill="currentColor" className="estrella-ico" />{`${t.calificacion_promedio} (${t.calificaciones})`}</span>}</td></tr>
              ))}
              {!r.por_tecnico.length && <tr><td colSpan="6" className="vacio">Aún no hay solicitudes asignadas.</td></tr>}
            </tbody>
          </table>
        </div>
        {tiempos?.length > 0 && (
          <p className="sub" style={{ marginTop: 12 }}>Tiempos objetivo de resolución: {tiempos.map((t) => `${t.prioridad} ${t.horas} h`).join(' · ')}.</p>
        )}
      </div>
    </>
  );
}
