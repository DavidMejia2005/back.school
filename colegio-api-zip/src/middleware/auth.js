// src/middleware/auth.js
// Middleware de autenticación JWT

const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      mensaje: 'Acceso denegado. Se requiere token de autenticación.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      mensaje: 'Token inválido o expirado.',
    });
  }
}

function requireRol(...roles) {
  return (req, res, next) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
      return res.status(403).json({
        success: false,
        mensaje: `Acceso restringido. Se requiere rol: ${roles.join(' o ')}.`,
      });
    }
    next();
  };
}

module.exports = { authMiddleware, requireRol };
