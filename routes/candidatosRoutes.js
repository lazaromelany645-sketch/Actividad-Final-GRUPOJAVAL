const router = require('express').Router();
const c = require('../controllers/candidatosController');
router.get('/', c.listar);
router.get('/proceso/:procesoId', c.porProceso);
router.post('/', c.registrar);
router.put('/:id', c.actualizar);
router.delete('/:id', c.eliminar);
module.exports = router;
