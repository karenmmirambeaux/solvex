const router = require('express').Router();
const ah = require('../utils/asyncHandler');
const { login, registro, yo } = require('../controllers/auth.controller');
const { verificarToken } = require('../middlewares/auth');

router.post('/login', ah(login));
router.post('/registro', ah(registro));
router.get('/yo', ah(verificarToken), yo);
module.exports = router;