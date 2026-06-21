// src/routes/matriculas.js
// Las matrículas viven embebidas en Estudiante.matriculas[]

const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/matriculasController');
const { authMiddleware, requireRol } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/',                                       ctrl.listar);
router.post('/',                                       requireRol('admin', 'secretaria'), ctrl.crear);
router.patch('/:estudiante_id/:matricula_id/estado',    requireRol('admin', 'secretaria'), ctrl.actualizarEstado);
router.delete('/:estudiante_id/:matricula_id',          requireRol('admin'), ctrl.eliminar);

module.exports = router;
