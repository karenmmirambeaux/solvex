const BASE = 'http://localhost:4000/api';
const CLAVE = 'solvex_sesion';

export const leerSesion = () => {
  try { return JSON.parse(localStorage.getItem(CLAVE)); } catch { return null; }
};
export const guardarSesion = (s) => localStorage.setItem(CLAVE, JSON.stringify(s));
export const borrarSesion = () => localStorage.removeItem(CLAVE);

async function pedir(metodo, ruta, cuerpo, crudo = false) {
  const sesion = leerSesion();
  const esForm = cuerpo instanceof FormData;
  const res = await fetch(BASE + ruta, {
    method: metodo,
    headers: {
      ...(cuerpo && !esForm ? { 'Content-Type': 'application/json' } : {}),
      ...(sesion ? { Authorization: `Bearer ${sesion.token}` } : {}),
    },
    body: cuerpo ? (esForm ? cuerpo : JSON.stringify(cuerpo)) : undefined,
  });
  if (res.status === 401 && sesion) { borrarSesion(); window.location.reload(); }
  if (crudo) return res;
  const datos = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(datos.error || 'Error inesperado');
  return datos;
}

export const api = {
  get: (r) => pedir('GET', r),
  post: (r, c) => pedir('POST', r, c),
  patch: (r, c) => pedir('PATCH', r, c),
  put: (r, c) => pedir('PUT', r, c),
  del: (r) => pedir('DELETE', r),
  blob: async (ruta) => {
    const res = await pedir('GET', ruta, null, true);
    if (!res.ok) throw new Error('No se pudo cargar');
    return URL.createObjectURL(await res.blob());
  },
  descargar: async (ruta, nombre) => {
    const res = await pedir('GET', ruta, null, true);
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'No se pudo descargar');
    const url = URL.createObjectURL(await res.blob());
    const a = Object.assign(document.createElement('a'), { href: url, download: nombre });
    a.click();
    URL.revokeObjectURL(url);
  },
};

export const aQuery = (obj) =>
  new URLSearchParams(Object.entries(obj).filter(([, v]) => v !== '' && v != null)).toString();

export const fechaHora = (d) =>
  d ? new Date(d).toLocaleString('es-EC', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

export const duracion = (min) => {
  if (min == null) return '—';
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 48) return `${h} h ${min % 60} min`;
  return `${Math.floor(h / 24)} d ${h % 24} h`;
};