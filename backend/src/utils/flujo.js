const ESTADOS = ['Pendiente', 'Asignada', 'En proceso', 'Resuelta', 'Cerrada', 'Cancelada'];
const PRIORIDADES = ['Baja', 'Media', 'Alta', 'Urgente'];
const ROLES = ['empleado', 'encargado', 'tecnico', 'administrador'];
const FINALES = ['Cerrada', 'Cancelada'];

const TRANSICIONES = {
  'Asignada>En proceso': { quien: ['tecnico', 'administrador'], responsable: true },
  'En proceso>Resuelta': { quien: ['tecnico', 'administrador'], responsable: true },
  'Resuelta>Cerrada':    { quien: ['encargado', 'administrador'], solicitante: true },
  'Resuelta>En proceso': { quien: ['encargado', 'administrador'], solicitante: true },
  'Cerrada>En proceso':  { quien: ['encargado', 'administrador'], solicitante: true },
  'Pendiente>Cancelada': { quien: ['encargado', 'administrador'], solicitante: true },
  'Asignada>Cancelada':  { quien: ['encargado', 'administrador'], solicitante: true },
};

function puedeTransicion(usuario, solicitud, nuevo) {
  const regla = TRANSICIONES[`${solicitud.estado}>${nuevo}`];
  if (!regla) return { ok: false, motivo: `No se puede pasar de "${solicitud.estado}" a "${nuevo}"` };
  const esRol = regla.quien.includes(usuario.rol);
  const esResponsable = regla.responsable && solicitud.responsable_id === usuario.id && usuario.rol === 'tecnico';
  const esSolicitante = regla.solicitante && solicitud.solicitante_id === usuario.id;
  if (esRol && usuario.rol === 'tecnico' && !esResponsable) {
    return { ok: false, motivo: 'Solo el técnico asignado puede cambiar esta solicitud' };
  }
  if (esRol || esSolicitante) return { ok: true };
  return { ok: false, motivo: 'Tu rol no puede realizar este cambio de estado' };
}

function accionesPara(usuario, solicitud) {
  return Object.keys(TRANSICIONES)
    .filter((k) => k.startsWith(solicitud.estado + '>'))
    .map((k) => k.split('>')[1])
    .filter((nuevo) => puedeTransicion(usuario, solicitud, nuevo).ok);
}

function puedeAsignar(usuario, solicitud) {
  return ['encargado', 'administrador'].includes(usuario.rol) &&
    ['Pendiente', 'Asignada', 'En proceso'].includes(solicitud.estado);
}

function puedeEditar(usuario, solicitud) {
  return usuario.rol === 'empleado' && solicitud.solicitante_id === usuario.id && solicitud.estado === 'Pendiente';
}

function puedeVer(usuario, solicitud) {
  if (['encargado', 'administrador'].includes(usuario.rol)) return true;
  if (usuario.rol === 'tecnico') return solicitud.responsable_id === usuario.id;
  return solicitud.solicitante_id === usuario.id;
}

function puedeComentar(solicitud) {
  return !FINALES.includes(solicitud.estado);
}

function veInternos(usuario) {
  return ['encargado', 'tecnico', 'administrador'].includes(usuario.rol);
}

function puedeEtiquetar(usuario, solicitud) {
  if (['encargado', 'administrador'].includes(usuario.rol)) return true;
  return usuario.rol === 'tecnico' && solicitud.responsable_id === usuario.id;
}

function puedeCalificar(usuario, solicitud) {
  return usuario.rol === 'empleado' && solicitud.solicitante_id === usuario.id &&
    solicitud.estado === 'Cerrada' && solicitud.calificacion == null;
}

module.exports = {
  ESTADOS, PRIORIDADES, ROLES, puedeTransicion, accionesPara, puedeAsignar, puedeEditar, puedeVer,
  puedeComentar, veInternos, puedeEtiquetar, puedeCalificar,
};
