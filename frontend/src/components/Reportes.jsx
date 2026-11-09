import { useEffect, useState } from 'react';
import { api, aQuery, duracion } from '../api';
import Icono from './Icono';
import { ESTADOS, PRIORIDADES } from './Badges';

export default function Reportes() {
  const [r, setR] = useState(null);
  const [error, setError] = useState('');
  const [f, setF] = useState({ estado: '', prioridad: '', desde: '', hasta: '' });

  useEffect(() => { api.get('/reportes/resumen').then(setR).catch((e) => setError(e.message)); }, []);
  const poner = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (error) return <div className="error">{error}</div>;
  if (!r) return <p className="sub">Cargando…</p>;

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
          <button className="btn" onClick={() => api.descargar(`/reportes/solicitudes.csv?${aQuery(f)}`, 'solvex_solicitudes.csv').catch((e) => setError(e.message))}>
            <Icono nombre="descargar" tamano={18} /> Descargar
          </button>
        </div>
      </div>

      <div className="rejilla kpis">
        <div className="kpi"><span>Resueltas</span><strong>{r.resueltas}</strong></div>
        <div className="kpi"><span>Tiempo promedio</span><strong style={{ fontSize: 22, lineHeight: '38px' }}>{duracion(r.promedio_minutos)}</strong></div>
        <div className={`kpi ${r.cumplimiento_sla >= 80 ? 'ok' : ''}`}><span>Cumplimiento del objetivo</span><strong>{r.cumplimiento_sla == null ? '—' : `${r.cumplimiento_sla}%`}</strong></div>
        <div className={`kpi ${r.vencidas ? 'alerta' : ''}`}><span>Abiertas vencidas</span><strong>{r.vencidas}</strong></div>
      </div>

      <div className="tarjeta">
        <h2>Desempeño por técnico</h2>
        <div className="tabla-scroll">
          <table>
            <thead><tr><th>Técnico</th><th>Asignadas</th><th>Activas</th><th>Resueltas</th><th>Tiempo promedio</th></tr></thead>
            <tbody>
              {r.por_tecnico.map((t) => (
                <tr key={t.id}><td><strong>{t.nombre}</strong></td><td>{t.asignadas}</td><td>{t.activas}</td><td>{t.resueltas}</td><td>{duracion(t.promedio_minutos == null ? null : Number(t.promedio_minutos))}</td></tr>
              ))}
              {!r.por_tecnico.length && <tr><td colSpan="5" className="vacio">Aún no hay solicitudes asignadas.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="sub" style={{ marginTop: 12 }}>Tiempos objetivo de resolución: Urgente 4 h · Alta 24 h · Media 72 h · Baja 120 h.</p>
      </div>
    </>
  );
}