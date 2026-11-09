exports.noEncontrada = (req, res) => res.status(404).json({ error: 'Ruta no encontrada' });

exports.manejador = (err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: 'El archivo supera 5 MB' });
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
};