const router = require('express').Router();
const ah = require('../utils/asyncHandler');
const c = require('../controllers/reportes.controller');
const { verificarToken, soloRol } = require('../middlewares/auth');

router.use(ah(verificarToken));
router.get('/resumen', ah(c.resumen));
router.get('/solicitudes.csv', soloRol('encargado', 'administrador'), ah(c.csv));
module.exports = router;