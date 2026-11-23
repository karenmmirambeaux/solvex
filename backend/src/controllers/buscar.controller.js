const Solicitud = require('../models/solicitud.model');
const Usuario = require('../models/usuario.model');

exports.buscar = async (req, res) => {
  const q = req.query.q;
  if (typeof q !== 'string' || q.trim().length < 2 || q.length > 100) {
    return res.status(400).json({ error: 'Escribe entre 2 y 100 caracteres' });
  }
  const t = q.trim();
  const gestion = ['encargado', 'administrador'].includes(req.usuario.rol);
  const [solicitudes, usuarios] = await Promise.all([
    Solicitud.buscar(req.usuario, t),
    gestion ? Usuario.buscar(t) : [],
  ]);
  res.json({ solicitudes, usuarios });
};
