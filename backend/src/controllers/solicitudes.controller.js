const fs = require('fs');
const path = require('path');
const Solicitud = require('../models/solicitud.model');
const Categoria = require('../models/categoria.model');
const Comentario = require('../models/comentario.model');
const Adjunto = require('../models/adjunto.model');
const Usuario = require('../models/usuario.model');
const Notificacion = require('../models/notificacion.model');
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

const referencia = (s) => `#${s.id} "${s.titulo}"`;

async function notificar(req, destinatarios, tipo, mensaje) {
  try {
    await Notificacion.crear(destinatarios, { actorId: req.usuario.id, solicitudId: req.solicitud.id, tipo, mensaje });
  } catch (e) { console.error('No se pudo crear la notificación:', e.message); }
}

exports.listar = async (req, res) => {
  const pagina = Math.max(parseInt(req.query.pagina, 10) || 1, 1);
  const maximo = req.query.tablero === '1' ? 500 : 100;
  const limite = Math.min(Math.max(parseInt(req.query.limite, 10) || 10, 1), maximo);
  const { filas, total } = await Solicitud.listar(req.usuario, req.query, { pagina, limite });
  res.json({ datos: filas.map(conTiempos), total, pagina, paginas: Math.max(Math.ceil(total / limite), 1) });
};

const COMUNES = new Set(['para', 'como', 'desde', 'esta', 'este', 'estos', 'estas', 'tiene', 'tengo', 'pero', 'cuando',
  'donde', 'sobre', 'entre', 'porque', 'hace', 'todo', 'todos', 'nada', 'mucho', 'muy', 'hola', 'favor', 'puede', 'pueden']);

exports.sugerencias = async (req, res) => {
  const q = req.query.q;
  if (typeof q !== 'string' || q.length > 300) return res.status(400).json({ error: 'Búsqueda no válida' });
  const palabras = [...new Set((q.toLowerCase().match(/\p{L}{4,}/gu) || []).filter((p) => !COMUNES.has(p)))].slice(0, 8);
  if (!palabras.length) return res.json([]);
  res.json(await Solicitud.sugerencias(req.usuario, palabras));
};

