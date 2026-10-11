const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const CLAVE_SESION = 'solvex_sesion';

export const leerSesion = () => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_SESION));
  } catch {
    return null;
  }
};
export const guardarSesion = (sesion) => localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
export const borrarSesion = () => localStorage.removeItem(CLAVE_SESION);

async function pedir(ruta, opciones = {}) {
  const sesion = leerSesion();
  const headers = { 'Content-Type': 'application/json' };
  if (sesion?.token) headers.Authorization = `Bearer ${sesion.token}`;

  let respuesta;
  try {
    respuesta = await fetch(`${API}${ruta}`, { ...opciones, headers });
  } catch {
    throw new Error('No hay conexión con el servidor. Verifica que el backend esté corriendo.');
  }
  const datos = await respuesta.json().catch(() => ({}));

  if (respuesta.status === 401 && sesion) {
    borrarSesion();
    window.location.reload();
  }
  if (!respuesta.ok) throw new Error(datos.mensaje || 'No se pudo completar la acción.');
  return datos;
}

export const login = (email, password) =>
  pedir('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });

export const getSolicitudes = (estado = '') =>
  pedir(`/solicitudes${estado ? `?estado=${encodeURIComponent(estado)}` : ''}`);

export const getResumen = () => pedir('/solicitudes/resumen');

export const crearSolicitud = (datos) =>
  pedir('/solicitudes', { method: 'POST', body: JSON.stringify(datos) });

export const cambiarEstado = (id, estado) =>
  pedir(`/solicitudes/${id}/estado`, { method: 'PATCH', body: JSON.stringify({ estado }) });