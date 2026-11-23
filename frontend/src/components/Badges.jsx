const slug = (t) => t.toLowerCase().replace(/\s+/g, '-');

export const BadgeEstado = ({ estado }) => <span className={`badge estado-${slug(estado)}`}>{estado}</span>;
export const BadgePrioridad = ({ prioridad }) => <span className={`badge prioridad-${slug(prioridad)}`}>{prioridad}</span>;

export const ROLES_NOMBRE = {
  empleado: 'Empleado', encargado: 'Encargado', tecnico: 'Técnico', administrador: 'Administrador',
};
export const BadgeRol = ({ rol }) => <span className={`badge rol-${rol}`}>{ROLES_NOMBRE[rol]}</span>;

export const ESTADOS = ['Pendiente', 'Asignada', 'En proceso', 'Resuelta', 'Cerrada', 'Cancelada'];
export const PRIORIDADES = ['Baja', 'Media', 'Alta', 'Urgente'];