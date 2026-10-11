const db = require('../config/db');

exports.buscarPorCredenciales = async (email, password) => {
  const [filas] = await db.query(
    'SELECT id, nombre, email, rol FROM usuarios WHERE email = ? AND password = SHA2(?, 256)',
    [email, password]
  );
  return filas[0];
};