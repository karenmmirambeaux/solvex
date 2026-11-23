const db = require('../config/db');
const Notificacion = require('../models/notificacion.model');
const { conTiempos } = require('./sla');

const INTERVALO = 10 * 60 * 1000;

async function revisar() {
  const [filas] = await db.query(
    `SELECT id_solicitudes AS id, titulo, prioridad, estado, creado_en, resuelta_en, responsable_id
     FROM solicitudes WHERE estado NOT IN ('Resuelta','Cerrada','Cancelada') AND vencida_notificada = 0`);
  const vencidas = filas.map(conTiempos).filter((s) => s.vencida);
  if (!vencidas.length) return;
  const [encargados] = await db.query("SELECT id_usuarios AS id FROM usuarios WHERE rol = 'encargado' AND activo = 1");
  for (const s of vencidas) {
    const [r] = await db.query(
      'UPDATE solicitudes SET vencida_notificada = 1 WHERE id_solicitudes = ? AND vencida_notificada = 0', [s.id]);
    if (!r.affectedRows) continue;
    await Notificacion.crear([s.responsable_id, ...encargados.map((e) => e.id)], {
      solicitudId: s.id, tipo: 'vencida',
      mensaje: `La solicitud #${s.id} "${s.titulo}" superó su tiempo objetivo (${s.objetivo_horas} h)`,
    });
  }
}

exports.iniciar = () => {
  const correr = () => revisar().catch((e) => console.error('Error al revisar solicitudes vencidas:', e.message));
  correr();
  return setInterval(correr, INTERVALO);
};
