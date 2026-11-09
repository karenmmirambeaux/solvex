const db = require('../config/db');

const BASE = `
  FROM solicitudes s
  JOIN categorias c ON c.id_categorias = s.categoria_id
  JOIN usuarios u ON u.id_usuarios = s.solicitante_id
  LEFT JOIN usuarios r ON r.id_usuarios = s.responsable_id`;
const CAMPOS = `s.id_solicitudes AS id, s.titulo, s.descripcion, s.prioridad, s.estado, s.creado_en, s.resuelta_en,
  s.solicitante_id, s.responsable_id, s.categoria_id,
  c.nombre AS categoria, u.nombre AS solicitante, r.nombre AS responsable`;

function alcance(usuario) {
  if (usuario.rol === 'empleado') return { sql: 's.solicitante_id = ?', params: [usuario.id] };
  if (usuario.rol === 'tecnico') return { sql: 's.responsable_id = ?', params: [usuario.id] };
  return { sql: '1=1', params: [] };
}

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

function construirFiltros(usuario, f = {}) {
  const a = alcance(usuario);
  const where = [a.sql];
  const params = [...a.params];
  if (f.q) {
    where.push('(s.titulo LIKE ? OR s.descripcion LIKE ? OR s.id_solicitudes = ?)');
    params.push(`%${f.q}%`, `%${f.q}%`, parseInt(f.q, 10) || 0);
  }
  if (f.estado) { where.push('s.estado = ?'); params.push(f.estado); }
  if (f.prioridad) { where.push('s.prioridad = ?'); params.push(f.prioridad); }
  if (f.categoria_id) { where.push('s.categoria_id = ?'); params.push(parseInt(f.categoria_id, 10) || 0); }
  if (f.responsable_id === 'sin') where.push('s.responsable_id IS NULL');
  else if (f.responsable_id) { where.push('s.responsable_id = ?'); params.push(parseInt(f.responsable_id, 10) || 0); }
  if (f.desde && FECHA.test(f.desde)) { where.push('s.creado_en >= ?'); params.push(f.desde + ' 00:00:00'); }
  if (f.hasta && FECHA.test(f.hasta)) { where.push('s.creado_en <= ?'); params.push(f.hasta + ' 23:59:59'); }
  return { where: where.join(' AND '), params };
}

exports.listar = async (usuario, filtros = {}, { pagina = 1, limite = null } = {}) => {
  const { where, params } = construirFiltros(usuario, filtros);
  const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total ${BASE} WHERE ${where}`, params);
  let sql = `SELECT ${CAMPOS} ${BASE} WHERE ${where} ORDER BY s.creado_en DESC, s.id_solicitudes DESC`;
  const p = [...params];
  if (limite) { sql += ' LIMIT ? OFFSET ?'; p.push(limite, (pagina - 1) * limite); }
  const [filas] = await db.query(sql, p);
  return { filas, total };
};

exports.obtener = async (id) => {
  const [f] = await db.query(`SELECT ${CAMPOS} ${BASE} WHERE s.id_solicitudes = ?`, [id]);
  return f[0];
};

exports.crear = async ({ titulo, descripcion, categoria_id, prioridad, solicitante_id }) => {
  const con = await db.getConnection();
  try {
    await con.beginTransaction();
    const [r] = await con.query(
      `INSERT INTO solicitudes (titulo, descripcion, categoria_id, prioridad, solicitante_id)
       VALUES (?,?,?,?,?)`, [titulo, descripcion, categoria_id, prioridad, solicitante_id]);
    await con.query(
      `INSERT INTO historial_estados (solicitud_id, usuario_id, estado_anterior, estado_nuevo)
       VALUES (?, ?, NULL, 'Pendiente')`, [r.insertId, solicitante_id]);
    await con.commit();
    return r.insertId;
  } catch (e) { await con.rollback(); throw e; } finally { con.release(); }
};

exports.editar = async (id, { titulo, descripcion, categoria_id, prioridad }) => {
  const [r] = await db.query(
    `UPDATE solicitudes SET titulo = ?, descripcion = ?, categoria_id = ?, prioridad = ? WHERE id_solicitudes = ? AND estado = 'Pendiente'`,
    [titulo, descripcion, categoria_id, prioridad, id]);
  return r.affectedRows > 0;
};

exports.cambiarEstado = async (id, anterior, nuevo, usuarioId) => {
  const con = await db.getConnection();
  try {
    await con.beginTransaction();
    const resuelta = nuevo === 'Resuelta' ? 'NOW()' : (nuevo === 'En proceso' ? 'NULL' : 'resuelta_en');
    const [r] = await con.query(
      `UPDATE solicitudes SET estado = ?, resuelta_en = ${resuelta} WHERE id_solicitudes = ? AND estado = ?`,
      [nuevo, id, anterior]);
    if (!r.affectedRows) { await con.rollback(); return false; }
    await con.query(
      `INSERT INTO historial_estados (solicitud_id, usuario_id, estado_anterior, estado_nuevo) VALUES (?,?,?,?)`,
      [id, usuarioId, anterior, nuevo]);
    await con.commit();
    return true;
  } catch (e) { await con.rollback(); throw e; } finally { con.release(); }
};

exports.asignar = async (id, anterior, tecnicoId, usuarioId) => {
  const con = await db.getConnection();
  try {
    await con.beginTransaction();
    const [r] = await con.query(
      `UPDATE solicitudes SET responsable_id = ?, estado = 'Asignada' WHERE id_solicitudes = ? AND estado = ?`,
      [tecnicoId, id, anterior]);
    if (!r.affectedRows) { await con.rollback(); return false; }
    await con.query(
      `INSERT INTO historial_estados (solicitud_id, usuario_id, estado_anterior, estado_nuevo)
       VALUES (?,?,?, 'Asignada')`, [id, usuarioId, anterior]);
    await con.commit();
    return true;
  } catch (e) { await con.rollback(); throw e; } finally { con.release(); }
};

exports.historial = async (id) => {
  const [f] = await db.query(
    `SELECT h.id_historial_estados AS id, h.estado_anterior, h.estado_nuevo, h.fecha_hora, u.nombre AS usuario, u.rol
     FROM historial_estados h JOIN usuarios u ON u.id_usuarios = h.usuario_id
     WHERE h.solicitud_id = ? ORDER BY h.fecha_hora, h.id_historial_estados`, [id]);
  return f;
};

exports.alcance = alcance;