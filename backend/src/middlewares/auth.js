const jwt = require('jsonwebtoken');
const db = require('../config/db');

exports.verificarToken = async (req, res, next) => {
  const cabecera = req.headers.authorization || '';
  const token = cabecera.startsWith('Bearer ') ? cabecera.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'No autenticado' });
  try {
    const datos = jwt.verify(token, process.env.JWT_SECRET);
    const [filas] = await db.query('SELECT id_usuarios AS id, nombre, rol, activo FROM usuarios WHERE id_usuarios = ?', [datos.id]);
    if (!filas.length || !filas[0].activo) return res.status(401).json({ error: 'Sesión no válida' });
    req.usuario = { id: filas[0].id, nombre: filas[0].nombre, rol: filas[0].rol };
    next();
  } catch (e) {
    res.status(401).json({ error: 'Token inválido o vencido' });
  }
};

exports.soloRol = (...roles) => (req, res, next) =>
  roles.includes(req.usuario.rol) ? next() : res.status(403).json({ error: 'No tienes permiso para esta acción' });