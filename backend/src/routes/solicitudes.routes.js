const router = require('express').Router();
const ah = require('../utils/asyncHandler');
const c = require('../controllers/solicitudes.controller');
const subida = require('../middlewares/subida');
const { verificarToken, soloRol } = require('../middlewares/auth');

router.use(ah(verificarToken));

router.get('/', ah(c.listar));
router.post('/', soloRol('empleado'), ah(c.crear));

router.get('/:id', ah(c.cargar), ah(c.detalle));
router.patch('/:id', soloRol('empleado'), ah(c.cargar), ah(c.editar));
router.patch('/:id/estado', ah(c.cargar), ah(c.cambiarEstado));
router.patch('/:id/asignar', soloRol('encargado', 'administrador'), ah(c.cargar), ah(c.asignar));
router.post('/:id/comentarios', ah(c.cargar), ah(c.comentar));
router.post('/:id/adjuntos', ah(c.cargar), subida, ah(c.subirAdjunto));
router.get('/:id/adjuntos/:adjId', ah(c.cargar), ah(c.descargarAdjunto));

module.exports = router;