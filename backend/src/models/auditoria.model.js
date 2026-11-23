const db = require('../config/db');

exports.registrar = (usuarioId, accion, detalle) =>
  db.query('INSERT INTO auditoria (usuario_id, accion, detalle) VALUES (?,?,?)', [usuarioId, accion, detalle.slice(0, 255)]);

exports.exportar = async ({ desde, hasta }) => {
  const where = [];
  const params = [];
  if (desde) { where.push('a.creado_en >= ?'); params.push(`${desde} 00:00:00`); }
  if (hasta) { where.push('a.creado_en <= ?'); params.push(`${hasta} 23:59:59`); }
  const [f] = await db.query(
    `SELECT a.accion, a.detalle, a.creado_en, u.nombre AS usuario
     FROM auditoria a JOIN usuarios u ON u.id_usuarios = a.usuario_id
     ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
     ORDER BY a.creado_en DESC, a.id_auditoria DESC LIMIT 10000`, params);
  return f;
};

exports.listar = async ({ pagina, limite }) => {
  const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM auditoria');
  const [datos] = await db.query(
    `SELECT a.id_auditoria AS id, a.accion, a.detalle, a.creado_en, u.nombre AS usuario
     FROM auditoria a JOIN usuarios u ON u.id_usuarios = a.usuario_id
     ORDER BY a.creado_en DESC, a.id_auditoria DESC LIMIT ? OFFSET ?`, [limite, (pagina - 1) * limite]);
  return { datos, total };
};
