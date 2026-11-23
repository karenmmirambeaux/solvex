const Tiempo = require('../models/tiempo.model');
const Auditoria = require('../models/auditoria.model');
const { obtenerTiempos, establecerTiempos } = require('../utils/sla');

const ORDEN = ['Urgente', 'Alta', 'Media', 'Baja'];
const lista = (t) => ORDEN.map((prioridad) => ({ prioridad, horas: t[prioridad] }));
const resumen = (t) => ORDEN.map((p) => `${p} ${t[p]} h`).join(', ');

exports.obtener = (req, res) => res.json(lista(obtenerTiempos()));

exports.guardar = async (req, res) => {
  const cuerpo = req.body || {};
  const nuevo = {};
  for (const p of ORDEN) {
    const h = cuerpo[p];
    if (!Number.isInteger(h) || h < 1 || h > 720) {
      return res.status(400).json({ error: `Las horas de ${p} deben ser un número entero entre 1 y 720` });
    }
    nuevo[p] = h;
  }
  if (!(nuevo.Urgente <= nuevo.Alta && nuevo.Alta <= nuevo.Media && nuevo.Media <= nuevo.Baja)) {
    return res.status(400).json({ error: 'Los tiempos deben cumplir Urgente ≤ Alta ≤ Media ≤ Baja' });
  }
  const antes = obtenerTiempos();
  await Tiempo.guardar(nuevo);
  establecerTiempos(nuevo);
  await Auditoria.registrar(req.usuario.id, 'cambiar_tiempos', `Antes: ${resumen(antes)}. Después: ${resumen(nuevo)}`);
  res.json({ mensaje: 'Tiempos objetivo actualizados', tiempos: lista(nuevo) });
};
