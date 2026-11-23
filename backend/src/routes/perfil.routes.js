const router = require('express').Router();
const ah = require('../utils/asyncHandler');
const c = require('../controllers/perfil.controller');
const { verificarToken } = require('../middlewares/auth');

router.use(ah(verificarToken));
router.get('/', ah(c.obtener));
router.patch('/', ah(c.actualizar));
router.patch('/clave', ah(c.cambiarClave));
module.exports = router;
