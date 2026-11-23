const Notificacion = require('../models/notificacion.model');

exports.listar = async (req, res) => res.json(await Notificacion.listar(req.usuario.id));

exports.leida = async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const n = id ? await Notificacion.obtener(id) : null;
  if (!n || n.usuario_id !== req.usuario.id) return res.status(404).json({ error: 'Notificación no encontrada' });
  await Notificacion.marcarLeida(id, req.usuario.id);
  res.json({ mensaje: 'Notificación leída' });
};

exports.leerTodas = async (req, res) => {
  await Notificacion.leerTodas(req.usuario.id);
  res.json({ mensaje: 'Notificaciones leídas' });
};
