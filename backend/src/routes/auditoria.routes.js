const router = require('express').Router();
const ah = require('../utils/asyncHandler');
const c = require('../controllers/auditoria.controller');
const { verificarToken, soloRol } = require('../middlewares/auth');

router.use(ah(verificarToken));
router.get('/', soloRol('administrador'), ah(c.listar));
router.get('/exportar.csv', soloRol('administrador'), ah(c.exportar));
module.exports = router;
