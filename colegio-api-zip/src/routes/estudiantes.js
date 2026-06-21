// src/routes/estudiantes.js
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/estudiantesController');
const { authMiddleware, requireRol } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/',                requireRol('admin','secretaria','docente'), ctrl.listar);
router.get('/:id',              requireRol('admin','secretaria','docente'), ctrl.obtener);
router.get('/:id/notas',        requireRol('admin','secretaria','docente'), ctrl.notas);
router.post('/',                requireRol('admin','secretaria'), ctrl.crear);
router.post('/:id/notas',       requireRol('admin','secretaria','docente'), ctrl.agregarNota);
router.put('/:id',              requireRol('admin','secretaria'), ctrl.actualizar);
router.delete('/:id',           requireRol('admin'), ctrl.eliminar);

module.exports = router;
