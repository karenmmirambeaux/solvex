const router = require('express').Router();
const ah = require('../utils/asyncHandler');
const c = require('../controllers/tiempos.controller');
const { verificarToken, soloRol } = require('../middlewares/auth');

router.use(ah(verificarToken));
router.get('/', soloRol('encargado', 'administrador'), c.obtener);
router.put('/', soloRol('administrador'), ah(c.guardar));
module.exports = router;
