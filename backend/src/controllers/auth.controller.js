const jwt = require('jsonwebtoken');
const Usuario = require('../models/usuario.model');

exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ mensaje: 'Escribe tu correo y tu contraseña.' });
  }
  try {
    const usuario = await Usuario.buscarPorCredenciales(email.trim(), password);
    if (!usuario) {
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos.' });
    }
    const token = jwt.sign(
      { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );
    res.json({ usuario, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ mensaje: 'Error del servidor. Intenta de nuevo.' });
  }
};