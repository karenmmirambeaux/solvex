import { useEffect, useState } from 'react';
import { api, aQuery, duracion } from '../api';
import Icono from './Icono';
import { BadgeEstado, BadgePrioridad, ESTADOS, PRIORIDADES } from './Badges';

const VACIOS = { q: '', estado: '', prioridad: '', categoria_id: '', responsable_id: '', desde: '', hasta: '' };

export default function Solicitudes({ usuario, ir }) {
  const [filtros, setFiltros] = useState(VACIOS);
  const [pagina, setPagina] = useState(1);
  const [res, setRes] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [error, setError] = useState('');
  const gestion = ['encargado', 'administrador'].includes(usuario.rol);

  useEffect(() => {
    api.get('/categorias').then(setCategorias).catch(() => {});
    if (gestion) api.get('/usuarios/tecnicos').then(setTecnicos).catch(() => {});
  }, [gestion]);

  useEffect(() => {
    const t = setTimeout(() => {
      api.get(`/solicitudes?${aQuery({ ...filtros, pagina, limite: 8 })}`).then((d) => { setRes(d); setError(''); }).catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [filtros, pagina]);

  const cambiar = (campo) => (e) => { setFiltros({ ...filtros, [campo]: e.target.value }); setPagina(1); };
  const titulo = { empleado: 'Mis solicitudes', tecnico: 'Mis asignaciones' }[usuario.rol] || 'Solicitudes';
  const hayFiltros = Object.values(filtros).some(Boolean);

  const exportar = () => api.descargar(`/reportes/solicitudes.csv?${aQuery(filtros)}`, 'solvex_solicitudes.csv').catch((e) => setError(e.message));

  return (
    <>
      <div className="cabecera">
        <div><h1>{titulo}</h1><p className="sub">{res ? `${res.total} resultado${res.total === 1 ? '' : 's'}` : 'Cargando…'}</p></div>
        <div className="acciones">
          {gestion && <button className="btn sec" onClick={exportar}><Icono nombre="descargar" tamano={18} /> Exportar CSV</button>}
          {usuario.rol === 'empleado' && <button className="btn" onClick={() => ir('nueva')}><Icono nombre="mas" tamano={18} /> Nueva</button>}
        </div>
      </div>

      <div className="filtros">
        <div className="buscador"><Icono nombre="buscar" tamano={18} />
          <input placeholder="Buscar por título, descripción o #" value={filtros.q} onChange={cambiar('q')} />
        </div>
        <select value={filtros.estado} onChange={cambiar('estado')}><option value="">Todos los estados</option>{ESTADOS.map((e) => <option key={e}>{e}</option>)}</select>
        <select value={filtros.prioridad} onChange={cambiar('prioridad')}><option value="">Toda prioridad</option>{PRIORIDADES.map((p) => <option key={p}>{p}</option>)}</select>
        <select value={filtros.categoria_id} onChange={cambiar('categoria_id')}><option value="">Toda categoría</option>{categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select>
        {gestion && (
          <select value={filtros.responsable_id} onChange={cambiar('responsable_id')}>
            <option value="">Todo responsable</option><option value="sin">Sin asignar</option>
            {tecnicos.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
          </select>
        )}
        <input type="date" title="Desde" value={filtros.desde} onChange={cambiar('desde')} />
        <input type="date" title="Hasta" value={filtros.hasta} onChange={cambiar('hasta')} />
        {hayFiltros && <button className="btn sec" onClick={() => { setFiltros(VACIOS); setPagina(1); }}>Limpiar</button>}
      </div>

      {error && <div className="error">{error}</div>}
      <div className="lista">
        {res?.datos.map((s) => (
          <button key={s.id} className={`fila p-${s.prioridad.toLowerCase()}`} onClick={() => ir('detalle', s.id)}>
            <div>
              <h3>#{s.id} · {s.titulo}</h3>
              <div className="meta">
                <span>{s.categoria}</span>
                {usuario.rol !== 'empleado' && <span>Solicita: {s.solicitante}</span>}
                <span>Responsable: {s.responsable || 'sin asignar'}</span>
                <span><Icono nombre="reloj" tamano={13} /> {duracion(s.minutos_atencion)}</span>
                {s.vencida && <span className="vencida"><Icono nombre="alerta" tamano={14} /> Vencida</span>}
              </div>
            </div>
            <div className="lado"><BadgePrioridad prioridad={s.prioridad} /><BadgeEstado estado={s.estado} /></div>
          </button>
        ))}
        {res && !res.datos.length && <div className="vacio">No hay solicitudes con esos criterios.</div>}
      </div>

      {res && res.paginas > 1 && (
        <div className="paginacion">
          <button className="btn sec chico" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
          Página {res.pagina} de {res.paginas}
          <button className="btn sec chico" disabled={pagina >= res.paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
        </div>
      )}
    </>
  );
}