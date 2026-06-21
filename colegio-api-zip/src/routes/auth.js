// src/routes/auth.js
const express  = require('express');
const router   = express.Router();
const authCtrl = require('../controllers/authController');
const { authMiddleware } = require('../middleware/auth');

/**
 * @route  POST /api/auth/login
 * @desc   Iniciar sesión y obtener token JWT
 * @access Público
 */
router.post('/login', authCtrl.login);

/**
 * @route  GET /api/auth/perfil
 * @desc   Obtener perfil del usuario autenticado
 * @access Privado
 */
router.get('/perfil', authMiddleware, authCtrl.perfil);

module.exports = router;
