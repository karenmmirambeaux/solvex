import { useEffect, useState } from 'react';
import { api, aQuery } from '../api';
import { BadgePrioridad } from './Badges';
import { COLOR_ESTADO } from './Barras';
import Avatar from './Avatar';
import Mensaje from './Mensaje';
import { EsqTablero } from './Esqueleto';
import { useAvisos } from './Avisos';
import { Modal, useConfirmar } from './Modal';

const COLUMNAS = ['Pendiente', 'Asignada', 'En proceso', 'Resuelta', 'Cerrada'];

export default function Tablero({ filtros, gestion, tecnicos, ir }) {
  const avisos = useAvisos();
  const confirmar = useConfirmar();
  const [res, setRes] = useState(null);
  const [errorCarga, setErrorCarga] = useState('');
  const [version, setVersion] = useState(0);
  const [arrastrada, setArrastrada] = useState(null);
  const [sobre, setSobre] = useState(null);
  const [recien, setRecien] = useState(null);
  const [porAsignar, setPorAsignar] = useState(null);
  const [tecnicoId, setTecnicoId] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      api.get(`/solicitudes?${aQuery({ ...filtros, tablero: 1, limite: 500 })}`)
        .then((d) => { setRes(d); setErrorCarga(''); }).catch((e) => setErrorCarga(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [filtros, version]);

  useEffect(() => {
    if (!recien) return;
    const t = setTimeout(() => setRecien(null), 400);
    return () => clearTimeout(t);
  }, [recien]);

  const recargar = () => setVersion((v) => v + 1);

  const mover = async (s, nuevo) => {
    if (s.estado === nuevo) return;
    if (s.estado === 'Pendiente' && nuevo === 'Asignada' && gestion) {
      setTecnicoId(tecnicos[0]?.id || '');
      setPorAsignar(s);
      return;
    }
    if (nuevo === 'En proceso' && ['Resuelta', 'Cerrada'].includes(s.estado) && !(await confirmar({
      titulo: 'Reabrir solicitud', confirmar: 'Reabrir',
      mensaje: `La solicitud #${s.id} volverá a "En proceso" y el tiempo de atención seguirá contando.`,
    }))) return;
    const previo = res;
    setRes({ ...res, datos: res.datos.map((x) => (x.id === s.id ? { ...x, estado: nuevo } : x)) });
    setRecien(s.id);
    try {
      await api.patch(`/solicitudes/${s.id}/estado`, { estado: nuevo });
      avisos.exito(`#${s.id} pasó a ${nuevo}`);
      recargar();
    } catch (e) { setRes(previo); avisos.error(`#${s.id}: ${e.message}`); }
  };

  const asignar = async (ruta, cuerpo) => {
    setOcupado(true);
    try {
      const r = await api.patch(`/solicitudes/${porAsignar.id}/${ruta}`, cuerpo);
      avisos.exito(`#${porAsignar.id}: ${r.mensaje}`);
      setRecien(porAsignar.id);
      setPorAsignar(null);
      recargar();
    } catch (e) { avisos.error(e.message); }
    finally { setOcupado(false); }
  };

  const soltar = (e, columna) => {
    e.preventDefault();
    setSobre(null);
    const id = Number(e.dataTransfer.getData('text/plain'));
    const s = res?.datos.find((x) => x.id === id);
    if (s) mover(s, columna);
  };

  if (!res) return errorCarga ? <Mensaje tipo="error">{errorCarga}</Mensaje> : <EsqTablero />;

  return (
    <>
      {res.total > res.datos.length && <p className="sub" style={{ marginBottom: 10 }}>Se muestran {res.datos.length} de {res.total}. Usa los filtros para acotar.</p>}
      <div className="tablero">
        {COLUMNAS.map((col) => {
          const tarjetas = res.datos.filter((s) => s.estado === col);
          return (
            <section key={col} className={`columna ${sobre === col ? 'sobre' : ''}`} aria-label={`${col}: ${tarjetas.length}`}
              onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (sobre !== col) setSobre(col); }}
              onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setSobre(null); }}
              onDrop={(e) => soltar(e, col)}>
              <header><span className="punto" style={{ background: COLOR_ESTADO[col] }} />{col}<b>{tarjetas.length}</b></header>
              <div className="columna-cuerpo">
                {tarjetas.map((s) => (
                  <div key={s.id} role="button" tabIndex={0} draggable
                    className={`tarjeta-k p-${s.prioridad.toLowerCase()} ${arrastrada === s.id ? 'arrastrada' : ''} ${recien === s.id ? 'recien' : ''}`}
                    onDragStart={(e) => { e.dataTransfer.setData('text/plain', String(s.id)); e.dataTransfer.effectAllowed = 'move'; setArrastrada(s.id); }}
                    onDragEnd={() => { setArrastrada(null); setSobre(null); }}
                    onClick={() => ir('detalle', s.id)}
                    onKeyDown={(e) => { if (e.key === 'Enter') ir('detalle', s.id); }}>
                    <div className="tarjeta-k-cabeza"><small>#{s.id}</small><BadgePrioridad prioridad={s.prioridad} /></div>
                    <strong>{s.titulo}</strong>
                    <small className="con-avatar">{s.responsable ? <><Avatar nombre={s.responsable} tamano={20} />{s.responsable}</> : 'Sin asignar'}</small>
                    {s.etiquetas && <span className="chips">{s.etiquetas.split(',').map((e) => <span className="chip" key={e}>{e}</span>)}</span>}
                  </div>
                ))}
                {!tarjetas.length && <p className="columna-vacia">Sin solicitudes</p>}
              </div>
            </section>
          );
        })}
      </div>

      {porAsignar && (
        <Modal titulo={`Asignar #${porAsignar.id}`} onCerrar={() => { if (!ocupado) setPorAsignar(null); }}>
          <p className="sub" style={{ marginBottom: 14 }}>{porAsignar.titulo}</p>
          <label>Técnico
            <select value={tecnicoId} onChange={(e) => setTecnicoId(e.target.value)} data-autofoco="">
              {tecnicos.map((t) => <option key={t.id} value={t.id}>{t.nombre} · {t.carga} activa{t.carga === 1 ? '' : 's'}</option>)}
            </select>
          </label>
          {!tecnicos.length && <p className="sub" style={{ marginTop: 8 }}>No hay técnicos activos.</p>}
          <div className="acciones modal-acciones">
            <button className="btn sec" disabled={ocupado} onClick={() => setPorAsignar(null)}>Cancelar</button>
            <button className="btn sec" disabled={ocupado} onClick={() => asignar('asignar-auto')}>Asignar automáticamente</button>
            <button className="btn" disabled={ocupado || !tecnicoId} onClick={() => asignar('asignar', { tecnico_id: tecnicoId })}>Asignar</button>
          </div>
        </Modal>
      )}
    </>
  );
}
