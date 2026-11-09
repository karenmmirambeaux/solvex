const db = require('../config/db');

exports.listar = async (solicitudId) => {
  const [f] = await db.query(
    `SELECT a.id_adjuntos AS id, a.nombre_archivo, a.tamano, a.creado_en, u.nombre AS usuario
     FROM adjuntos a JOIN usuarios u ON u.id_usuarios = a.usuario_id
     WHERE a.solicitud_id = ? ORDER BY a.creado_en`, [solicitudId]);
  return f;
};
exports.obtener = async (id) => (await db.query('SELECT *, id_adjuntos AS id FROM adjuntos WHERE id_adjuntos = ?', [id]))[0][0];
exports.crear = async ({ solicitud_id, usuario_id, nombre_archivo, ruta, tamano }) =>
  (await db.query('INSERT INTO adjuntos (solicitud_id, usuario_id, nombre_archivo, ruta, tamano) VALUES (?,?,?,?,?)',
    [solicitud_id, usuario_id, nombre_archivo, ruta, tamano]))[0].insertId;