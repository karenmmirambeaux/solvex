import { useEffect, useState } from 'react';
import { api } from '../api';
import Icono from './Icono';
import Mensaje from './Mensaje';
import { BadgePrioridad } from './Badges';
import { EsqFormulario } from './Esqueleto';
import { useAvisos } from './Avisos';

const ORDEN = ['Urgente', 'Alta', 'Media', 'Baja'];

export default function Tiempos() {
  const avisos = useAvisos();
  const [valores, setValores] = useState(null);
  const [guardados, setGuardados] = useState(null);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    api.get('/tiempos').then((l) => {
      const m = Object.fromEntries(l.map((t) => [t.prioridad, String(t.horas)]));
      setValores(m); setGuardados(m);
    }).catch((e) => setError(e.message));
  }, []);

  const problema = (() => {
    if (!valores) return '';
    for (const p of ORDEN) {
      const n = Number(valores[p]);
      if (!Number.isInteger(n) || n < 1 || n > 720) return `Las horas de ${p} deben ser un número entero entre 1 y 720.`;
    }
    const [u, a, m, b] = ORDEN.map((p) => Number(valores[p]));
    if (!(u <= a && a <= m && m <= b)) return 'Los tiempos deben cumplir Urgente ≤ Alta ≤ Media ≤ Baja.';
    return '';
  })();
  const cambiado = valores && guardados && ORDEN.some((p) => valores[p] !== guardados[p]);

  const guardar = async (e) => {
    e.preventDefault();
    if (problema) return;
    setOcupado(true);
    try {
      const r = await api.put('/tiempos', Object.fromEntries(ORDEN.map((p) => [p, Number(valores[p])])));
      const m = Object.fromEntries(r.tiempos.map((t) => [t.prioridad, String(t.horas)]));
      setValores(m); setGuardados(m);
      avisos.exito(r.mensaje);
    } catch (err) { avisos.error(err.message); }
    finally { setOcupado(false); }
  };

  return (
    <>
      <div className="cabecera"><div><h1>Tiempos objetivo</h1><p className="sub">Horas máximas de resolución por prioridad. Definen cuándo una solicitud está vencida y el cumplimiento.</p></div></div>
      {error && <Mensaje tipo="error">{error}</Mensaje>}
      {!valores && !error && <div style={{ maxWidth: 560 }}><EsqFormulario /></div>}
      {valores && (
        <form className="tarjeta tiempos" onSubmit={guardar} noValidate>
          <div className="nota-aviso" role="note"><Icono nombre="AlertTriangle" tamano={18} /> El cambio aplica a todas las solicitudes, también a las ya resueltas, porque el cumplimiento se calcula con el valor vigente.</div>
          {ORDEN.map((p) => (
            <label key={p} className="tiempo-fila">
              <BadgePrioridad prioridad={p} />
              <span className="tiempo-campo">
                <input type="number" inputMode="numeric" min={1} max={720} step={1} value={valores[p]} aria-label={`Horas para prioridad ${p}`}
                  onChange={(e) => setValores({ ...valores, [p]: e.target.value })} />
                <span>horas</span>
              </span>
            </label>
          ))}
          {problema && <Mensaje tipo="error">{problema}</Mensaje>}
          <div className="acciones">
            <button className="btn" disabled={ocupado || !!problema || !cambiado}>{ocupado ? 'Guardando…' : 'Guardar'}</button>
            {cambiado && <button type="button" className="btn sec" onClick={() => setValores(guardados)}>Deshacer cambios</button>}
          </div>
        </form>
      )}
    </>
  );
}
