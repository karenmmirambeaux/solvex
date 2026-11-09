const Reporte = require('../models/reporte.model');
const Solicitud = require('../models/solicitud.model');
const { conTiempos } = require('../utils/sla');

exports.resumen = async (req, res) => res.json(await Reporte.resumen(req.usuario));

exports.csv = async (req, res) => {
  const { filas } = await Solicitud.listar(req.usuario, req.query);
  const celda = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const fecha = (d) => (d ? new Date(d).toISOString().replace('T', ' ').slice(0, 19) : '');
  const cab = ['ID', 'Título', 'Categoría', 'Prioridad', 'Estado', 'Solicitante', 'Responsable',
    'Creada', 'Resuelta', 'Minutos de atención', 'Objetivo (h)', 'Vencida'];
  const lineas = filas.map(conTiempos).map((s) => [
    s.id, s.titulo, s.categoria, s.prioridad, s.estado, s.solicitante, s.responsable || '',
    fecha(s.creado_en), fecha(s.resuelta_en), s.minutos_atencion, s.objetivo_horas, s.vencida ? 'Sí' : 'No',
  ].map(celda).join(','));
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="solvex_solicitudes.csv"');
  res.send('\uFEFF' + [cab.map(celda).join(','), ...lineas].join('\r\n'));
};