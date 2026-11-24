const router = require('express').Router();
const c = require('../controllers/employees.controller');

router.get('/', c.listar);
router.get('/:id', c.detalle);
router.get('/:id/historial', c.historial);

module.exports = router;