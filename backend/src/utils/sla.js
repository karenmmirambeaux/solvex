const Tiempo = require('../models/tiempo.model');

const DEFECTO = { Urgente: 4, Alta: 24, Media: 72, Baja: 120 };
let OBJETIVO_HORAS = { ...DEFECTO };

const obtenerTiempos = () => ({ ...OBJETIVO_HORAS });
const establecerTiempos = (t) => { OBJETIVO_HORAS = { ...DEFECTO, ...t }; };

async function cargarTiempos() {
  try {
    const nuevo = {};
    for (const f of await Tiempo.listar()) {
      if (f.prioridad in DEFECTO && Number.isInteger(f.horas) && f.horas > 0) nuevo[f.prioridad] = f.horas;
    }
    establecerTiempos(nuevo);
  } catch (e) {
    console.error('No se pudieron cargar los tiempos objetivo; se usan los valores por defecto:', e.message);
    establecerTiempos({});
  }
  return obtenerTiempos();
}

function conTiempos(s) {
  const fin = s.resuelta_en ? new Date(s.resuelta_en) : new Date();
  const minutos = Math.max(0, Math.round((fin - new Date(s.creado_en)) / 60000));
  const objetivo = OBJETIVO_HORAS[s.prioridad] || 72;
  const cancelada = s.estado === 'Cancelada';
  const abierta = !['Resuelta', 'Cerrada', 'Cancelada'].includes(s.estado);
  return {
    ...s,
    minutos_atencion: minutos,
    objetivo_horas: objetivo,
    vencida: abierta && minutos > objetivo * 60,
    cumplio_objetivo: abierta || cancelada ? null : minutos <= objetivo * 60,
  };
}

module.exports = { DEFECTO, conTiempos, cargarTiempos, obtenerTiempos, establecerTiempos };
