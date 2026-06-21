// src/routes/notas.js
// Consultas globales de notas (subdocumentos embebidos en Estudiante).
// Para CREAR una nota, usar: POST /api/estudiantes/:id/notas

const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/notasController');
const { authMiddleware, requireRol } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/',                                    ctrl.listar);
router.get('/promedio/:estudiante_id',              ctrl.promedio);
router.put('/:estudiante_id/:nota_id',              requireRol('admin','secretaria','docente'), ctrl.actualizar);
router.delete('/:estudiante_id/:nota_id',           requireRol('admin'), ctrl.eliminar);

module.exports = router;
