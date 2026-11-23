const Auditoria = require('../models/auditoria.model');
const { fecha, enviarCsv } = require('../utils/csv');

const ACCIONES = {
  crear_usuario: 'Crear usuario',
  cambiar_rol: 'Cambiar rol',
  activar_usuario: 'Activar usuario',
  desactivar_usuario: 'Desactivar usuario',
  cambiar_contrasena: 'Cambiar contraseña',
  cambiar_clave_propia: 'Cambiar contraseña propia',
  crear_categoria: 'Crear categoría',
  renombrar_categoria: 'Renombrar categoría',
  eliminar_categoria: 'Eliminar categoría',
  cambiar_tiempos: 'Cambiar tiempos objetivo',
};

const fechaValida = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
  && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;

exports.exportar = async (req, res) => {
  const { desde, hasta } = req.query;
  if (desde !== undefined && desde !== '' && !fechaValida(desde)) return res.status(400).json({ error: 'Fecha "desde" no válida' });
  if (hasta !== undefined && hasta !== '' && !fechaValida(hasta)) return res.status(400).json({ error: 'Fecha "hasta" no válida' });
  if (desde && hasta && desde > hasta) return res.status(400).json({ error: 'La fecha "desde" no puede ser posterior a "hasta"' });
  const filas = await Auditoria.exportar({ desde: desde || null, hasta: hasta || null });
  enviarCsv(res, 'solvex_auditoria.csv', ['Fecha', 'Usuario', 'Acción', 'Detalle'],
    filas.map((a) => [fecha(a.creado_en), a.usuario, ACCIONES[a.accion] || a.accion, a.detalle]));
};

exports.listar = async (req, res) => {
  const pagina = Math.max(parseInt(req.query.pagina, 10) || 1, 1);
  const limite = 20;
  const { datos, total } = await Auditoria.listar({ pagina, limite });
  res.json({ datos, total, pagina, paginas: Math.max(Math.ceil(total / limite), 1) });
};
