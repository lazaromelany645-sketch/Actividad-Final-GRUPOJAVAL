const router = require('express').Router();
const c = require('../controllers/votosController');
router.post('/validar', c.validarDNI);
router.post('/', c.registrar);
module.exports = router;
