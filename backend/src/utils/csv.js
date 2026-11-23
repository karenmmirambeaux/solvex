const celda = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const fecha = (d) => (d ? new Date(d).toISOString().replace('T', ' ').slice(0, 19) : '');

function enviarCsv(res, nombre, cabecera, filas) {
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
  res.send('﻿' + [cabecera.map(celda).join(','), ...filas.map((f) => f.map(celda).join(','))].join('\r\n'));
}

module.exports = { celda, fecha, enviarCsv };
