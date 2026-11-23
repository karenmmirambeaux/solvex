import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const ENFOCABLES = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({ titulo, onCerrar, children, ancho = 440, capa = '' }) {
  const caja = useRef();
  const cerrar = useRef(onCerrar);
  const idTitulo = useId();

  useEffect(() => { cerrar.current = onCerrar; }, [onCerrar]);

  useEffect(() => {
    const previo = document.activeElement;
    const inicial = caja.current.querySelector('[data-autofoco]') || caja.current.querySelector(ENFOCABLES) || caja.current;
    inicial.focus();
    const tecla = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar.current(); return; }
      if (e.key !== 'Tab') return;
      const nodos = [...caja.current.querySelectorAll(ENFOCABLES)];
      if (!nodos.length) { e.preventDefault(); return; }
      const primero = nodos[0];
      const ultimo = nodos[nodos.length - 1];
      if (e.shiftKey && (document.activeElement === primero || !caja.current.contains(document.activeElement))) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && (document.activeElement === ultimo || !caja.current.contains(document.activeElement))) { e.preventDefault(); primero.focus(); }
    };
    document.addEventListener('keydown', tecla, true);
    return () => { document.removeEventListener('keydown', tecla, true); previo?.focus?.(); };
  }, []);

  return createPortal(
    <div className={`modal-fondo ${capa}`} onMouseDown={(e) => { if (e.target === e.currentTarget) cerrar.current(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={idTitulo} ref={caja} tabIndex={-1} style={{ maxWidth: ancho }}>
        <h2 id={idTitulo}>{titulo}</h2>
        {children}
      </div>
    </div>,
    document.body,
  );
}

const Contexto = createContext(() => Promise.resolve(false));

export const useConfirmar = () => useContext(Contexto);

export function ProveedorConfirmar({ children }) {
  const [pedido, setPedido] = useState(null);

  const confirmar = useCallback((opciones) => new Promise((resolver) => setPedido({ ...opciones, resolver })), []);
  const responder = (valor) => { pedido.resolver(valor); setPedido(null); };

  return (
    <Contexto.Provider value={confirmar}>
      {children}
      {pedido && (
        <Modal titulo={pedido.titulo} onCerrar={() => responder(false)} capa="confirmacion">
          <p className="modal-texto">{pedido.mensaje}</p>
          <div className="acciones modal-acciones">
            <button type="button" className="btn sec" onClick={() => responder(false)} data-autofoco={pedido.peligro ? '' : undefined}>{pedido.cancelar || 'Volver'}</button>
            <button type="button" className={`btn ${pedido.peligro ? 'peligro' : ''}`} onClick={() => responder(true)} data-autofoco={pedido.peligro ? undefined : ''}>{pedido.confirmar || 'Confirmar'}</button>
          </div>
        </Modal>
      )}
    </Contexto.Provider>
  );
}
