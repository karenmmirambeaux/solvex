const router = require('express').Router();
const ah = require('../utils/asyncHandler');
const c = require('../controllers/notificaciones.controller');
const { verificarToken } = require('../middlewares/auth');

router.use(ah(verificarToken));
router.get('/', ah(c.listar));
router.patch('/leer-todas', ah(c.leerTodas));
router.patch('/:id/leida', ah(c.leida));
module.exports = router;
