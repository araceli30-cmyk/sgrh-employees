const router = require('express').Router();
const c = require('../controllers/dashboard.controller');

router.get('/resumen', c.resumen);

module.exports = router;