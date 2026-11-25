const router = require('express').Router();
const c = require('../controllers/departments.controller');

router.get('/', c.listar);
router.get('/:dept_no/employees', c.empleados);

module.exports = router;