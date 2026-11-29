import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Icono from './Icono';

const Contexto = createContext({ exito: () => {}, error: () => {} });

export const useAvisos = () => useContext(Contexto);

function Aviso({ id, tipo, texto, quitar }) {
  useEffect(() => {
    const t = setTimeout(() => quitar(id), tipo === 'error' ? 6000 : 4000);
    return () => clearTimeout(t);
  }, [id, tipo, quitar]);

  return (
    <div className={`aviso aviso-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      <span className="aviso-icono"><Icono nombre={tipo === 'error' ? 'AlertCircle' : 'CheckCircle2'} tamano={18} /></span>
      <p>{texto}</p>
      <button type="button" className="aviso-cerrar" onClick={() => quitar(id)} aria-label="Cerrar aviso"><Icono nombre="X" tamano={16} /></button>
    </div>
  );
}

export function ProveedorAvisos({ children }) {
  const [lista, setLista] = useState([]);
  const siguiente = useRef(0);

  const quitar = useCallback((id) => setLista((l) => l.filter((a) => a.id !== id)), []);
  const agregar = useCallback((tipo, texto) => {
    siguiente.current += 1;
    const id = siguiente.current;
    setLista((l) => [...l.slice(-4), { id, tipo, texto }]);
  }, []);
  const valor = useMemo(() => ({ exito: (t) => agregar('exito', t), error: (t) => agregar('error', t) }), [agregar]);

  return (
    <Contexto.Provider value={valor}>
      {children}
      <div className="avisos">
        {lista.map((a) => <Aviso key={a.id} {...a} quitar={quitar} />)}
      </div>
    </Contexto.Provider>
  );
}
