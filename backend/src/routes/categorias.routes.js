const router = require('express').Router();
const ah = require('../utils/asyncHandler');
const c = require('../controllers/categorias.controller');
const { verificarToken, soloRol } = require('../middlewares/auth');

router.use(ah(verificarToken));
router.get('/', ah(c.listar));
router.post('/', soloRol('administrador'), ah(c.crear));
router.patch('/:id', soloRol('administrador'), ah(c.renombrar));
router.delete('/:id', soloRol('administrador'), ah(c.eliminar));
module.exports = router;