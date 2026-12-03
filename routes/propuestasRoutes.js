const router = require('express').Router();
const c = require('../controllers/propuestasController');
router.get('/', c.listar);
router.get('/candidato/:candidatoId', c.porCandidato);
router.post('/', c.registrar);
router.put('/:id', c.actualizar);
router.delete('/:id', c.eliminar);
module.exports = router;
