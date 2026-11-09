const OBJETIVO_HORAS = { Urgente: 4, Alta: 24, Media: 72, Baja: 120 };

function conTiempos(s) {
  const fin = s.resuelta_en ? new Date(s.resuelta_en) : new Date();
  const minutos = Math.max(0, Math.round((fin - new Date(s.creado_en)) / 60000));
  const objetivo = OBJETIVO_HORAS[s.prioridad] || 72;
  const abierta = !['Resuelta', 'Cerrada'].includes(s.estado);
  return {
    ...s,
    minutos_atencion: minutos,
    objetivo_horas: objetivo,
    vencida: abierta && minutos > objetivo * 60,
    cumplio_objetivo: abierta ? null : minutos <= objetivo * 60,
  };
}

module.exports = { OBJETIVO_HORAS, conTiempos };