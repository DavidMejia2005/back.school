// src/routes/materias.js
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/materiasController');
const { authMiddleware, requireRol } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/',     ctrl.listar);
router.get('/:id',  ctrl.obtener);
router.post('/',    requireRol('admin', 'secretaria'), ctrl.crear);
router.put('/:id',  requireRol('admin', 'secretaria'), ctrl.actualizar);
router.delete('/:id', requireRol('admin'), ctrl.eliminar);

module.exports = router;
