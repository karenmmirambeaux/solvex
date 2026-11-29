import { useEffect, useRef, useState } from 'react';
import { api, aQuery, fechaHora } from '../api';
import Icono from './Icono';
import Mensaje from './Mensaje';
import VistaArchivo, { esImagen } from './VistaArchivo';
import { BadgeEstado, PRIORIDADES } from './Badges';
import Contador from './Contador';
import { useAvisos } from './Avisos';

const MAX = 5 * 1024 * 1024;
const PERMITIDOS = /\.(png|jpe?g|pdf|txt|docx?|xlsx?)$/i;

export default function NuevaSolicitud({ ir }) {
  const avisos = useAvisos();
  const [categorias, setCategorias] = useState([]);
  const [f, setF] = useState({ titulo: '', descripcion: '', categoria_id: '', prioridad: 'Media' });
  const [archivo, setArchivo] = useState(null);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [parecidas, setParecidas] = useState([]);
  const entrada = useRef();

  useEffect(() => {
    const q = f.titulo.trim();
    const t = setTimeout(() => {
      if (q.length < 5) return setParecidas([]);
      api.get(`/solicitudes/sugerencias?${aQuery({ q })}`).then(setParecidas).catch(() => setParecidas([]));
    }, 400);
    return () => clearTimeout(t);
  }, [f.titulo]);

  useEffect(() => { api.get('/categorias').then((c) => { setCategorias(c); setF((x) => ({ ...x, categoria_id: c[0]?.id || '' })); }); }, []);
  const poner = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const elegir = (e) => {
    const a = e.target.files[0];
    e.target.value = '';
    if (!a) return;
    if (!PERMITIDOS.test(a.name)) return setError('Tipo de archivo no permitido');
    if (a.size > MAX) return setError('El archivo supera 5 MB');
    setError('');
    setArchivo(a);
  };

  const enviar = async (e) => {
    e.preventDefault(); setError(''); setEnviando(true);
    try {
      const { id } = await api.post('/solicitudes', f);
      if (archivo) {
        const fd = new FormData(); fd.append('archivo', archivo);
        await api.post(`/solicitudes/${id}/adjuntos`, fd).catch((err) => avisos.error('La solicitud se creó, pero el archivo no se pudo adjuntar: ' + err.message));
      }
      avisos.exito(`Solicitud #${id} creada`);
      ir('detalle', id);
    } catch (err) { setError(err.message); setEnviando(false); }
  };

  return (
    <>
      <div className="cabecera"><div><h1>Nueva solicitud</h1><p className="sub">Describe tu necesidad; te avisaremos el avance en el seguimiento.</p></div></div>
      <form className="tarjeta" onSubmit={enviar} style={{ maxWidth: 680, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <label><span className="campo-cabeza">Título<Contador valor={f.titulo} max={150} /></span><input value={f.titulo} onChange={poner('titulo')} maxLength={150} placeholder="Ej.: La impresora del piso 2 no imprime" required /></label>
        {parecidas.length > 0 && (
          <div className="parecidas">
            <strong>¿Ya existe algo parecido?</strong>
            <ul>
              {parecidas.map((p) => (
                <li key={p.id}>
                  <button type="button" className="enlace" onClick={() => ir('detalle', p.id)}>#{p.id} · {p.titulo}</button>
                  <BadgeEstado estado={p.estado} />
                  <small>{fechaHora(p.creado_en)}</small>
                </li>
              ))}
            </ul>
          </div>
        )}
        <label><span className="campo-cabeza">Descripción<Contador valor={f.descripcion} max={2000} /></span><textarea value={f.descripcion} onChange={poner('descripcion')} maxLength={2000} placeholder="Cuéntanos qué pasa y desde cuándo" required /></label>
        <div className="formulario-fila">
          <label>Categoría<select value={f.categoria_id} onChange={poner('categoria_id')}>{categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
          <label>Prioridad<select value={f.prioridad} onChange={poner('prioridad')}>{PRIORIDADES.map((p) => <option key={p}>{p}</option>)}</select></label>
        </div>

        <div className="campo-archivo">
          <span className="etiqueta-campo">Adjunto (opcional · máx. 5 MB)</span>
          <input ref={entrada} type="file" hidden accept=".png,.jpg,.jpeg,.pdf,.txt,.doc,.docx,.xls,.xlsx" onChange={elegir} />
          {archivo ? (
            <VistaArchivo archivo={archivo} onQuitar={() => setArchivo(null)}>
              <span className="vista-tipo">{esImagen(archivo.name) ? 'Vista previa de la imagen' : 'Archivo seleccionado'}</span>
            </VistaArchivo>
          ) : (
            <button type="button" className="zona-subida" onClick={() => entrada.current.click()}>
              <Icono nombre="Upload" tamano={26} />
              <strong>Seleccionar archivo</strong>
              <small>Imágenes, PDF, Word o Excel</small>
            </button>
          )}
        </div>

        {error && <Mensaje tipo="error">{error}</Mensaje>}
        <div className="acciones">
          <button className="btn" disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar solicitud'}</button>
          <button type="button" className="btn sec" onClick={() => ir('solicitudes')}>Cancelar</button>
        </div>
      </form>
    </>
  );
}