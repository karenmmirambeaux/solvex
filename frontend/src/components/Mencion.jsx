import { useId, useMemo, useRef, useState } from 'react';
import Avatar from './Avatar';

const normalizar = (t) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const escapar = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function TextoConMenciones({ texto, nombres }) {
  const patron = useMemo(() => {
    const unicos = [...new Set(nombres.filter(Boolean))].sort((a, b) => b.length - a.length);
    return unicos.length ? new RegExp(`(@(?:${unicos.map(escapar).join('|')})(?![\\p{L}\\p{N}]))`, 'giu') : null;
  }, [nombres]);
  if (!patron) return texto;
  return texto.split(patron).map((parte, i) => (i % 2 ? <mark className="mencion" key={i}>{parte}</mark> : parte));
}

export function CampoMencion({ valor, onCambio, opciones, ...resto }) {
  const area = useRef();
  const idLista = useId();
  const [consulta, setConsulta] = useState(null);
  const [activo, setActivo] = useState(0);

  const detectar = (texto, cursor) => {
    const m = texto.slice(0, cursor).match(/(^|[\s(])@([^@\n]{0,40})$/u);
    if (!m) return setConsulta(null);
    setConsulta({ inicio: cursor - m[2].length - 1, fin: cursor, texto: m[2] });
    setActivo(0);
  };

  const filtradas = consulta
    ? opciones.filter((o) => normalizar(o.nombre).includes(normalizar(consulta.texto))).slice(0, 8)
    : [];
  const abierta = filtradas.length > 0;

  const elegir = (o) => {
    const nuevo = `${valor.slice(0, consulta.inicio)}@${o.nombre} ${valor.slice(consulta.fin)}`;
    const cursor = consulta.inicio + o.nombre.length + 2;
    onCambio(nuevo);
    setConsulta(null);
    requestAnimationFrame(() => { area.current?.focus(); area.current?.setSelectionRange(cursor, cursor); });
  };

  const tecla = (e) => {
    if (!abierta) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActivo((activo + 1) % filtradas.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActivo((activo - 1 + filtradas.length) % filtradas.length); }
    else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); elegir(filtradas[activo]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setConsulta(null); }
  };

  return (
    <div className="mencion-caja">
      <textarea ref={area} value={valor} {...resto}
        role="combobox" aria-autocomplete="list" aria-expanded={abierta} aria-controls={idLista}
        aria-activedescendant={abierta ? `${idLista}-${filtradas[activo]?.id}` : undefined}
        onChange={(e) => { onCambio(e.target.value); detectar(e.target.value, e.target.selectionStart); }}
        onSelect={(e) => detectar(e.target.value, e.target.selectionStart)}
        onBlur={() => setTimeout(() => setConsulta(null), 120)}
        onKeyDown={tecla} />
      {abierta && (
        <ul className="mencion-lista desplegable" id={idLista} role="listbox">
          {filtradas.map((o, i) => (
            <li key={o.id} id={`${idLista}-${o.id}`} role="option" aria-selected={i === activo} className={i === activo ? 'activo' : ''}
              onMouseDown={(e) => { e.preventDefault(); elegir(o); }} onMouseEnter={() => setActivo(i)}>
              <Avatar nombre={o.nombre} tamano={24} /> {o.nombre}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
