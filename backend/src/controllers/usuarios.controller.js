const bcrypt = require('bcryptjs');
const Usuario = require('../models/usuario.model');
const Auditoria = require('../models/auditoria.model');
const { ROLES } = require('../utils/flujo');
const { texto, email } = require('../utils/validar');

exports.listar = async (req, res) => res.json(await Usuario.listar());
exports.tecnicos = async (req, res) => res.json(await Usuario.tecnicos());

exports.crear = async (req, res) => {
  const { nombre, email: correo, password, rol } = req.body || {};
  if (!texto(nombre, 3, 100)) return res.status(400).json({ error: 'El nombre debe tener al menos 3 caracteres' });
  if (!email(correo)) return res.status(400).json({ error: 'Correo no válido' });
  if (!texto(password, 8, 72)) return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
  if (!ROLES.includes(rol)) return res.status(400).json({ error: 'Rol no válido' });
  if (await Usuario.buscarPorEmail(correo)) return res.status(409).json({ error: 'Ese correo ya está registrado' });
  const id = await Usuario.crear({ nombre: nombre.trim(), email: correo.trim(), password: await bcrypt.hash(password, 10), rol });
  await Auditoria.registrar(req.usuario.id, 'crear_usuario', `Creó el usuario ${nombre.trim()} (${correo.trim()}) con rol ${rol}`);
  res.status(201).json({ id });
};

exports.actualizar = async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const u = await Usuario.buscarPorId(id);
  if (!u) return res.status(404).json({ error: 'Usuario no encontrado' });
  const { nombre = u.nombre, rol = u.rol, activo = !!u.activo } = req.body || {};
  if (!texto(nombre, 3, 100)) return res.status(400).json({ error: 'Nombre no válido' });
  if (!ROLES.includes(rol)) return res.status(400).json({ error: 'Rol no válido' });
  if (typeof activo !== 'boolean') return res.status(400).json({ error: 'Estado de usuario no válido' });
  if (id === req.usuario.id && (rol !== u.rol || !activo)) {
    return res.status(400).json({ error: 'No puedes cambiar tu propio rol ni desactivarte' });
  }
  await Usuario.actualizar(id, { nombre: nombre.trim(), rol, activo });
  if (rol !== u.rol) {
    await Auditoria.registrar(req.usuario.id, 'cambiar_rol', `Cambió el rol de ${u.nombre} (${u.email}) de ${u.rol} a ${rol}`);
  }
  if (activo !== !!u.activo) {
    await Auditoria.registrar(req.usuario.id, activo ? 'activar_usuario' : 'desactivar_usuario',
      `${activo ? 'Activó' : 'Desactivó'} al usuario ${u.nombre} (${u.email})`);
  }
  res.json({ mensaje: 'Usuario actualizado' });
};

exports.restablecerPassword = async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const u = await Usuario.buscarPorId(id);
  if (!u) return res.status(404).json({ error: 'Usuario no encontrado' });
  const { password } = req.body || {};
  if (!texto(password, 8, 72)) return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
  await Usuario.actualizarPassword(id, await bcrypt.hash(password, 10));
  await Auditoria.registrar(req.usuario.id, 'cambiar_contrasena', `Cambió la contraseña de ${u.nombre} (${u.email})`);
  res.json({ mensaje: 'Contraseña restablecida' });
};