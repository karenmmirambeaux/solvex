const db = require('../config/db');

exports.listar = async () => {
  const [f] = await db.query(
    `SELECT c.id_categorias AS id, c.nombre, COUNT(s.id_solicitudes) AS solicitudes
     FROM categorias c LEFT JOIN solicitudes s ON s.categoria_id = c.id_categorias
     GROUP BY c.id_categorias, c.nombre ORDER BY c.nombre`);
  return f;
};
exports.buscarPorId = async (id) => (await db.query('SELECT *, id_categorias AS id FROM categorias WHERE id_categorias = ?', [id]))[0][0];
exports.crear = async (nombre) => (await db.query('INSERT INTO categorias (nombre) VALUES (?)', [nombre]))[0].insertId;
exports.renombrar = (id, nombre) => db.query('UPDATE categorias SET nombre = ? WHERE id_categorias = ?', [nombre, id]);
exports.eliminar = (id) => db.query('DELETE FROM categorias WHERE id_categorias = ?', [id]);