const db = require('../config/db');
const { alcance } = require('./solicitud.model');
const { conTiempos } = require('../utils/sla');

const SEMANA = 7 * 24 * 60 * 60 * 1000;

function semanas(calc) {
  const ahora = Date.now();
  const dentro = (f, i) => {
    const t = new Date(f).getTime();
    return t > ahora - (i + 1) * SEMANA && t <= ahora - i * SEMANA;
  };
  const [actual, anterior] = [0, 1].map((i) => {
    const res = calc.filter((s) => s.resuelta_en && dentro(s.resuelta_en, i));
    return {
      creadas: calc.filter((s) => dentro(s.creado_en, i)).length,
      resueltas: res.length,
      promedio_minutos: res.length ? Math.round(res.reduce((t, s) => t + s.minutos_atencion, 0) / res.length) : null,
      cumplimiento: res.length ? Math.round((res.filter((s) => s.cumplio_objetivo).length / res.length) * 100) : null,
    };
  });
  return { actual, anterior };
}

exports.resumen = async (usuario) => {
  const a = alcance(usuario);
  const W = `WHERE ${a.sql}`;
  const [porEstado] = await db.query(`SELECT s.estado AS etiqueta, COUNT(*) AS total FROM solicitudes s ${W} GROUP BY s.estado`, a.params);
  const [porPrioridad] = await db.query(`SELECT s.prioridad AS etiqueta, COUNT(*) AS total FROM solicitudes s ${W} GROUP BY s.prioridad`, a.params);
  const [porCategoria] = await db.query(
    `SELECT c.nombre AS etiqueta, COUNT(*) AS total FROM solicitudes s JOIN categorias c ON c.id_categorias = s.categoria_id
     ${W} GROUP BY c.nombre ORDER BY total DESC`, a.params);
  const [tendencia] = await db.query(
    `SELECT DATE_FORMAT(s.creado_en, '%Y-%m-%d') AS dia, COUNT(*) AS total FROM solicitudes s
     ${W} AND s.creado_en >= DATE_SUB(CURDATE(), INTERVAL 13 DAY) GROUP BY dia ORDER BY dia`, a.params);
  const [filas] = await db.query(
    `SELECT s.id_solicitudes AS id, s.prioridad, s.estado, s.creado_en, s.resuelta_en FROM solicitudes s ${W}`, a.params);

  const calc = filas.map(conTiempos);
  const resueltas = calc.filter((s) => s.resuelta_en);
  const promedio = resueltas.length
    ? Math.round(resueltas.reduce((t, s) => t + s.minutos_atencion, 0) / resueltas.length) : null;
  const cumplidas = resueltas.filter((s) => s.cumplio_objetivo).length;

  const out = {
    total: calc.length,
    abiertas: calc.filter((s) => !['Resuelta', 'Cerrada', 'Cancelada'].includes(s.estado)).length,
    sin_asignar: calc.filter((s) => s.estado === 'Pendiente').length,
    vencidas: calc.filter((s) => s.vencida).length,
    resueltas: resueltas.length,
    promedio_minutos: promedio,
    cumplimiento_sla: resueltas.length ? Math.round((cumplidas / resueltas.length) * 100) : null,
    por_estado: porEstado, por_prioridad: porPrioridad, por_categoria: porCategoria, tendencia,
    semana: semanas(calc),
  };

  if (['encargado', 'administrador'].includes(usuario.rol)) {
    const [t] = await db.query(
      `SELECT r.id_usuarios AS id, r.nombre,
              COUNT(*) AS asignadas,
              SUM(s.estado IN ('Resuelta','Cerrada')) AS resueltas,
              SUM(s.estado IN ('Asignada','En proceso')) AS activas,
              ROUND(AVG(TIMESTAMPDIFF(MINUTE, s.creado_en, s.resuelta_en))) AS promedio_minutos,
              ROUND(AVG(s.calificacion), 1) AS calificacion_promedio,
              COUNT(s.calificacion) AS calificaciones
       FROM solicitudes s JOIN usuarios r ON r.id_usuarios = s.responsable_id
       WHERE s.estado <> 'Cancelada'
       GROUP BY r.id_usuarios, r.nombre ORDER BY resueltas DESC`);
    out.por_tecnico = t.map((x) => ({ ...x, resueltas: Number(x.resueltas), activas: Number(x.activas),
      calificacion_promedio: x.calificacion_promedio == null ? null : Number(x.calificacion_promedio) }));
  }
  return out;
};