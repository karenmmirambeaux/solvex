const fs = require('fs');
const path = require('path');
const Solicitud = require('../models/solicitud.model');
const Categoria = require('../models/categoria.model');
const Comentario = require('../models/comentario.model');
const Adjunto = require('../models/adjunto.model');
const Usuario = require('../models/usuario.model');
const flujo = require('../utils/flujo');
const { conTiempos } = require('../utils/sla');
const { texto } = require('../utils/validar');

exports.cargar = async (req, res, next) => {
  const id = parseInt(req.params.id, 10);
  const s = id ? await Solicitud.obtener(id) : null;
  if (!s || !flujo.puedeVer(req.usuario, s)) return res.status(404).json({ error: 'Solicitud no encontrada' });
  req.solicitud = s;
  next();
};

exports.listar = async (req, res) => {
  const pagina = Math.max(parseInt(req.query.pagina, 10) || 1, 1);
  const limite = Math.min(Math.max(parseInt(req.query.limite, 10) || 10, 1), 100);
  const { filas, total } = await Solicitud.listar(req.usuario, req.query, { pagina, limite });
  res.json({ datos: filas.map(conTiempos), total, pagina, paginas: Math.max(Math.ceil(total / limite), 1) });
};

exports.detalle = async (req, res) => {
  const s = req.solicitud;
  const [comentarios, adjuntos, historial] = await Promise.all([
    Comentario.listar(s.id), Adjunto.listar(s.id), Solicitud.historial(s.id),
  ]);
  res.json({
    solicitud: conTiempos(s),
    acciones: flujo.accionesPara(req.usuario, s),
    puede_asignar: flujo.puedeAsignar(req.usuario, s),
    puede_editar: flujo.puedeEditar(req.usuario, s),
    puede_comentar: s.estado !== 'Cerrada',
    comentarios, adjuntos, historial,
  });
};

exports.crear = async (req, res) => {
  const { titulo, descripcion, categoria_id, prioridad } = req.body || {};
  if (!texto(titulo, 5, 150)) return res.status(400).json({ error: 'El título debe tener entre 5 y 150 caracteres' });
  if (!texto(descripcion, 10, 2000)) return res.status(400).json({ error: 'La descripción debe tener entre 10 y 2000 caracteres' });
  if (!flujo.PRIORIDADES.includes(prioridad)) return res.status(400).json({ error: 'Prioridad no válida' });
  if (!(await Categoria.buscarPorId(parseInt(categoria_id, 10)))) return res.status(400).json({ error: 'Categoría no válida' });
  const id = await Solicitud.crear({
    titulo: titulo.trim(), descripcion: descripcion.trim(),
    categoria_id: parseInt(categoria_id, 10), prioridad, solicitante_id: req.usuario.id,
  });
  res.status(201).json({ id });
};

exports.editar = async (req, res) => {
  if (!flujo.puedeEditar(req.usuario, req.solicitud)) {
    return res.status(403).json({ error: 'Solo puedes editar tus solicitudes mientras estén pendientes' });
  }
  const { titulo, descripcion, categoria_id, prioridad } = req.body || {};
  if (!texto(titulo, 5, 150)) return res.status(400).json({ error: 'El título debe tener entre 5 y 150 caracteres' });
  if (!texto(descripcion, 10, 2000)) return res.status(400).json({ error: 'La descripción debe tener entre 10 y 2000 caracteres' });
  if (!flujo.PRIORIDADES.includes(prioridad)) return res.status(400).json({ error: 'Prioridad no válida' });
  const categoria = await Categoria.buscarPorId(parseInt(categoria_id, 10));
  if (!categoria) return res.status(400).json({ error: 'Categoría no válida' });

  const nuevos = { titulo: titulo.trim(), descripcion: descripcion.trim(), categoria_id: categoria.id, prioridad };
  const actual = req.solicitud;
  const cambios = [];
  if (nuevos.titulo !== actual.titulo) cambios.push('título');
  if (nuevos.descripcion !== actual.descripcion) cambios.push('descripción');
  if (nuevos.categoria_id !== actual.categoria_id) cambios.push('categoría');
  if (nuevos.prioridad !== actual.prioridad) cambios.push('prioridad');

  const ok = await Solicitud.editar(actual.id, nuevos);
  if (!ok) return res.status(409).json({ error: 'La solicitud ya cambió de estado y no se puede editar' });
  if (cambios.length) await Comentario.crear(actual.id, req.usuario.id, `Editó la solicitud (${cambios.join(', ')}).`);
  res.json({ mensaje: 'Solicitud actualizada' });
};

