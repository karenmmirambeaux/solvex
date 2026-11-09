const router = require('express').Router();
const ah = require('../utils/asyncHandler');
const c = require('../controllers/usuarios.controller');
const { verificarToken, soloRol } = require('../middlewares/auth');

router.use(ah(verificarToken));
router.get('/tecnicos', soloRol('encargado', 'administrador'), ah(c.tecnicos));

router.use(soloRol('administrador'));
router.get('/', ah(c.listar));
router.post('/', ah(c.crear));
router.patch('/:id', ah(c.actualizar));
router.post('/:id/password', ah(c.restablecerPassword));
module.exports = router;