exports.detalle = async (req, res) => {
  const s = req.solicitud;
  const [comentarios, adjuntos, historial] = await Promise.all([
    Comentario.listar(s.id, flujo.veInternos(req.usuario)), Adjunto.listar(s.id), Solicitud.historial(s.id),
  ]);
  res.json({
    solicitud: conTiempos(s),
    acciones: flujo.accionesPara(req.usuario, s),
    puede_asignar: flujo.puedeAsignar(req.usuario, s),
    puede_editar: flujo.puedeEditar(req.usuario, s),
    puede_comentar: flujo.puedeComentar(s),
    puede_nota_interna: flujo.veInternos(req.usuario),
    puede_etiquetar: flujo.puedeEtiquetar(req.usuario, s),
    puede_calificar: flujo.puedeCalificar(req.usuario, s),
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
  const s = req.solicitud;
  const ref = referencia(s);
  if (estado === 'Resuelta') await notificar(req, [s.solicitante_id], 'resuelta', `Tu solicitud ${ref} fue marcada como resuelta`);
  else if (estado === 'Cerrada') await notificar(req, [s.responsable_id], 'cerrada', `La solicitud ${ref} fue cerrada`);
  else if (estado === 'Cancelada') await notificar(req, [s.responsable_id], 'cancelada', `La solicitud ${ref} fue cancelada`);
  else if (estado === 'En proceso' && ['Resuelta', 'Cerrada'].includes(s.estado)) {
    await notificar(req, [s.responsable_id], 'reabierta', `La solicitud ${ref} fue reabierta`);
  }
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
  await asignarA(req, res, tecnico);
};

async function asignarA(req, res, tecnico, automatica = false) {
  const s = req.solicitud;
  if (tecnico.id === s.responsable_id) return res.status(400).json({ error: 'La solicitud ya está asignada a ese técnico' });
  const comentario = s.responsable_id ? `Reasignó la solicitud de ${s.responsable} a ${tecnico.nombre}.` : null;
  const ok = await Solicitud.asignar(s.id, s.estado, s.responsable_id, tecnico.id, req.usuario.id, comentario);
  if (!ok) return res.status(409).json({ error: 'La solicitud cambió. Recarga e inténtalo de nuevo' });
  const ref = referencia(s);
  if (s.responsable_id) {
    await notificar(req, [tecnico.id], 'reasignada', `Se te reasignó la solicitud ${ref}`);
    await notificar(req, [s.responsable_id], 'reasignada', `La solicitud ${ref} fue reasignada a ${tecnico.nombre}`);
  } else {
    await notificar(req, [tecnico.id], 'asignada', `Se te asignó la solicitud ${ref}`);
  }
  const accion = s.responsable_id ? 'Reasignada' : 'Asignada';
  res.json({ mensaje: `${accion}${automatica ? ' automáticamente' : ''} a ${tecnico.nombre}`, tecnico: { id: tecnico.id, nombre: tecnico.nombre } });
}

exports.asignarAuto = async (req, res) => {
  if (!flujo.puedeAsignar(req.usuario, req.solicitud) || req.solicitud.estado !== 'Pendiente') {
    return res.status(409).json({ error: 'Solo se pueden asignar automáticamente las solicitudes pendientes' });
  }
  const tecnico = await Usuario.menosCargado();
  if (!tecnico) return res.status(409).json({ error: 'No hay técnicos activos disponibles' });
  await asignarA(req, res, tecnico, true);
};

exports.comentar = async (req, res) => {
  if (!flujo.puedeComentar(req.solicitud)) return res.status(409).json({ error: `La solicitud está ${req.solicitud.estado.toLowerCase()}` });
  const t = req.body?.texto;
  const interno = req.body?.interno ?? false;
  if (!texto(t, 1, 1000)) return res.status(400).json({ error: 'El comentario debe tener entre 1 y 1000 caracteres' });
  if (typeof interno !== 'boolean') return res.status(400).json({ error: 'Valor de nota interna no válido' });
  if (interno && !flujo.veInternos(req.usuario)) return res.status(403).json({ error: 'No puedes crear notas internas' });
  await Comentario.crear(req.solicitud.id, req.usuario.id, t.trim(), interno);
  const s = req.solicitud;
  const candidatos = await Solicitud.mencionables(s, interno);
  const mencionados = [];
  let resto = t;
  for (const u of [...candidatos].sort((a, b) => b.nombre.length - a.nombre.length)) {
    const patron = new RegExp(`@${escaparRegex(u.nombre)}(?![\\p{L}\\p{N}])`, 'giu');
    if (!patron.test(resto)) continue;
    resto = resto.replace(patron, ' ');
    if (u.id !== req.usuario.id) mencionados.push(u.id);
  }
  if (mencionados.length) {
    await notificar(req, mencionados, 'mencion', `${req.usuario.nombre} te mencionó en la solicitud ${referencia(s)}`);
  }
  if (!interno) {
    const destino = req.usuario.id === s.solicitante_id ? s.responsable_id : s.solicitante_id;
    if (!mencionados.includes(destino)) {
      await notificar(req, [destino], 'comentario', `${req.usuario.nombre} comentó en la solicitud ${referencia(s)}`);
    }
  }
  res.status(201).json({ mensaje: 'Comentario agregado' });
};

const escaparRegex = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.mencionables = async (req, res) => {
  const { interno } = req.query;
  if (interno !== undefined && interno !== '0' && interno !== '1') return res.status(400).json({ error: 'Parámetro no válido' });
  const lista = await Solicitud.mencionables(req.solicitud, interno === '1' && flujo.veInternos(req.usuario));
  res.json(lista.filter((u) => u.id !== req.usuario.id).map(({ id, nombre }) => ({ id, nombre })));
};

exports.subirAdjunto = async (req, res) => {
  const archivo = req.file;
  if (!archivo) return res.status(400).json({ error: 'Selecciona un archivo' });
  if (!flujo.puedeComentar(req.solicitud)) {
    fs.unlink(archivo.path, () => {});
    return res.status(409).json({ error: `La solicitud está ${req.solicitud.estado.toLowerCase()}` });
  }
  const nombre = Buffer.from(archivo.originalname, 'latin1').toString('utf8').slice(0, 150);
  await Adjunto.crear({
    solicitud_id: req.solicitud.id, usuario_id: req.usuario.id,
    nombre_archivo: nombre, ruta: archivo.filename, tamano: archivo.size,
  });
  res.status(201).json({ mensaje: 'Archivo adjuntado' });
};

const ETIQUETA = /^[\p{Ll}\p{N}][\p{Ll}\p{N} _-]*$/u;

exports.etiquetar = async (req, res) => {
  if (!flujo.puedeEtiquetar(req.usuario, req.solicitud)) {
    return res.status(403).json({ error: 'No puedes editar las etiquetas de esta solicitud' });
  }
  const entrada = req.body?.etiquetas;
  if (typeof entrada !== 'string' || entrada.length > 200) return res.status(400).json({ error: 'Etiquetas no válidas' });
  const lista = [...new Set(entrada.split(',').map((e) => e.trim().toLowerCase()).filter(Boolean))];
  if (lista.length > 5) return res.status(400).json({ error: 'Máximo 5 etiquetas' });
  const mala = lista.find((e) => e.length < 2 || e.length > 20 || !ETIQUETA.test(e));
  if (mala) return res.status(400).json({ error: `Etiqueta no válida: "${mala}". Usa de 2 a 20 caracteres (letras, números, espacio, - o _)` });
  const valor = lista.length ? lista.join(',') : null;
  await Solicitud.etiquetar(req.solicitud.id, valor);
  res.json({ mensaje: 'Etiquetas actualizadas', etiquetas: valor });
};

exports.calificar = async (req, res) => {
  if (!flujo.puedeCalificar(req.usuario, req.solicitud)) {
    return res.status(403).json({ error: 'Solo el solicitante puede calificar una vez la solicitud cerrada' });
  }
  const { calificacion, comentario } = req.body || {};
  if (!Number.isInteger(calificacion) || calificacion < 1 || calificacion > 5) {
    return res.status(400).json({ error: 'La calificación debe ser de 1 a 5 estrellas' });
  }
  if (comentario != null && (typeof comentario !== 'string' || comentario.trim().length > 300)) {
    return res.status(400).json({ error: 'El comentario de la calificación admite máximo 300 caracteres' });
  }
  const ok = await Solicitud.calificar(req.solicitud.id, calificacion, comentario?.trim() || null);
  if (!ok) return res.status(409).json({ error: 'La solicitud ya fue calificada o cambió de estado' });
  res.status(201).json({ mensaje: 'Gracias por tu calificación' });
};

exports.descargarAdjunto = async (req, res) => {
  const a = await Adjunto.obtener(parseInt(req.params.adjId, 10));
  if (!a || a.solicitud_id !== req.solicitud.id) return res.status(404).json({ error: 'Archivo no encontrado' });
  const ruta = path.join(__dirname, '..', '..', 'uploads', path.basename(a.ruta));
  if (!fs.existsSync(ruta)) return res.status(404).json({ error: 'El archivo ya no está disponible' });
  res.download(ruta, a.nombre_archivo);
};