// src/middleware/errorHandler.js
// Manejador global de errores (adaptado a errores de Mongoose / MongoDB)

function errorHandler(err, req, res, next) {
  console.error('❌ Error:', err.message);

  // Error de validación de Mongoose (campos requeridos, min/max, enum, etc.)
  if (err.name === 'ValidationError') {
    const mensajes = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      mensaje: 'Error de validación.',
      errores: mensajes,
    });
  }

  // Email/username duplicado (índice unique de MongoDB)
  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      success: false,
      mensaje: `Ya existe un registro con ese ${campo}: "${err.keyValue[campo]}".`,
    });
  }

  // ObjectId con formato inválido (ej: "abc123" no es un ObjectId válido)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      mensaje: `El identificador "${err.value}" no tiene un formato válido.`,
    });
  }

  const status = err.status || 500;
  res.status(status).json({
    success: false,
    mensaje: err.message || 'Error interno del servidor.',
  });
}

function notFound(req, res) {
  res.status(404).json({
    success: false,
    mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
}

module.exports = { errorHandler, notFound };
