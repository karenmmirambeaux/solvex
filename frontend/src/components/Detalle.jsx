import { useCallback, useEffect, useRef, useState } from 'react';
import { api, fechaHora, duracion } from '../api';
import Icono from './Icono';
import { BadgeEstado, BadgePrioridad, BadgeRol, PRIORIDADES } from './Badges';
import VistaArchivo, { esImagen, tamanoLegible } from './VistaArchivo';
import Miniatura, { Visor } from './Miniatura';

const MAX = 5 * 1024 * 1024;
const PERMITIDOS = /\.(png|jpe?g|pdf|txt|docx?|xlsx?)$/i;

const etiquetaAccion = (actual, nuevo) => ({
  'Asignada>En proceso': 'Iniciar atención',
  'En proceso>Resuelta': 'Marcar como resuelta',
  'Resuelta>Cerrada': 'Confirmar y cerrar',
  'Resuelta>En proceso': 'Reabrir',
}[`${actual}>${nuevo}`] || nuevo);

export default function Detalle({ id, ir }) {
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [tecnicos, setTecnicos] = useState([]);
  const [tecnicoId, setTecnicoId] = useState('');
  const [texto, setTexto] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [nuevoArchivo, setNuevoArchivo] = useState(null);
  const [visor, setVisor] = useState(null);
  const [editando, setEditando] = useState(false);
  const [categorias, setCategorias] = useState([]);
  const [form, setForm] = useState({ titulo: '', descripcion: '', categoria_id: '', prioridad: 'Media' });
  const inputArchivo = useRef();

  const cargar = useCallback(() => {
    api.get(`/solicitudes/${id}`).then((x) => { setD(x); setError(''); }).catch((e) => setError(e.message));
  }, [id]);
  useEffect(cargar, [cargar]);

  useEffect(() => {
    if (d?.puede_asignar) api.get('/usuarios/tecnicos').then((t) => { setTecnicos(t); setTecnicoId(d.solicitud.responsable_id || t[0]?.id || ''); });
  }, [d?.puede_asignar, d?.solicitud.responsable_id]);

  const ejecutar = async (fn, ok) => {
    setOcupado(true); setError(''); setAviso('');
    try { await fn(); if (ok) setAviso(ok); cargar(); }
    catch (e) { setError(e.message); }
    finally { setOcupado(false); }
  };

  if (error && !d) return <><button className="btn sec" onClick={() => ir('solicitudes')}>Volver</button><div className="error" style={{ marginTop: 16 }}>{error}</div></>;
  if (!d) return <p className="sub">Cargando…</p>;
  const s = d.solicitud;

  const comentar = (e) => {
    e.preventDefault();
    if (!texto.trim()) return;
    ejecutar(async () => { await api.post(`/solicitudes/${id}/comentarios`, { texto }); setTexto(''); });
  };
  const abrirEdicion = () => {
    setForm({ titulo: s.titulo, descripcion: s.descripcion, categoria_id: s.categoria_id, prioridad: s.prioridad });
    if (!categorias.length) api.get('/categorias').then(setCategorias).catch((e) => setError(e.message));
    setError(''); setAviso('');
    setEditando(true);
  };
  const guardar = (e) => {
    e.preventDefault();
    ejecutar(async () => { await api.patch(`/solicitudes/${id}`, form); setEditando(false); }, 'Solicitud actualizada');
  };
  const ponerForm = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const elegir = (e) => {
    const a = e.target.files[0];
    e.target.value = '';
    if (!a) return;
    if (!PERMITIDOS.test(a.name)) return setError('Tipo de archivo no permitido');
    if (a.size > MAX) return setError('El archivo supera 5 MB');
    setError('');
    setNuevoArchivo(a);
  };
  const subir = () => {
    const fd = new FormData(); fd.append('archivo', nuevoArchivo);
    ejecutar(async () => { await api.post(`/solicitudes/${id}/adjuntos`, fd); setNuevoArchivo(null); }, 'Archivo adjuntado');
  };

  return (
    <>
      <button className="btn sec chico" onClick={() => ir('solicitudes')} style={{ marginBottom: 16 }}><Icono nombre="volver" tamano={16} /> Volver</button>
      <div className="cabecera">
        <div><h1>#{s.id} · {s.titulo}</h1><p className="sub">Creada el {fechaHora(s.creado_en)} por {s.solicitante}</p></div>
        <div className="acciones">
          {d.puede_editar && !editando && <button className="btn sec chico" onClick={abrirEdicion}><Icono nombre="editar" tamano={15} /> Editar</button>}
          <BadgePrioridad prioridad={s.prioridad} /><BadgeEstado estado={s.estado} />
        </div>
      </div>
      {error && <div className="error" style={{ marginBottom: 14 }}>{error}</div>}
      {aviso && <div className="exito" style={{ marginBottom: 14 }}>{aviso}</div>}

      <div className="detalle">
        <div className="principal">
          {editando ? (
            <form className="tarjeta" onSubmit={guardar} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2 style={{ margin: 0 }}>Editar solicitud</h2>
              <label>Título<input value={form.titulo} onChange={ponerForm('titulo')} maxLength={150} required /></label>
              <label>Descripción<textarea value={form.descripcion} onChange={ponerForm('descripcion')} maxLength={2000} required /></label>
              <div className="formulario-fila">
                <label>Categoría<select value={form.categoria_id} onChange={ponerForm('categoria_id')}>{categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
                <label>Prioridad<select value={form.prioridad} onChange={ponerForm('prioridad')}>{PRIORIDADES.map((p) => <option key={p}>{p}</option>)}</select></label>
              </div>
              <div className="acciones">
                <button className="btn" disabled={ocupado}>Guardar cambios</button>
                <button type="button" className="btn sec" onClick={() => setEditando(false)}>Cancelar</button>
              </div>
            </form>
          ) : (
            <div className="tarjeta"><h2>Descripción</h2><p style={{ whiteSpace: 'pre-wrap' }}>{s.descripcion}</p></div>
          )}

          {(d.acciones.length > 0 || d.puede_asignar) && (
            <div className="tarjeta">
              <h2>Acciones</h2>
              {d.puede_asignar && (
                <div className="nuevo-comentario" style={{ marginTop: 0, marginBottom: d.acciones.length ? 14 : 0 }}>
                  <label style={{ flex: 1 }}>{s.responsable ? 'Reasignar a' : 'Asignar a un técnico'}
                    <select value={tecnicoId} onChange={(e) => setTecnicoId(e.target.value)}>
                      {tecnicos.map((t) => <option key={t.id} value={t.id}>{t.nombre} · {t.carga} activa{t.carga === 1 ? '' : 's'}</option>)}
                    </select>
                  </label>
                  <button className="btn" disabled={ocupado || !tecnicoId} onClick={() => ejecutar(() => api.patch(`/solicitudes/${id}/asignar`, { tecnico_id: tecnicoId }), 'Técnico asignado')}>Asignar</button>
                </div>
              )}
              <div className="acciones">
                {d.acciones.map((nuevo) => (
                  <button key={nuevo} className={`btn ${nuevo === 'En proceso' && s.estado === 'Resuelta' ? 'sec' : ''}`} disabled={ocupado}
                    onClick={() => ejecutar(() => api.patch(`/solicitudes/${id}/estado`, { estado: nuevo }), `Estado: ${nuevo}`)}>
                    <Icono nombre="check" tamano={16} /> {etiquetaAccion(s.estado, nuevo)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="tarjeta">
            <h2>Comentarios ({d.comentarios.length})</h2>
            {d.comentarios.map((c) => (
              <div className="comentario" key={c.id}>
                <header><strong>{c.usuario}</strong><BadgeRol rol={c.rol} /> {fechaHora(c.creado_en)}</header>
                <p>{c.texto}</p>
              </div>
            ))}
            {!d.comentarios.length && <p className="sub">Aún no hay comentarios.</p>}
            {d.puede_comentar ? (
              <form className="nuevo-comentario" onSubmit={comentar}>
                <textarea placeholder="Escribe un comentario…" value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={1000} />
                <button className="btn" disabled={ocupado || !texto.trim()}><Icono nombre="enviar" tamano={16} /> Enviar</button>
              </form>
            ) : <p className="sub" style={{ marginTop: 12 }}>La solicitud está cerrada: ya no admite comentarios.</p>}
          </div>
        </div>

        <div className="lateral-d">
          <div className="tarjeta">
            <h2>Detalles</h2>
            <dl className="datos">
              <dt>Categoría</dt><dd>{s.categoria}</dd>
              <dt>Responsable</dt><dd>{s.responsable || 'Sin asignar'}</dd>
              <dt>Tiempo</dt><dd>{duracion(s.minutos_atencion)} <small style={{ color: 'var(--gris)', fontWeight: 500 }}>/ obj. {s.objetivo_horas} h</small></dd>
              <dt>Resuelta</dt><dd>{fechaHora(s.resuelta_en)}</dd>
            </dl>
            {s.vencida && <p className="vencida" style={{ marginTop: 12 }}><Icono nombre="alerta" tamano={16} /> Superó el tiempo objetivo</p>}
            {s.cumplio_objetivo === true && <p style={{ marginTop: 12, color: 'var(--verde)', fontWeight: 700 }}>✓ Resuelta dentro del objetivo</p>}
            {s.cumplio_objetivo === false && <p className="vencida" style={{ marginTop: 12 }}>Resuelta fuera del objetivo</p>}
          </div>

          <div className="tarjeta">
            <h2>Adjuntos ({d.adjuntos.length})</h2>
            <div className="adjuntos-lista">
              {d.adjuntos.map((a) => (
                <div className="adjunto" key={a.id}>
                  {esImagen(a.nombre_archivo)
                    ? <Miniatura ruta={`/solicitudes/${id}/adjuntos/${a.id}`} nombre={a.nombre_archivo} onAbrir={(url, nombre) => setVisor({ url, nombre })} />
                    : <span className="miniatura plana"><Icono nombre="archivo" tamano={24} /></span>}
                  <div className="adjunto-info">
                    <strong title={a.nombre_archivo}>{a.nombre_archivo}</strong>
                    <small>{tamanoLegible(a.tamano)} · {a.usuario}</small>
                  </div>
                  <button type="button" className="icono-btn" title="Descargar" onClick={() => api.descargar(`/solicitudes/${id}/adjuntos/${a.id}`, a.nombre_archivo).catch((e) => setError(e.message))}>
                    <Icono nombre="descargar" tamano={18} />
                  </button>
                </div>
              ))}
            </div>
            {!d.adjuntos.length && !nuevoArchivo && <p className="sub">Sin archivos.</p>}
            {d.puede_comentar && (
              <>
                <input ref={inputArchivo} type="file" hidden onChange={elegir} accept=".png,.jpg,.jpeg,.pdf,.txt,.doc,.docx,.xls,.xlsx" />
                {nuevoArchivo ? (
                  <div style={{ marginTop: 12 }}>
                    <VistaArchivo archivo={nuevoArchivo} onQuitar={() => setNuevoArchivo(null)}>
                      <button type="button" className="btn chico" disabled={ocupado} onClick={subir}><Icono nombre="subir" tamano={15} /> Subir archivo</button>
                    </VistaArchivo>
                  </div>
                ) : (
                  <button className="btn sec chico" style={{ marginTop: 12 }} disabled={ocupado} onClick={() => inputArchivo.current.click()}><Icono nombre="clip" tamano={15} /> Adjuntar archivo</button>
                )}
              </>
            )}
          </div>

          <div className="tarjeta">
            <h2>Historial</h2>
            <ul className="linea">
              {d.historial.map((h) => (
                <li key={h.id}>
                  <strong>{!h.estado_anterior ? `Creada (${h.estado_nuevo})` : h.estado_anterior === h.estado_nuevo ? 'Reasignada' : `${h.estado_anterior} → ${h.estado_nuevo}`}</strong>
                  <small>{h.usuario} · {fechaHora(h.fecha_hora)}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <Visor imagen={visor} onCerrar={() => setVisor(null)} />
    </>
  );
}