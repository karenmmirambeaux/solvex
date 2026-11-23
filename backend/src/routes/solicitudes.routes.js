const router = require('express').Router();
const ah = require('../utils/asyncHandler');
const c = require('../controllers/solicitudes.controller');
const subida = require('../middlewares/subida');
const { verificarToken, soloRol } = require('../middlewares/auth');

router.use(ah(verificarToken));

router.get('/', ah(c.listar));
router.get('/sugerencias', ah(c.sugerencias));
router.post('/', soloRol('empleado'), ah(c.crear));

router.get('/:id', ah(c.cargar), ah(c.detalle));
router.patch('/:id', soloRol('empleado'), ah(c.cargar), ah(c.editar));
router.patch('/:id/estado', ah(c.cargar), ah(c.cambiarEstado));
router.patch('/:id/asignar', soloRol('encargado', 'administrador'), ah(c.cargar), ah(c.asignar));
router.patch('/:id/asignar-auto', soloRol('encargado', 'administrador'), ah(c.cargar), ah(c.asignarAuto));
router.patch('/:id/etiquetas', soloRol('encargado', 'tecnico', 'administrador'), ah(c.cargar), ah(c.etiquetar));
router.post('/:id/calificacion', soloRol('empleado'), ah(c.cargar), ah(c.calificar));
router.get('/:id/mencionables', ah(c.cargar), ah(c.mencionables));
router.post('/:id/comentarios', ah(c.cargar), ah(c.comentar));
router.post('/:id/adjuntos', ah(c.cargar), subida, ah(c.subirAdjunto));
router.get('/:id/adjuntos/:adjId', ah(c.cargar), ah(c.descargarAdjunto));

module.exports = router;