require('dotenv').config();
const express = require('express');
const cors = require('cors');

if (!process.env.JWT_SECRET) {
  console.error('Falta JWT_SECRET en el archivo .env');
  process.exit(1);
}

const { noEncontrada, manejador } = require('./middlewares/errores');
const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/salud', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/solicitudes', require('./routes/solicitudes.routes'));
app.use('/api/categorias', require('./routes/categorias.routes'));
app.use('/api/usuarios', require('./routes/usuarios.routes'));
app.use('/api/reportes', require('./routes/reportes.routes'));
app.use('/api/notificaciones', require('./routes/notificaciones.routes'));
app.use('/api/auditoria', require('./routes/auditoria.routes'));
app.use('/api/perfil', require('./routes/perfil.routes'));
app.use('/api/buscar', require('./routes/buscar.routes'));
app.use('/api/tiempos', require('./routes/tiempos.routes'));

app.use(noEncontrada);
app.use(manejador);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Servidor SolveX corriendo en el puerto ${PORT}`);
  require('./utils/sla').cargarTiempos().then(() => require('./utils/vencidas').iniciar());
});