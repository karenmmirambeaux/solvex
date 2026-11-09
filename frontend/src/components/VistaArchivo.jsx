import { useEffect, useState } from 'react';
import Icono from './Icono';

export const esImagen = (nombre) => /\.(png|jpe?g)$/i.test(nombre);
export const tamanoLegible = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

export default function VistaArchivo({ archivo, onQuitar, children }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!archivo || !esImagen(archivo.name)) { setUrl(null); return; }
    const u = URL.createObjectURL(archivo);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [archivo]);

  if (!archivo) return null;
  return (
    <div className="vista-archivo">
      <div className="vista-miniatura">
        {url ? <img src={url} alt={archivo.name} /> : <Icono nombre="archivo" tamano={30} />}
      </div>
      <div className="vista-info">
        <strong>{archivo.name}</strong>
        <small>{tamanoLegible(archivo.size)}</small>
        {children}
      </div>
      <button type="button" className="vista-quitar" onClick={onQuitar} aria-label="Quitar archivo"><Icono nombre="cerrar" tamano={18} /></button>
    </div>
  );
}