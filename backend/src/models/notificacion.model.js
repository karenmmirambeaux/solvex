const db = require('../config/db');

exports.crear = async (destinatarios, { actorId = null, solicitudId = null, tipo, mensaje }) => {
  const ids = [...new Set(destinatarios.filter((id) => id && id !== actorId))];
  if (!ids.length) return;
  const texto = mensaje.slice(0, 255);
  await db.query(
    'INSERT INTO notificaciones (usuario_id, solicitud_id, tipo, mensaje) VALUES ?',
    [ids.map((id) => [id, solicitudId, tipo, texto])]);
};

exports.listar = async (usuarioId) => {
  const [datos] = await db.query(
    `SELECT id_notificaciones AS id, solicitud_id, tipo, mensaje, leida, creado_en
     FROM notificaciones WHERE usuario_id = ? ORDER BY creado_en DESC, id_notificaciones DESC LIMIT 30`, [usuarioId]);
  const [[{ no_leidas }]] = await db.query(
    'SELECT COUNT(*) AS no_leidas FROM notificaciones WHERE usuario_id = ? AND leida = 0', [usuarioId]);
  return { datos: datos.map((n) => ({ ...n, leida: !!n.leida })), no_leidas };
};

exports.obtener = async (id) =>
  (await db.query('SELECT id_notificaciones AS id, usuario_id FROM notificaciones WHERE id_notificaciones = ?', [id]))[0][0];

exports.marcarLeida = (id, usuarioId) =>
  db.query('UPDATE notificaciones SET leida = 1 WHERE id_notificaciones = ? AND usuario_id = ?', [id, usuarioId]);

exports.leerTodas = (usuarioId) =>
  db.query('UPDATE notificaciones SET leida = 1 WHERE usuario_id = ? AND leida = 0', [usuarioId]);
