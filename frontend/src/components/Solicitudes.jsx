import { useEffect, useState } from 'react';
import { api, aQuery, duracion } from '../api';
import Icono from './Icono';
import Mensaje from './Mensaje';
import { BadgeEstado, BadgePrioridad, ESTADOS, PRIORIDADES } from './Badges';
import Tablero from './Tablero';
import Vacio from './Vacio';
import { EsqLista } from './Esqueleto';
import { useAvisos } from './Avisos';

const VACIOS = { q: '', estado: '', prioridad: '', categoria_id: '', etiqueta: '', responsable_id: '', desde: '', hasta: '' };

export default function Solicitudes({ usuario, ir }) {
  const avisos = useAvisos();
  const [filtros, setFiltros] = useState(VACIOS);
  const [pagina, setPagina] = useState(1);
  const [res, setRes] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [error, setError] = useState('');
  const [vista, setVista] = useState(() => { try { return localStorage.getItem('solvex_vista') === 'tablero' ? 'tablero' : 'lista'; } catch { return 'lista'; } });
  const gestion = ['encargado', 'administrador'].includes(usuario.rol);

  useEffect(() => {
    api.get('/categorias').then(setCategorias).catch(() => {});
    if (gestion) api.get('/usuarios/tecnicos').then(setTecnicos).catch(() => {});
  }, [gestion]);

  useEffect(() => {
    if (vista !== 'lista') return;
    const t = setTimeout(() => {
      api.get(`/solicitudes?${aQuery({ ...filtros, pagina, limite: 8 })}`).then((d) => { setRes(d); setError(''); }).catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [filtros, pagina, vista]);

  const elegirVista = (v) => { setVista(v); try { localStorage.setItem('solvex_vista', v); } catch { } };

  const cambiar = (campo) => (e) => { setFiltros({ ...filtros, [campo]: e.target.value }); setPagina(1); };
  const limpiar = () => { setFiltros(VACIOS); setPagina(1); };
  const titulo = { empleado: 'Mis solicitudes', tecnico: 'Mis asignaciones' }[usuario.rol] || 'Solicitudes';
  const hayFiltros = Object.values(filtros).some(Boolean);

  const exportar = () => api.descargar(`/reportes/solicitudes.csv?${aQuery(filtros)}`, 'solvex_solicitudes.csv').catch((e) => avisos.error(e.message));

  const vacio = hayFiltros
    ? <Vacio tipo="busqueda" titulo="Sin resultados" texto="No hay solicitudes que coincidan con esos filtros." accion={{ texto: 'Limpiar filtros', icono: 'Filter', onClick: limpiar, secundario: true }} />
    : usuario.rol === 'empleado'
      ? <Vacio tipo="bandeja" titulo="Aún no tienes solicitudes" texto="Cuando necesites algo, crea una solicitud y podrás seguir su avance aquí." accion={{ texto: 'Crear mi primera solicitud', icono: 'Plus', onClick: () => ir('nueva') }} />
      : <Vacio tipo="bandeja" titulo="No hay solicitudes" texto={usuario.rol === 'tecnico' ? 'Cuando te asignen una solicitud aparecerá aquí.' : 'Todavía no se ha registrado ninguna solicitud.'} />;

  return (
    <>
      <div className="cabecera">
        <div><h1>{titulo}</h1><p className="sub">{vista === 'tablero' ? 'Arrastra una tarjeta a otra columna para cambiar su estado' : res ? `${res.total} resultado${res.total === 1 ? '' : 's'}` : 'Cargando…'}</p></div>
        <div className="acciones">
          <div className="conmutador" role="group" aria-label="Vista">
            <button className={vista === 'lista' ? 'activo' : ''} aria-pressed={vista === 'lista'} onClick={() => elegirVista('lista')}><Icono nombre="ClipboardList" tamano={18} /> Lista</button>
            <button className={vista === 'tablero' ? 'activo' : ''} aria-pressed={vista === 'tablero'} onClick={() => elegirVista('tablero')}><Icono nombre="Kanban" tamano={18} /> Tablero</button>
          </div>
          {gestion && <button className="btn sec" onClick={exportar}><Icono nombre="Download" tamano={18} /> Exportar CSV</button>}
          {usuario.rol === 'empleado' && <button className="btn" onClick={() => ir('nueva')}><Icono nombre="Plus" tamano={18} /> Nueva</button>}
        </div>
      </div>

      <div className="filtros">
        <div className="buscador"><Icono nombre="Search" tamano={18} />
          <input placeholder="Buscar por título, descripción o #" aria-label="Buscar en solicitudes" value={filtros.q} onChange={cambiar('q')} />
        </div>
        <select value={filtros.estado} onChange={cambiar('estado')} aria-label="Estado"><option value="">Todos los estados</option>{ESTADOS.map((e) => <option key={e}>{e}</option>)}</select>
        <select value={filtros.prioridad} onChange={cambiar('prioridad')} aria-label="Prioridad"><option value="">Toda prioridad</option>{PRIORIDADES.map((p) => <option key={p}>{p}</option>)}</select>
        <select value={filtros.categoria_id} onChange={cambiar('categoria_id')} aria-label="Categoría"><option value="">Toda categoría</option>{categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select>
        <input placeholder="Etiqueta" aria-label="Etiqueta" value={filtros.etiqueta} onChange={cambiar('etiqueta')} maxLength={20} />
        {gestion && (
          <select value={filtros.responsable_id} onChange={cambiar('responsable_id')} aria-label="Responsable">
            <option value="">Todo responsable</option><option value="sin">Sin asignar</option>
            {tecnicos.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
          </select>
        )}
        <input type="date" title="Desde" aria-label="Desde" value={filtros.desde} onChange={cambiar('desde')} />
        <input type="date" title="Hasta" aria-label="Hasta" value={filtros.hasta} onChange={cambiar('hasta')} />
        {hayFiltros && <button className="btn sec" onClick={limpiar}><Icono nombre="Filter" tamano={18} /> Limpiar</button>}
      </div>

      {vista === 'tablero' ? <Tablero filtros={filtros} gestion={gestion} tecnicos={tecnicos} ir={ir} /> : (
      <>
      {error && <Mensaje tipo="error">{error}</Mensaje>}
      {!res && !error && <EsqLista />}
      {res && (
        <div className="lista">
          {res.datos.map((s) => (
            <button key={s.id} className={`fila p-${s.prioridad.toLowerCase()}`} onClick={() => ir('detalle', s.id)}>
              <div>
                <h3>#{s.id} · {s.titulo}</h3>
                <div className="meta">
                  <span>{s.categoria}</span>
                  {usuario.rol !== 'empleado' && <span>Solicita: {s.solicitante}</span>}
                  <span>Responsable: {s.responsable || 'sin asignar'}</span>
                  <span><Icono nombre="Clock" tamano={14} /> {duracion(s.minutos_atencion)}</span>
                  {s.etiquetas && <span className="chips">{s.etiquetas.split(',').map((e) => <span className="chip" key={e}>{e}</span>)}</span>}
                  {s.vencida && <span className="vencida"><Icono nombre="AlertTriangle" tamano={14} /> Vencida</span>}
                </div>
              </div>
              <div className="lado"><BadgePrioridad prioridad={s.prioridad} /><BadgeEstado estado={s.estado} /></div>
            </button>
          ))}
          {!res.datos.length && vacio}
        </div>
      )}

      {res && res.paginas > 1 && (
        <div className="paginacion">
          <button className="btn sec chico" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
          Página {res.pagina} de {res.paginas}
          <button className="btn sec chico" disabled={pagina >= res.paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
        </div>
      )}
      </>
      )}
    </>
  );
}
