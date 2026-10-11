const Solicitud = require('../models/solicitud.model');

const PRIORIDADES = ['Baja', 'Media', 'Alta'];
const ESTADOS = ['Pendiente', 'En proceso', 'Resuelta'];

const fallo = (res, err) => {
  console.error(err);
  res.status(500).json({ mensaje: 'Error del servidor. Intenta de nuevo.' });
};

// Un empleado solo ve lo suyo; el administrador ve todo
const filtroUsuario = (req) => (req.usuario.rol === 'empleado' ? req.usuario.id : null);

exports.listar = async (req, res) => {
  try {
    const estado = ESTADOS.includes(req.query.estado) ? req.query.estado : null;
    res.json(await Solicitud.listar({ estado, usuarioId: filtroUsuario(req) }));
  } catch (err) {
    fallo(res, err);
  }
};

exports.resumen = async (req, res) => {
  try {
    res.json(await Solicitud.resumen(filtroUsuario(req)));
  } catch (err) {
    fallo(res, err);
  }
};

exports.crear = async (req, res) => {
  const { titulo, descripcion, categoria, prioridad } = req.body;
  if (!titulo?.trim() || !descripcion?.trim() || !categoria) {
    return res.status(400).json({ mensaje: 'Completa el título, la categoría y la descripción.' });
  }
  if (!PRIORIDADES.includes(prioridad)) {
    return res.status(400).json({ mensaje: 'Elige una prioridad válida.' });
  }
  try {
    const id = await Solicitud.crear({
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      categoria,
      prioridad,
      usuario_id: req.usuario.id,
    });
    res.status(201).json({ id, mensaje: 'Solicitud registrada.' });
  } catch (err) {
    fallo(res, err);
  }
};

exports.cambiarEstado = async (req, res) => {
  const { estado } = req.body;
  if (!ESTADOS.includes(estado)) {
    return res.status(400).json({ mensaje: 'Estado no válido.' });
  }
  try {
    const filas = await Solicitud.cambiarEstado(req.params.id, estado);
    if (!filas) return res.status(404).json({ mensaje: 'La solicitud no existe.' });
    res.json({ mensaje: 'Estado actualizado.' });
  } catch (err) {
    fallo(res, err);
  }
};