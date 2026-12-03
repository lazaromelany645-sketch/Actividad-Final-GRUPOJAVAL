const router = require('express').Router();
const c = require('../controllers/resultadosController');
router.get('/', c.todos);
router.get('/:procesoId', c.porProceso);
module.exports = router;
