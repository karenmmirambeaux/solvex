import { useEffect, useState } from 'react';
import { api } from '../api';
import Icono from './Icono';

export default function Miniatura({ ruta, nombre, onAbrir }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    let vivo = true;
    let actual = null;
    api.blob(ruta).then((u) => {
      if (vivo) { actual = u; setUrl(u); } else URL.revokeObjectURL(u);
    }).catch(() => {});
    return () => { vivo = false; if (actual) URL.revokeObjectURL(actual); };
  }, [ruta]);

  return (
    <button type="button" className="miniatura" onClick={() => url && onAbrir(url, nombre)} title="Ver imagen">
      {url ? <img src={url} alt={nombre} /> : <Icono nombre="imagen" tamano={26} />}
    </button>
  );
}

export function Visor({ imagen, onCerrar }) {
  useEffect(() => {
    const tecla = (e) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [onCerrar]);

  if (!imagen) return null;
  return (
    <div className="visor" onClick={onCerrar}>
      <button type="button" className="visor-cerrar" onClick={onCerrar} aria-label="Cerrar"><Icono nombre="cerrar" tamano={24} /></button>
      <img src={imagen.url} alt={imagen.nombre} onClick={(e) => e.stopPropagation()} />
      <p onClick={(e) => e.stopPropagation()}>{imagen.nombre}</p>
    </div>
  );
}