const router = require('express').Router();
const ah = require('../utils/asyncHandler');
const { login, registro, yo, olvide, restablecer } = require('../controllers/auth.controller');
const { verificarToken } = require('../middlewares/auth');

router.post('/login', ah(login));
router.post('/registro', ah(registro));
router.post('/olvide', ah(olvide));
router.post('/restablecer', ah(restablecer));
router.get('/yo', ah(verificarToken), yo);
module.exports = router;