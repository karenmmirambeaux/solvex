const db = require('../config/db');

exports.listar = async (solicitudId) => {
  const [f] = await db.query(
    `SELECT c.id_comentarios AS id, c.texto, c.creado_en, u.nombre AS usuario, u.rol
     FROM comentarios c JOIN usuarios u ON u.id_usuarios = c.usuario_id
     WHERE c.solicitud_id = ? ORDER BY c.creado_en, c.id_comentarios`, [solicitudId]);
  return f;
};
exports.crear = async (solicitudId, usuarioId, texto) =>
  (await db.query('INSERT INTO comentarios (solicitud_id, usuario_id, texto) VALUES (?,?,?)',
    [solicitudId, usuarioId, texto]))[0].insertId;