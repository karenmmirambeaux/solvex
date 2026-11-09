const texto = (v, min, max) => typeof v === 'string' && v.trim().length >= min && v.trim().length <= max;
const email = (v) => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 120;
module.exports = { texto, email };
