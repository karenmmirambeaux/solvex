const db = require('../config/db');

exports.crear = (usuarioId, tokenHash) =>
  db.query(
    'INSERT INTO recuperaciones_clave (usuario_id, token_hash, expira_en) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 MINUTE))',
    [usuarioId, tokenHash]);

exports.buscarVigente = async (tokenHash) => {
  const [f] = await db.query(
    `SELECT r.id_recuperaciones_clave AS id, r.usuario_id, u.activo
     FROM recuperaciones_clave r JOIN usuarios u ON u.id_usuarios = r.usuario_id
     WHERE r.token_hash = ? AND r.usado = 0 AND r.expira_en > NOW()`, [tokenHash]);
  return f[0];
};

exports.usar = async (id, usuarioId, passwordHash) => {
  const con = await db.getConnection();
  try {
    await con.beginTransaction();
    const [r] = await con.query(
      'UPDATE recuperaciones_clave SET usado = 1 WHERE id_recuperaciones_clave = ? AND usado = 0 AND expira_en > NOW()', [id]);
    if (!r.affectedRows) { await con.rollback(); return false; }
    await con.query('UPDATE usuarios SET password = ? WHERE id_usuarios = ?', [passwordHash, usuarioId]);
    await con.query('UPDATE recuperaciones_clave SET usado = 1 WHERE usuario_id = ? AND usado = 0', [usuarioId]);
    await con.commit();
    return true;
  } catch (e) { await con.rollback(); throw e; } finally { con.release(); }
};
