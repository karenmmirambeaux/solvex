const intentos = new Map();
const MAX = 5, VENTANA = 15 * 60 * 1000;

exports.bloqueado = (clave) => {
  const r = intentos.get(clave);
  if (!r) return false;
  if (Date.now() - r.desde > VENTANA) { intentos.delete(clave); return false; }
  return r.n >= MAX;
};
exports.fallo = (clave) => {
  const r = intentos.get(clave);
  if (!r || Date.now() - r.desde > VENTANA) intentos.set(clave, { n: 1, desde: Date.now() });
  else r.n++;
};
exports.exito = (clave) => intentos.delete(clave);