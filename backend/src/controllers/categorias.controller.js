const Categoria = require('../models/categoria.model');
const { texto } = require('../utils/validar');

exports.listar = async (req, res) => res.json(await Categoria.listar());

exports.crear = async (req, res) => {
  const nombre = req.body?.nombre;
  if (!texto(nombre, 3, 50)) return res.status(400).json({ error: 'El nombre debe tener entre 3 y 50 caracteres' });
  try { res.status(201).json({ id: await Categoria.crear(nombre.trim()) }); }
  catch (e) { if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Esa categoría ya existe' }); throw e; }
};

exports.renombrar = async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const nombre = req.body?.nombre;
  if (!(await Categoria.buscarPorId(id))) return res.status(404).json({ error: 'Categoría no encontrada' });
  if (!texto(nombre, 3, 50)) return res.status(400).json({ error: 'El nombre debe tener entre 3 y 50 caracteres' });
  try { await Categoria.renombrar(id, nombre.trim()); res.json({ mensaje: 'Categoría actualizada' }); }
  catch (e) { if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Esa categoría ya existe' }); throw e; }
};

exports.eliminar = async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!(await Categoria.buscarPorId(id))) return res.status(404).json({ error: 'Categoría no encontrada' });
  try { await Categoria.eliminar(id); res.json({ mensaje: 'Categoría eliminada' }); }
  catch (e) {
    if (e.code === 'ER_ROW_IS_REFERENCED_2') return res.status(409).json({ error: 'No se puede eliminar: tiene solicitudes asociadas' });
    throw e;
  }
};