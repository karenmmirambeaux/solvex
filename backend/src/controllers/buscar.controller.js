const Solicitud = require('../models/solicitud.model');
const Usuario = require('../models/usuario.model');

const ROLES_BUSCAN_USUARIOS = ['encargado', 'administrador'];

exports.buscar = async (req, res) => {
  const q = req.query.q;
  if (typeof q !== 'string' || q.trim().length < 2 || q.length > 100) {
    return res.status(400).json({ error: 'Escribe entre 2 y 100 caracteres' });
  }
  const t = q.trim();
  // Rol e id salen de req.usuario, que verificarToken carga desde la base de datos a partir del token.
  const buscaUsuarios = ROLES_BUSCAN_USUARIOS.includes(req.usuario.rol);
  const [solicitudes, usuarios] = await Promise.all([
    Solicitud.buscar(req.usuario, t),
    buscaUsuarios ? Usuario.buscar(t) : Promise.resolve([]),
  ]);
  res.json({ solicitudes, usuarios });
};
