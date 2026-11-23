const nodemailer = require('nodemailer');

let transporte = null;

function obtenerTransporte() {
  if (!transporte) {
    const puerto = parseInt(process.env.SMTP_PORT, 10) || 587;
    transporte = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: puerto,
      secure: puerto === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  }
  return transporte;
}

const escapar = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

exports.enviarRecuperacion = async (para, nombre, enlace) => {
  if (!process.env.SMTP_HOST) {
    console.log(`[SolveX] Enlace de recuperación para ${para}: ${enlace}`);
    return;
  }
  await obtenerTransporte().sendMail({
    from: `"SolveX" <${process.env.SMTP_USER || 'no-reply@solvex.local'}>`,
    to: para,
    subject: 'Restablece tu contraseña de SolveX',
    text: `Hola ${nombre}:\n\nRecibimos una solicitud para restablecer tu contraseña. Abre este enlace (vence en 30 minutos):\n${enlace}\n\nSi no fuiste tú, ignora este correo.`,
    html: `<p>Hola ${escapar(nombre)}:</p><p>Recibimos una solicitud para restablecer tu contraseña. El enlace vence en 30 minutos.</p><p><a href="${escapar(enlace)}">Restablecer contraseña</a></p><p>Si no fuiste tú, ignora este correo.</p>`,
  });
};
