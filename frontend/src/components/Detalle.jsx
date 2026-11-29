import { useCallback, useEffect, useRef, useState } from 'react';
import { api, fechaHora, duracion } from '../api';
import Icono from './Icono';
import Mensaje from './Mensaje';
import { BadgeEstado, BadgePrioridad, BadgeRol, PRIORIDADES } from './Badges';
import VistaArchivo, { esImagen, tamanoLegible } from './VistaArchivo';
import Miniatura, { Visor } from './Miniatura';
import Avatar from './Avatar';
import Contador from './Contador';
import Progreso from './Progreso';
import { CampoMencion, TextoConMenciones } from './Mencion';
import { EsqDetalle } from './Esqueleto';
import { useAvisos } from './Avisos';
import { useConfirmar } from './Modal';
import logo from '../assets/logo-horizontal.png';

const MAX = 5 * 1024 * 1024;
const PERMITIDOS = /\.(png|jpe?g|pdf|txt|docx?|xlsx?)$/i;

const etiquetaAccion = (actual, nuevo) => ({
  'Asignada>En proceso': 'Iniciar atención',
  'En proceso>Resuelta': 'Marcar como resuelta',
  'Resuelta>Cerrada': 'Confirmar y cerrar',
  'Resuelta>En proceso': 'Reabrir',
  'Cerrada>En proceso': 'Reabrir',
  'Pendiente>Cancelada': 'Cancelar solicitud',
  'Asignada>Cancelada': 'Cancelar solicitud',
}[`${actual}>${nuevo}`] || nuevo);

const iconoAccion = (actual, nuevo) => {
  if (nuevo === 'En proceso') return ['Resuelta', 'Cerrada'].includes(actual) ? 'RotateCcw' : 'Play';
  return { Resuelta: 'CheckCircle2', Cerrada: 'Lock', Cancelada: 'XCircle' }[nuevo] || 'CheckCircle2';
};

