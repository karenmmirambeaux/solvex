const db = require('../config/db');

exports.listar = async () => (await db.query('SELECT prioridad, horas FROM tiempos_objetivo'))[0];

exports.guardar = (tiempos) =>
  db.query(
    'INSERT INTO tiempos_objetivo (prioridad, horas) VALUES ? ON DUPLICATE KEY UPDATE horas = VALUES(horas)',
    [Object.entries(tiempos)]);
