const Categoria = require('../models/categoria.model');
const Auditoria = require('../models/auditoria.model');
const { texto } = require('../utils/validar');

exports.listar = async (req, res) => res.json(await Categoria.listar());

exports.crear = async (req, res) => {
  const nombre = req.body?.nombre;
  if (!texto(nombre, 3, 50)) return res.status(400).json({ error: 'El nombre debe tener entre 3 y 50 caracteres' });
  try {
    const id = await Categoria.crear(nombre.trim());
    await Auditoria.registrar(req.usuario.id, 'crear_categoria', `Creó la categoría "${nombre.trim()}"`);
    res.status(201).json({ id });
  }
  catch (e) { if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Esa categoría ya existe' }); throw e; }
};

exports.renombrar = async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const nombre = req.body?.nombre;
  const actual = await Categoria.buscarPorId(id);
  if (!actual) return res.status(404).json({ error: 'Categoría no encontrada' });
  if (!texto(nombre, 3, 50)) return res.status(400).json({ error: 'El nombre debe tener entre 3 y 50 caracteres' });
  try {
    await Categoria.renombrar(id, nombre.trim());
    if (actual.nombre !== nombre.trim()) {
      await Auditoria.registrar(req.usuario.id, 'renombrar_categoria', `Renombró la categoría "${actual.nombre}" a "${nombre.trim()}"`);
    }
    res.json({ mensaje: 'Categoría actualizada' });
  }
  catch (e) { if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Esa categoría ya existe' }); throw e; }
};

exports.eliminar = async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const actual = await Categoria.buscarPorId(id);
  if (!actual) return res.status(404).json({ error: 'Categoría no encontrada' });
  try {
    await Categoria.eliminar(id);
    await Auditoria.registrar(req.usuario.id, 'eliminar_categoria', `Eliminó la categoría "${actual.nombre}"`);
    res.json({ mensaje: 'Categoría eliminada' });
  }
  catch (e) {
    if (e.code === 'ER_ROW_IS_REFERENCED_2') return res.status(409).json({ error: 'No se puede eliminar: tiene solicitudes asociadas' });
    throw e;
  }
};