exports.cambiarEstado = async (req, res) => {
  const { estado } = req.body || {};
  if (!flujo.ESTADOS.includes(estado)) return res.status(400).json({ error: 'Estado no válido' });
  const v = flujo.puedeTransicion(req.usuario, req.solicitud, estado);
  if (!v.ok) return res.status(403).json({ error: v.motivo });
  const ok = await Solicitud.cambiarEstado(req.solicitud.id, req.solicitud.estado, estado, req.usuario.id);
  if (!ok) return res.status(409).json({ error: 'La solicitud cambió mientras la editabas. Recarga e inténtalo de nuevo' });
  res.json({ mensaje: 'Estado actualizado', estado });
};

exports.asignar = async (req, res) => {
  if (!flujo.puedeAsignar(req.usuario, req.solicitud)) {
    return res.status(403).json({ error: 'No puedes asignar esta solicitud en su estado actual' });
  }
  const tecnico = await Usuario.buscarPorId(parseInt(req.body?.tecnico_id, 10));
  if (!tecnico || tecnico.rol !== 'tecnico' || !tecnico.activo) {
    return res.status(400).json({ error: 'Debes elegir un técnico activo' });
  }
  const ok = await Solicitud.asignar(req.solicitud.id, req.solicitud.estado, tecnico.id, req.usuario.id);
  if (!ok) return res.status(409).json({ error: 'La solicitud cambió. Recarga e inténtalo de nuevo' });
  res.json({ mensaje: `Asignada a ${tecnico.nombre}` });
};

exports.comentar = async (req, res) => {
  if (req.solicitud.estado === 'Cerrada') return res.status(409).json({ error: 'La solicitud está cerrada' });
  const t = req.body?.texto;
  if (!texto(t, 1, 1000)) return res.status(400).json({ error: 'El comentario debe tener entre 1 y 1000 caracteres' });
  await Comentario.crear(req.solicitud.id, req.usuario.id, t.trim());
  res.status(201).json({ mensaje: 'Comentario agregado' });
};

exports.subirAdjunto = async (req, res) => {
  const archivo = req.file;
  if (!archivo) return res.status(400).json({ error: 'Selecciona un archivo' });
  if (req.solicitud.estado === 'Cerrada') {
    fs.unlink(archivo.path, () => {});
    return res.status(409).json({ error: 'La solicitud está cerrada' });
  }
  const nombre = Buffer.from(archivo.originalname, 'latin1').toString('utf8').slice(0, 150);
  await Adjunto.crear({
    solicitud_id: req.solicitud.id, usuario_id: req.usuario.id,
    nombre_archivo: nombre, ruta: archivo.filename, tamano: archivo.size,
  });
  res.status(201).json({ mensaje: 'Archivo adjuntado' });
};

exports.descargarAdjunto = async (req, res) => {
  const a = await Adjunto.obtener(parseInt(req.params.adjId, 10));
  if (!a || a.solicitud_id !== req.solicitud.id) return res.status(404).json({ error: 'Archivo no encontrado' });
  const ruta = path.join(__dirname, '..', '..', 'uploads', path.basename(a.ruta));
  if (!fs.existsSync(ruta)) return res.status(404).json({ error: 'El archivo ya no está disponible' });
  res.download(ruta, a.nombre_archivo);
};