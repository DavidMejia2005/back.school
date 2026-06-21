// src/controllers/authController.js
// Controlador de Autenticación (MongoDB)

const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const Usuario  = require('../models/Usuario');

async function login(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        mensaje: 'Se requieren username y password.',
      });
    }

    const usuario = await Usuario.findOne({ username, activo: true });

    if (!usuario || !bcrypt.compareSync(password, usuario.password)) {
      return res.status(401).json({
        success: false,
        mensaje: 'Credenciales incorrectas.',
      });
    }

    const token = jwt.sign(
      { id: usuario._id, username: usuario.username, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.json({
      success: true,
      mensaje: 'Inicio de sesión exitoso.',
      datos: {
        token,
        tipo: 'Bearer',
        expira_en: process.env.JWT_EXPIRES_IN || '24h',
        usuario: { id: usuario._id, username: usuario.username, rol: usuario.rol },
      },
    });
  } catch (err) {
    next(err);
  }
}

function perfil(req, res) {
  res.json({ success: true, datos: req.usuario });
}

module.exports = { login, perfil };
