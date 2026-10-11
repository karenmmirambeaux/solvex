const router = require('express').Router();
const c = require('../controllers/solicitudes.controller');
const { verificarToken, soloRol } = require('../middlewares/auth');

router.use(verificarToken);

router.get('/', c.listar);
router.get('/resumen', c.resumen);
router.post('/', soloRol('empleado'), c.crear);
router.patch('/:id/estado', soloRol('administrador'), c.cambiarEstado);

module.exports = router;