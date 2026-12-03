const router = require('express').Router();
const c = require('../controllers/personasController');
router.get('/', c.listar);
router.get('/:id', c.buscar);
router.post('/', c.registrar);
router.put('/:id', c.actualizar);
router.delete('/:id', c.eliminar);
module.exports = router;
