const db = require('../config/db');

exports.buscarPorEmail = async (email) => {
  const [f] = await db.query('SELECT *, id_usuarios AS id FROM usuarios WHERE email = ?', [email]);
  return f[0];
};
exports.buscarPorId = async (id) => {
  const [f] = await db.query('SELECT id_usuarios AS id, nombre, email, rol, activo, creado_en FROM usuarios WHERE id_usuarios = ?', [id]);
  return f[0];
};
exports.obtenerClave = async (id) =>
  (await db.query('SELECT password FROM usuarios WHERE id_usuarios = ?', [id]))[0][0]?.password;
exports.actualizarNombre = (id, nombre) => db.query('UPDATE usuarios SET nombre = ? WHERE id_usuarios = ?', [nombre, id]);
exports.buscar = async (q) => {
  const like = `%${q.replace(/[\\%_]/g, (c) => '\\' + c)}%`;
  const [f] = await db.query(
    `SELECT id_usuarios AS id, nombre, email, rol, activo FROM usuarios
     WHERE nombre LIKE ? OR email LIKE ? ORDER BY activo DESC, nombre LIMIT 10`, [like, like]);
  return f;
};
exports.actualizarPassword = (id, hash) => db.query('UPDATE usuarios SET password = ? WHERE id_usuarios = ?', [hash, id]);

exports.listar = async () => {
  const [f] = await db.query(
    `SELECT u.id_usuarios AS id, u.nombre, u.email, u.rol, u.activo, u.creado_en,
            (SELECT COUNT(*) FROM solicitudes s WHERE s.solicitante_id = u.id_usuarios) AS solicitudes_creadas,
            (SELECT COUNT(*) FROM solicitudes s WHERE s.responsable_id = u.id_usuarios
               AND s.estado IN ('Asignada','En proceso')) AS solicitudes_activas
     FROM usuarios u ORDER BY u.activo DESC, u.nombre`);
  return f;
};
exports.tecnicos = async () => {
  const [f] = await db.query(
    `SELECT u.id_usuarios AS id, u.nombre,
            (SELECT COUNT(*) FROM solicitudes s WHERE s.responsable_id = u.id_usuarios
               AND s.estado IN ('Asignada','En proceso')) AS carga
     FROM usuarios u WHERE u.rol = 'tecnico' AND u.activo = 1 ORDER BY u.nombre`);
  return f;
};
exports.menosCargado = async () => {
  const [f] = await db.query(
    `SELECT u.id_usuarios AS id, u.nombre,
            (SELECT COUNT(*) FROM solicitudes s WHERE s.responsable_id = u.id_usuarios
               AND s.estado IN ('Asignada','En proceso')) AS carga,
            (SELECT COUNT(*) FROM solicitudes s WHERE s.responsable_id = u.id_usuarios) AS total
     FROM usuarios u WHERE u.rol = 'tecnico' AND u.activo = 1 ORDER BY carga, total, u.id_usuarios LIMIT 1`);
  return f[0];
};
exports.crear = async ({ nombre, email, password, rol }) => {
  const [r] = await db.query('INSERT INTO usuarios (nombre, email, password, rol) VALUES (?,?,?,?)',
    [nombre, email, password, rol]);
  return r.insertId;
};
exports.actualizar = (id, { nombre, rol, activo }) =>
  db.query('UPDATE usuarios SET nombre = ?, rol = ?, activo = ? WHERE id_usuarios = ?', [nombre, rol, activo ? 1 : 0, id]);