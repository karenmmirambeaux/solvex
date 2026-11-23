const db = require('../config/db');

exports.listar = async (solicitudId, conInternos = false) => {
  const [f] = await db.query(
    `SELECT c.id_comentarios AS id, c.texto, c.interno, c.creado_en, u.nombre AS usuario, u.rol
     FROM comentarios c JOIN usuarios u ON u.id_usuarios = c.usuario_id
     WHERE c.solicitud_id = ? ${conInternos ? '' : 'AND c.interno = 0'} ORDER BY c.creado_en, c.id_comentarios`, [solicitudId]);
  return f.map((c) => ({ ...c, interno: !!c.interno }));
};
exports.crear = async (solicitudId, usuarioId, texto, interno = false) =>
  (await db.query('INSERT INTO comentarios (solicitud_id, usuario_id, texto, interno) VALUES (?,?,?,?)',
    [solicitudId, usuarioId, texto, interno ? 1 : 0]))[0].insertId;
