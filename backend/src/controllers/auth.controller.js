const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const Usuario = require('../models/usuario.model');
const Recuperacion = require('../models/recuperacion.model');
const correo = require('../utils/correo');
const limite = require('../middlewares/limite');
const { texto, email: emailValido } = require('../utils/validar');

function coincide(password, guardado) {
  if (guardado.startsWith('$2')) return bcrypt.compare(password, guardado);
  const sha = crypto.createHash('sha256').update(password).digest('hex');
  const a = Buffer.from(sha), b = Buffer.from(guardado);
  return Promise.resolve(a.length === b.length && crypto.timingSafeEqual(a, b));
}

const firmar = (u) => jwt.sign({ id: u.id, nombre: u.nombre, rol: u.rol }, process.env.JWT_SECRET, { expiresIn: '8h' });

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!emailValido(email) || typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'Correo y contraseña son obligatorios' });
  }
  const clave = `${req.ip}|${email.toLowerCase()}`;
  if (limite.bloqueado(clave)) {
    return res.status(429).json({ error: 'Demasiados intentos. Espera 15 minutos e inténtalo de nuevo' });
  }
  const u = await Usuario.buscarPorEmail(email);
  if (!u || !u.activo || !(await coincide(password, u.password))) {
    limite.fallo(clave);
    return res.status(401).json({ error: 'Credenciales incorrectas' });
  }
  limite.exito(clave);
  if (!u.password.startsWith('$2')) await Usuario.actualizarPassword(u.id, await bcrypt.hash(password, 10));
  res.json({ token: firmar(u), usuario: { id: u.id, nombre: u.nombre, rol: u.rol } });
};

exports.registro = async (req, res) => {
  const { nombre, email, password } = req.body || {};
  if (!texto(nombre, 3, 100)) return res.status(400).json({ error: 'El nombre debe tener al menos 3 caracteres' });
  if (!emailValido(email)) return res.status(400).json({ error: 'Correo no válido' });
  if (!texto(password, 8, 72)) return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
  if (await Usuario.buscarPorEmail(email.trim())) return res.status(409).json({ error: 'Ese correo ya está registrado' });
  const id = await Usuario.crear({
    nombre: nombre.trim(), email: email.trim(), password: await bcrypt.hash(password, 10), rol: 'empleado',
  });
  const u = { id, nombre: nombre.trim(), rol: 'empleado' };
  res.status(201).json({ token: firmar(u), usuario: u });
};

const sha256 = (t) => crypto.createHash('sha256').update(t).digest('hex');
const DEMASIADOS = 'Demasiados intentos. Espera 15 minutos e inténtalo de nuevo';
const ENLACE_INVALIDO = 'El enlace no es válido o ya venció. Solicita uno nuevo';

exports.olvide = async (req, res) => {
  const { email } = req.body || {};
  if (!emailValido(email)) return res.status(400).json({ error: 'Correo no válido' });
  const clave = `olvide|${req.ip}`;
  if (limite.bloqueado(clave)) return res.status(429).json({ error: DEMASIADOS });
  limite.fallo(clave);
  const u = await Usuario.buscarPorEmail(email.trim());
  if (u && u.activo) {
    const token = crypto.randomBytes(32).toString('hex');
    await Recuperacion.crear(u.id, sha256(token));
    const base = (process.env.APP_URL || 'http://localhost:5173').replace(/\/+$/, '');
    correo.enviarRecuperacion(u.email, u.nombre, `${base}/#restablecer=${token}`)
      .catch((e) => console.error('No se pudo enviar el correo de recuperación:', e.message));
  }
  res.json({ mensaje: 'Si el correo pertenece a una cuenta activa, recibirás un enlace para restablecer tu contraseña.' });
};

exports.restablecer = async (req, res) => {
  const { token, password } = req.body || {};
  const clave = `restablecer|${req.ip}`;
  if (limite.bloqueado(clave)) return res.status(429).json({ error: DEMASIADOS });
  if (!texto(password, 8, 72)) return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
  const r = typeof token === 'string' && /^[a-f0-9]{64}$/.test(token) ? await Recuperacion.buscarVigente(sha256(token)) : null;
  if (!r || !r.activo || !(await Recuperacion.usar(r.id, r.usuario_id, await bcrypt.hash(password, 10)))) {
    limite.fallo(clave);
    return res.status(400).json({ error: ENLACE_INVALIDO });
  }
  limite.exito(clave);
  res.json({ mensaje: 'Contraseña actualizada. Ya puedes iniciar sesión' });
};

exports.yo = (req, res) => res.json({ usuario: req.usuario });