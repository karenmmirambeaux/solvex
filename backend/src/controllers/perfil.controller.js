const bcrypt = require('bcryptjs');
const Usuario = require('../models/usuario.model');
const Auditoria = require('../models/auditoria.model');
const limite = require('../middlewares/limite');
const { texto } = require('../utils/validar');

exports.obtener = async (req, res) => {
  const u = await Usuario.buscarPorId(req.usuario.id);
  res.json({ id: u.id, nombre: u.nombre, email: u.email, rol: u.rol, creado_en: u.creado_en });
};

exports.actualizar = async (req, res) => {
  const nombre = req.body?.nombre;
  if (!texto(nombre, 2, 100)) return res.status(400).json({ error: 'El nombre debe tener entre 2 y 100 caracteres' });
  await Usuario.actualizarNombre(req.usuario.id, nombre.trim());
  res.json({ mensaje: 'Nombre actualizado', usuario: { id: req.usuario.id, nombre: nombre.trim(), rol: req.usuario.rol } });
};

exports.cambiarClave = async (req, res) => {
  const clave = `clave|${req.usuario.id}`;
  if (limite.bloqueado(clave)) return res.status(429).json({ error: 'Demasiados intentos. Espera 15 minutos e inténtalo de nuevo' });
  const { actual, nueva, confirmacion } = req.body || {};
  if (typeof actual !== 'string' || !actual) return res.status(400).json({ error: 'Escribe tu contraseña actual' });
  if (!texto(nueva, 8, 72)) return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
  if (nueva !== confirmacion) return res.status(400).json({ error: 'Las contraseñas no coinciden' });
  const guardada = await Usuario.obtenerClave(req.usuario.id);
  if (!guardada || !(await bcrypt.compare(actual, guardada))) {
    limite.fallo(clave);
    return res.status(400).json({ error: 'La contraseña actual es incorrecta' });
  }
  if (nueva === actual) return res.status(400).json({ error: 'La nueva contraseña debe ser distinta de la actual' });
  await Usuario.actualizarPassword(req.usuario.id, await bcrypt.hash(nueva, 10));
  limite.exito(clave);
  if (req.usuario.rol === 'administrador') {
    await Auditoria.registrar(req.usuario.id, 'cambiar_clave_propia', `${req.usuario.nombre} cambió su propia contraseña`);
  }
  res.json({ mensaje: 'Contraseña actualizada' });
};
