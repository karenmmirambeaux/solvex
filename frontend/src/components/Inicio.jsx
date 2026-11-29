import { useEffect, useState } from 'react';
import { api, duracion } from '../api';
import Icono from './Icono';
import Mensaje from './Mensaje';
import Barras, { Dona, COLOR_ESTADO, COLOR_PRIORIDAD, ordenar } from './Barras';
import { ESTADOS, PRIORIDADES } from './Badges';
import { EsqInicio } from './Esqueleto';

const SALUDO = {
  empleado: 'Aquí puedes seguir el avance de tus solicitudes.',
  tecnico: 'Estas son las solicitudes que tienes asignadas.',
  encargado: 'Resumen general de la atención del área.',
  administrador: 'Resumen general del sistema.',
};

const saludoPorHora = (h) => (h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches');
const sinMovimiento = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function NumeroAnimado({ valor, formato = (n) => n }) {
  const [quieto] = useState(sinMovimiento);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (quieto) return;
    let cuadro;
    const inicio = performance.now();
    const paso = (t) => {
      const p = Math.min((t - inicio) / 700, 1);
      setN(Math.round(valor * (1 - (1 - p) ** 3)));
      if (p < 1) cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [valor, quieto]);
  return formato(quieto ? valor : n);
}

function Tendencia({ actual, anterior, creadas, mejor }) {
  if (actual == null || !(anterior > 0) || !(creadas >= 3)) return null;
  const dif = actual - anterior;
  const clase = dif === 0 || !mejor ? 'neutra' : (dif < 0) === (mejor === 'baja') ? 'buena' : 'mala';
  const flecha = dif > 0 ? '▲' : dif < 0 ? '▼' : '=';
  const cifra = dif === 0 ? 'sin cambios' : Math.abs(dif);
  const leer = dif === 0 ? 'Sin cambios frente a la semana anterior' : `${dif > 0 ? 'Subió' : 'Bajó'} ${Math.abs(dif)} frente a la semana anterior`;
  return (
    <span className={`tendencia-kpi ${clase}`} title={`Comparado con los 7 días anteriores (${anterior})`}>
      <span aria-hidden="true">{flecha} {cifra} <span className="tend-larga">vs. semana anterior</span><span className="tend-corta">vs. sem. ant.</span></span>
      <span className="solo-lector">{leer}</span>
    </span>
  );
}

function Kpi({ icono, titulo, valor, formato, nota, tendencia, tono = '', compacto = false }) {
  return (
    <div className={`kpi ${tono} ${compacto ? 'kpi-compacto' : ''}`}>
      <span className="kpi-icono"><Icono nombre={icono} tamano={22} /></span>
      <span>{titulo}</span>
      <strong>{valor == null ? '—' : <NumeroAnimado valor={valor} formato={formato} />}</strong>
      {nota && <small>{nota}</small>}
      {tendencia}
    </div>
  );
}

export default function Inicio({ usuario, ir }) {
  const [r, setR] = useState(null);
  const [error, setError] = useState('');
  const [hoy] = useState(() => new Date());
  const hora = hoy.getHours();

  useEffect(() => { api.get('/reportes/resumen').then(setR).catch((e) => setError(e.message)); }, []);

  if (error) return <Mensaje tipo="error">{error}</Mensaje>;
  if (!r) return <EsqInicio />;

  const conteo = Object.fromEntries(r.tendencia.map((d) => [d.dia, d.total]));
  const dias = Array.from({ length: 14 }, (_, i) => {
    const f = new Date(hoy); f.setDate(f.getDate() - (13 - i));
    const dia = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
    return { dia, total: conteo[dia] || 0 };
  });
  const maxDia = Math.max(1, ...dias.map((d) => d.total));
  const gestion = ['encargado', 'administrador'].includes(usuario.rol);
  const { actual: sa, anterior: sp } = r.semana || { actual: {}, anterior: {} };
  const creadas = (sa.creadas || 0) + (sp.creadas || 0);
  const porcentaje = (n) => `${n}%`;

  return (
    <>
      <div className="cabecera">
        <div><h1>{saludoPorHora(hora)}, {usuario.nombre.split(' ')[0]}</h1><p className="sub">{SALUDO[usuario.rol]}</p></div>
        {usuario.rol === 'empleado' && <button className="btn" onClick={() => ir('nueva')}><Icono nombre="Plus" tamano={18} /> Nueva solicitud</button>}
      </div>

      <div className="rejilla kpis">
        <Kpi icono="Inbox" titulo="Total" valor={r.total} nota={sa.creadas != null ? `${sa.creadas} creada${sa.creadas === 1 ? '' : 's'} esta semana` : null}
          tendencia={<Tendencia actual={sa.creadas} anterior={sp.creadas} creadas={creadas} />} />
        <Kpi icono="FolderOpen" titulo="Abiertas" valor={r.abiertas} />
        {gestion && <Kpi icono="UserX" titulo="Sin asignar" valor={r.sin_asignar} />}
        <Kpi icono="AlertTriangle" titulo="Vencidas" valor={r.vencidas} nota="fuera del tiempo objetivo" tono={r.vencidas ? 'alerta' : ''} />
        <Kpi icono="Clock" titulo="Tiempo promedio" valor={r.promedio_minutos} formato={duracion} nota="de resolución" compacto />
        <Kpi icono="CheckCircle2" titulo="Cumplimiento" valor={r.cumplimiento_sla} formato={porcentaje} nota="resueltas a tiempo" tono={r.cumplimiento_sla >= 80 ? 'ok' : ''} />
      </div>

      <div className="rejilla dos">
        <div className="tarjeta"><h2>Por estado</h2><Dona datos={ordenar(r.por_estado, ESTADOS)} colores={COLOR_ESTADO} /></div>
        <div className="tarjeta"><h2>Por prioridad</h2><Barras datos={ordenar(r.por_prioridad, PRIORIDADES)} colores={COLOR_PRIORIDAD} /></div>
        <div className="tarjeta"><h2>Por categoría</h2><Barras datos={r.por_categoria} /></div>
        <div className="tarjeta">
          <h2>Solicitudes creadas · últimos 14 días</h2>
          {r.tendencia.length ? (
            <div className="tendencia">
              {dias.map((d, i) => (
                <div key={d.dia} title={`${d.dia}: ${d.total}`}>
                  <span>{d.total}</span><i style={{ height: `${(d.total / maxDia) * 85}%`, animationDelay: `${i * 30}ms` }} />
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