export default function Detalle({ id, usuario, ir }) {
  const avisos = useAvisos();
  const confirmar = useConfirmar();
  const [d, setD] = useState(null);
  const [errorCarga, setErrorCarga] = useState('');
  const [tecnicos, setTecnicos] = useState([]);
  const [tecnicoId, setTecnicoId] = useState('');
  const [texto, setTexto] = useState('');
  const [interno, setInterno] = useState(false);
  const [etiquetas, setEtiquetas] = useState('');
  const [estrellas, setEstrellas] = useState(0);
  const [opinion, setOpinion] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [nuevoArchivo, setNuevoArchivo] = useState(null);
  const [visor, setVisor] = useState(null);
  const [impresas, setImpresas] = useState({});
  const [preparando, setPreparando] = useState(false);
  const [mencionables, setMencionables] = useState({ publico: [], interno: [] });
  const urlsImpresion = useRef({});
  const [editando, setEditando] = useState(false);
  const [categorias, setCategorias] = useState([]);
  const [form, setForm] = useState({ titulo: '', descripcion: '', categoria_id: '', prioridad: 'Media' });
  const inputArchivo = useRef();

  const cargar = useCallback(() => {
    api.get(`/solicitudes/${id}`).then((x) => { setD(x); setEtiquetas(x.solicitud.etiquetas?.split(',').join(', ') || ''); setErrorCarga(''); }).catch((e) => setErrorCarga(e.message));
  }, [id]);
  useEffect(cargar, [cargar]);

  useEffect(() => () => { Object.values(urlsImpresion.current).forEach((u) => URL.revokeObjectURL(u)); }, []);

  useEffect(() => {
    if (d?.puede_asignar) api.get('/usuarios/tecnicos').then((t) => { setTecnicos(t); setTecnicoId(d.solicitud.responsable_id || t[0]?.id || ''); });
  }, [d?.puede_asignar, d?.solicitud.responsable_id]);

  const puedeComentar = d?.puede_comentar;
  const notaInterna = d?.puede_nota_interna;
  const responsableId = d?.solicitud.responsable_id;
  useEffect(() => {
    if (!puedeComentar) return;
    api.get(`/solicitudes/${id}/mencionables?interno=0`).then((l) => setMencionables((m) => ({ ...m, publico: l }))).catch(() => {});
    if (notaInterna) api.get(`/solicitudes/${id}/mencionables?interno=1`).then((l) => setMencionables((m) => ({ ...m, interno: l }))).catch(() => {});
  }, [id, puedeComentar, notaInterna, responsableId]);

  const liberarImpresion = () => {
    Object.values(urlsImpresion.current).forEach((u) => URL.revokeObjectURL(u));
    urlsImpresion.current = {};
    setImpresas({});
  };

  const imprimir = async () => {
    const imagenes = d.adjuntos.filter((a) => esImagen(a.nombre_archivo));
    if (imagenes.length) {
      setPreparando(true);
      const preparar = (async () => {
        await Promise.all(imagenes.map((a) => api.blob(`/solicitudes/${id}/adjuntos/${a.id}`)
          .then((u) => { urlsImpresion.current[a.id] = u; }).catch(() => {})));
        setImpresas({ ...urlsImpresion.current });
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await Promise.all([...document.querySelectorAll('.adjunto-impresion img')].map((img) => (
          img.complete ? null : new Promise((r) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); })
        )));
      })();
      await Promise.race([preparar, new Promise((r) => setTimeout(r, 5000))]);
      setPreparando(false);
      window.addEventListener('afterprint', liberarImpresion, { once: true });
    }
    window.print();
  };

  const ejecutar = async (fn, ok) => {
    setOcupado(true);
    try { const r = await fn(); if (ok) avisos.exito(typeof ok === 'function' ? ok(r) : ok); cargar(); }
    catch (e) { avisos.error(e.message); }
    finally { setOcupado(false); }
  };

  if (errorCarga && !d) return <><button className="btn sec" onClick={() => ir('solicitudes')}><Icono nombre="ArrowLeft" tamano={18} /> Volver</button><Mensaje tipo="error" style={{ marginTop: 16 }}>{errorCarga}</Mensaje></>;
  if (!d) return <EsqDetalle />;
  const s = d.solicitud;
  const publicos = d.comentarios.filter((c) => !c.interno);
  const nombres = [
    ...mencionables.publico.map((u) => u.nombre), ...mencionables.interno.map((u) => u.nombre),
    ...d.comentarios.map((c) => c.usuario), usuario?.nombre, s.solicitante, s.responsable,
  ];

  const comentar = (e) => {
    e.preventDefault();
    if (!texto.trim()) return;
    ejecutar(async () => { await api.post(`/solicitudes/${id}/comentarios`, { texto, interno: notaInterna && interno }); setTexto(''); setInterno(false); }, interno ? 'Nota interna agregada' : 'Comentario agregado');
  };
  const guardarEtiquetas = (e) => {
    e.preventDefault();
    ejecutar(() => api.patch(`/solicitudes/${id}/etiquetas`, { etiquetas }), 'Etiquetas actualizadas');
  };
  const calificar = (e) => {
    e.preventDefault();
    ejecutar(() => api.post(`/solicitudes/${id}/calificacion`, { calificacion: estrellas, comentario: opinion }), 'Gracias por tu calificación');
  };
  const cambiarEstado = async (nuevo) => {
    if (nuevo === 'Cancelada' && !(await confirmar({
      titulo: 'Cancelar solicitud', peligro: true, confirmar: 'Sí, cancelar', cancelar: 'No, volver',
      mensaje: `La solicitud #${s.id} quedará cancelada y ya no admitirá comentarios ni adjuntos.`,
    }))) return;
    if (nuevo === 'En proceso' && ['Resuelta', 'Cerrada'].includes(s.estado) && !(await confirmar({
      titulo: 'Reabrir solicitud', confirmar: 'Reabrir',
      mensaje: `La solicitud #${s.id} volverá a "En proceso" y el tiempo de atención seguirá contando.`,
    }))) return;
    ejecutar(() => api.patch(`/solicitudes/${id}/estado`, { estado: nuevo }), `Estado: ${nuevo}`);
  };
  const asignar = async () => {
    const elegido = tecnicos.find((t) => String(t.id) === String(tecnicoId));
    if (s.responsable && !(await confirmar({
      titulo: 'Reasignar técnico', confirmar: 'Reasignar',
      mensaje: `La solicitud pasará de ${s.responsable} a ${elegido?.nombre || 'otro técnico'}. Ambos recibirán un aviso.`,
    }))) return;
    ejecutar(() => api.patch(`/solicitudes/${id}/asignar`, { tecnico_id: tecnicoId }), s.responsable ? 'Técnico reasignado' : 'Técnico asignado');
  };
  const abrirEdicion = () => {
    setForm({ titulo: s.titulo, descripcion: s.descripcion, categoria_id: s.categoria_id, prioridad: s.prioridad });
    if (!categorias.length) api.get('/categorias').then(setCategorias).catch((e) => avisos.error(e.message));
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
    if (!PERMITIDOS.test(a.name)) return avisos.error('Tipo de archivo no permitido');
    if (a.size > MAX) return avisos.error('El archivo supera 5 MB');
    setNuevoArchivo(a);
  };
  const subir = () => {
    const fd = new FormData(); fd.append('archivo', nuevoArchivo);
    ejecutar(async () => { await api.post(`/solicitudes/${id}/adjuntos`, fd); setNuevoArchivo(null); }, 'Archivo adjuntado');
  };

  return (
    <>
      <button className="btn sec chico" onClick={() => ir('solicitudes')} style={{ marginBottom: 16 }}><Icono nombre="ArrowLeft" tamano={18} /> Volver</button>
      <div className="solo-impresion impresion-cabecera">
        <img src={logo} alt="SolveX" />
        <h1>Solicitud #{s.id} · {s.titulo}</h1>
        <dl>
          <dt>Estado</dt><dd>{s.estado}</dd>
          <dt>Prioridad</dt><dd>{s.prioridad}</dd>
          <dt>Categoría</dt><dd>{s.categoria}</dd>
          <dt>Solicitante</dt><dd>{s.solicitante}</dd>
          <dt>Responsable</dt><dd>{s.responsable || 'Sin asignar'}</dd>
          <dt>Creada</dt><dd>{fechaHora(s.creado_en)}</dd>
          <dt>Resuelta</dt><dd>{fechaHora(s.resuelta_en)}</dd>
          <dt>Tiempo de atención</dt><dd>{duracion(s.minutos_atencion)} (objetivo {s.objetivo_horas} h{s.vencida ? ', vencida' : s.cumplio_objetivo === true ? ', dentro del objetivo' : s.cumplio_objetivo === false ? ', fuera del objetivo' : ''})</dd>
          <dt>Etiquetas</dt><dd>{s.etiquetas ? s.etiquetas.split(',').join(', ') : '—'}</dd>
        </dl>
      </div>
      <div className="cabecera">
        <div><h1>#{s.id} · {s.titulo}</h1><p className="sub">Creada el {fechaHora(s.creado_en)} por {s.solicitante}</p></div>
        <div className="acciones">
          <button className="btn sec chico" onClick={imprimir} disabled={preparando}><Icono nombre="Printer" tamano={18} /> {preparando ? 'Preparando…' : 'Imprimir / PDF'}</button>
          {d.puede_editar && !editando && <button className="btn sec chico" onClick={abrirEdicion}><Icono nombre="Pencil" tamano={18} /> Editar</button>}
          <BadgePrioridad prioridad={s.prioridad} /><BadgeEstado estado={s.estado} />
        </div>
      </div>

      <Progreso estado={s.estado} />

      <div className="detalle">
        <div className="principal">
          {editando && <div className="tarjeta solo-impresion"><h2>Descripción</h2><p style={{ whiteSpace: 'pre-wrap' }}>{s.descripcion}</p></div>}
          {editando ? (
            <form className="tarjeta" onSubmit={guardar} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2 style={{ margin: 0 }}>Editar solicitud</h2>
              <label><span className="campo-cabeza">Título<Contador valor={form.titulo} max={150} /></span><input value={form.titulo} onChange={ponerForm('titulo')} maxLength={150} required /></label>
              <label><span className="campo-cabeza">Descripción<Contador valor={form.descripcion} max={2000} /></span><textarea value={form.descripcion} onChange={ponerForm('descripcion')} maxLength={2000} required /></label>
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
            <div className="tarjeta no-imprimir">
              <h2>Acciones</h2>
              {d.puede_asignar && (
                <div className="fila-asignar" style={{ marginBottom: d.acciones.length ? 14 : 0 }}>
                  <label style={{ flex: 1 }}>{s.responsable ? 'Reasignar a' : 'Asignar a un técnico'}
                    <select value={tecnicoId} onChange={(e) => setTecnicoId(e.target.value)}>
                      {tecnicos.map((t) => <option key={t.id} value={t.id}>{t.nombre} · {t.carga} activa{t.carga === 1 ? '' : 's'}</option>)}
                    </select>
                  </label>
                  <button className="btn" disabled={ocupado || !tecnicoId || Number(tecnicoId) === s.responsable_id} onClick={asignar}><Icono nombre={s.responsable ? 'RefreshCw' : 'UserPlus'} tamano={18} /> {s.responsable ? 'Reasignar' : 'Asignar'}</button>
                  {s.estado === 'Pendiente' && (
                    <button className="btn sec" disabled={ocupado} onClick={() => ejecutar(() => api.patch(`/solicitudes/${id}/asignar-auto`), (r) => r.mensaje)}>Asignar automáticamente</button>
                  )}
                </div>
              )}
              <div className="acciones">
                {d.acciones.map((nuevo) => (
                  <button key={nuevo} className={`btn ${(nuevo === 'En proceso' && ['Resuelta', 'Cerrada'].includes(s.estado)) || nuevo === 'Cancelada' ? 'sec' : ''}`} disabled={ocupado}
                    onClick={() => cambiarEstado(nuevo)}>
                    <Icono nombre={iconoAccion(s.estado, nuevo)} tamano={18} /> {etiquetaAccion(s.estado, nuevo)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="tarjeta">
            <h2><Icono nombre="MessageSquare" tamano={18} className="ico-titulo" />Comentarios <span className="no-imprimir">({d.comentarios.length})</span><span className="solo-impresion-linea">públicos ({publicos.length})</span></h2>
            {d.comentarios.map((c) => (
              <div className={`comentario ${c.interno ? 'interno' : ''}`} key={c.id}>
                <Avatar nombre={c.usuario} tamano={32} />
                <div className="comentario-cuerpo">
                  <header><strong>{c.usuario}</strong><BadgeRol rol={c.rol} />{c.interno && <span className="badge interna con-ico"><Icono nombre="EyeOff" tamano={12} />Nota interna</span>} {fechaHora(c.creado_en)}</header>
                  <p><TextoConMenciones texto={c.texto} nombres={nombres} /></p>
                </div>
              </div>
            ))}
            {!d.comentarios.length && <p className="sub">Aún no hay comentarios.</p>}
            {d.comentarios.length > 0 && !publicos.length && <p className="sub solo-impresion">Sin comentarios públicos.</p>}
            {d.puede_comentar ? (
              <form className="nuevo-comentario" onSubmit={comentar}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
                  <CampoMencion valor={texto} onCambio={setTexto} opciones={interno ? mencionables.interno : mencionables.publico}
                    placeholder={interno ? 'Escribe una nota interna (no la verá el solicitante)… Usa @ para mencionar' : 'Escribe un comentario… Usa @ para mencionar'}
                    aria-label={interno ? 'Nota interna' : 'Comentario'} maxLength={1000} />
                  <div className="comentario-pie">
                    {d.puede_nota_interna ? <label className="check-linea"><input type="checkbox" checked={interno} onChange={(e) => setInterno(e.target.checked)} /> <Icono nombre="EyeOff" tamano={16} /> Nota interna</label> : <span />}
                    <Contador valor={texto} max={1000} />
                  </div>
                </div>
                <button className="btn" disabled={ocupado || !texto.trim()}><Icono nombre="Send" tamano={18} /> Enviar</button>
              </form>
            ) : <p className="sub no-imprimir con-ico" style={{ marginTop: 12 }}><Icono nombre="Info" tamano={16} />La solicitud está {s.estado.toLowerCase()}: ya no admite comentarios.</p>}
          </div>

          {(s.calificacion != null || d.puede_calificar) && (
            <div className={`tarjeta ${s.calificacion == null ? 'no-imprimir' : ''}`}>
              <h2><Icono nombre="Star" tamano={18} className="ico-titulo" />Calificación del servicio</h2>
              {s.calificacion != null ? (
                <>
                  <div className="estrellas" title={`${s.calificacion} de 5`}>{[1, 2, 3, 4, 5].map((n) => <span key={n} className={n <= s.calificacion ? 'on' : ''}><Icono nombre="Star" tamano={20} fill={n <= s.calificacion ? 'currentColor' : 'none'} /></span>)}<span className="solo-impresion-linea calificacion-texto">{s.calificacion} de 5</span></div>
                  {s.calificacion_comentario && <p style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>{s.calificacion_comentario}</p>}
                </>
              ) : (
                <form onSubmit={calificar} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <p className="sub">¿Cómo fue la atención recibida? Solo puedes calificar una vez.</p>
                  <div className="estrellas">
                    {[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} className={n <= estrellas ? 'on' : ''} onClick={() => setEstrellas(n)} aria-label={`${n} estrellas`}><Icono nombre="Star" tamano={26} fill={n <= estrellas ? 'currentColor' : 'none'} /></button>)}
                  </div>
                  <textarea placeholder="Comentario opcional" aria-label="Comentario de la calificación" value={opinion} onChange={(e) => setOpinion(e.target.value)} maxLength={300} />
                  <div className="comentario-pie"><button className="btn" disabled={ocupado || !estrellas}>Enviar calificación</button><Contador valor={opinion} max={300} /></div>
                </form>
              )}
            </div>
          )}
        </div>

        <div className="lateral-d">
          <div className="tarjeta no-imprimir">
            <h2>Detalles</h2>
            <dl className="datos">
              <dt>Categoría</dt><dd>{s.categoria}</dd>
              <dt>Responsable</dt><dd>{s.responsable ? <span className="con-avatar"><Avatar nombre={s.responsable} tamano={22} />{s.responsable}</span> : 'Sin asignar'}</dd>
              <dt>Tiempo</dt><dd>{duracion(s.minutos_atencion)} <small style={{ color: 'var(--gris)', fontWeight: 500 }}>/ obj. {s.objetivo_horas} h</small></dd>
              <dt>Resuelta</dt><dd>{fechaHora(s.resuelta_en)}</dd>
              <dt>Etiquetas</dt><dd>{s.etiquetas ? <span className="chips">{s.etiquetas.split(',').map((e) => <span className="chip" key={e}>{e}</span>)}</span> : '—'}</dd>
            </dl>
            {d.puede_etiquetar && (
              <form onSubmit={guardarEtiquetas} style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label><span className="con-ico"><Icono nombre="Tag" tamano={16} />Editar etiquetas</span><input value={etiquetas} onChange={(e) => setEtiquetas(e.target.value)} maxLength={200} placeholder="red, impresora, wifi" /></label>
                <small className="sub" style={{ marginTop: 0 }}>Máximo 5, separadas por coma, de 2 a 20 caracteres.</small>
                <div><button className="btn sec chico" disabled={ocupado}><Icono nombre="Tag" tamano={18} /> Guardar etiquetas</button></div>
              </form>
            )}
            {s.vencida && <p className="vencida" style={{ marginTop: 12 }}><Icono nombre="AlertTriangle" tamano={16} /> Superó el tiempo objetivo</p>}
            {s.cumplio_objetivo === true && <p className="con-ico" style={{ marginTop: 12, color: 'var(--verde)', fontWeight: 700 }}><Icono nombre="CheckCircle2" tamano={16} />Resuelta dentro del objetivo</p>}
            {s.cumplio_objetivo === false && <p className="vencida" style={{ marginTop: 12 }}><Icono nombre="AlertTriangle" tamano={16} /> Resuelta fuera del objetivo</p>}
          </div>

          <div className="tarjeta tarjeta-adjuntos">
            <h2><Icono nombre="Paperclip" tamano={18} className="ico-titulo" />Adjuntos ({d.adjuntos.length})</h2>
            <div className="adjuntos-lista">
              {d.adjuntos.map((a) => (
                <div className={`adjunto ${esImagen(a.nombre_archivo) ? 'no-imprimir' : ''}`} key={a.id}>
                  {esImagen(a.nombre_archivo)
                    ? <Miniatura ruta={`/solicitudes/${id}/adjuntos/${a.id}`} nombre={a.nombre_archivo} onAbrir={(url, nombre) => setVisor({ url, nombre })} />
                    : <span className="miniatura plana"><Icono nombre="FileText" tamano={24} /></span>}
                  <div className="adjunto-info">
                    <strong title={a.nombre_archivo}>{a.nombre_archivo}</strong>
                    <small>{tamanoLegible(a.tamano)}<span className="no-imprimir"> · {a.usuario}</span></small>
                  </div>
                  <button type="button" className="icono-btn" title="Descargar" aria-label={`Descargar ${a.nombre_archivo}`} onClick={() => api.descargar(`/solicitudes/${id}/adjuntos/${a.id}`, a.nombre_archivo).catch((e) => avisos.error(e.message))}>
                    <Icono nombre="Download" tamano={18} />
                  </button>
                </div>
              ))}
            </div>
            {d.adjuntos.filter((a) => esImagen(a.nombre_archivo)).map((a) => (
              <figure className="solo-impresion adjunto-impresion" key={a.id}>
                {impresas[a.id] && <img src={impresas[a.id]} alt={a.nombre_archivo} />}
                <figcaption><strong>{a.nombre_archivo}</strong> · {tamanoLegible(a.tamano)}</figcaption>
              </figure>
            ))}
            {!d.adjuntos.length && !nuevoArchivo && <p className="sub">Sin archivos.</p>}
            {d.puede_comentar && (
              <>
                <input ref={inputArchivo} type="file" hidden onChange={elegir} accept=".png,.jpg,.jpeg,.pdf,.txt,.doc,.docx,.xls,.xlsx" />
                {nuevoArchivo ? (
                  <div style={{ marginTop: 12 }}>
                    <VistaArchivo archivo={nuevoArchivo} onQuitar={() => setNuevoArchivo(null)}>
                      <button type="button" className="btn chico" disabled={ocupado} onClick={subir}><Icono nombre="Upload" tamano={18} /> Subir archivo</button>
                    </VistaArchivo>
                  </div>
                ) : (
                  <button className="btn sec chico" style={{ marginTop: 12 }} disabled={ocupado} onClick={() => inputArchivo.current.click()}><Icono nombre="Paperclip" tamano={18} /> Adjuntar archivo</button>
                )}
              </>
            )}
          </div>

          <div className="tarjeta">
            <h2><Icono nombre="History" tamano={18} className="ico-titulo" />Historial</h2>
            <ul className="linea">
              {d.historial.map((h) => (
                <li key={h.id}>
                  <strong>{!h.estado_anterior ? `Creada (${h.estado_nuevo})` : h.estado_anterior === h.estado_nuevo ? 'Reasignada' : `${h.estado_anterior} → ${h.estado_nuevo}`}</strong>
                  <small className="con-avatar"><Avatar nombre={h.usuario} tamano={18} />{h.usuario} · {fechaHora(h.fecha_hora)}</small>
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
