const Reporte = require('../models/reporte.model');
const Solicitud = require('../models/solicitud.model');
const { conTiempos } = require('../utils/sla');
const { fecha, enviarCsv } = require('../utils/csv');

exports.resumen = async (req, res) => res.json(await Reporte.resumen(req.usuario));

exports.csv = async (req, res) => {
  const { filas } = await Solicitud.listar(req.usuario, req.query);
  const cab = ['ID', 'Título', 'Categoría', 'Prioridad', 'Estado', 'Solicitante', 'Responsable',
    'Creada', 'Resuelta', 'Minutos de atención', 'Objetivo (h)', 'Vencida'];
  const lineas = filas.map(conTiempos).map((s) => [
    s.id, s.titulo, s.categoria, s.prioridad, s.estado, s.solicitante, s.responsable || '',
    fecha(s.creado_en), fecha(s.resuelta_en), s.minutos_atencion, s.objetivo_horas, s.vencida ? 'Sí' : 'No',
  ]);
  enviarCsv(res, 'solvex_solicitudes.csv', cab, lineas);
};