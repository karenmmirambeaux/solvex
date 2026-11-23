const router = require('express').Router();
const ah = require('../utils/asyncHandler');
const c = require('../controllers/buscar.controller');
const { verificarToken } = require('../middlewares/auth');

router.use(ah(verificarToken));
router.get('/', ah(c.buscar));
module.exports = router;
