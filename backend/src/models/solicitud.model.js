const db = require('../config/db');

exports.listar = async ({ estado, usuarioId }) => {
  let sql = `
    SELECT s.id, s.titulo, s.descripcion, s.categoria, s.prioridad, s.estado,
           s.creado_en, u.nombre AS solicitante
    FROM solicitudes s
    JOIN usuarios u ON u.id = s.usuario_id`;
  const condiciones = [];
  const params = [];
  if (estado) {
    condiciones.push('s.estado = ?');
    params.push(estado);
  }
  if (usuarioId) {
    condiciones.push('s.usuario_id = ?');
    params.push(usuarioId);
  }
  if (condiciones.length) sql += ' WHERE ' + condiciones.join(' AND ');
  sql += ' ORDER BY s.creado_en DESC, s.id DESC';
  const [filas] = await db.query(sql, params);
  return filas;
};

exports.resumen = async (usuarioId) => {
  let sql = 'SELECT estado, COUNT(*) AS total FROM solicitudes';
  const params = [];
  if (usuarioId) {
    sql += ' WHERE usuario_id = ?';
    params.push(usuarioId);
  }
  sql += ' GROUP BY estado';
  const [filas] = await db.query(sql, params);
  return filas;
};

exports.crear = async ({ titulo, descripcion, categoria, prioridad, usuario_id }) => {
  const [resultado] = await db.query(
    'INSERT INTO solicitudes (titulo, descripcion, categoria, prioridad, usuario_id) VALUES (?, ?, ?, ?, ?)',
    [titulo, descripcion, categoria, prioridad, usuario_id]
  );
  return resultado.insertId;
};

exports.cambiarEstado = async (id, estado) => {
  const [resultado] = await db.query('UPDATE solicitudes SET estado = ? WHERE id = ?', [estado, id]);
  return resultado.affectedRows;
};