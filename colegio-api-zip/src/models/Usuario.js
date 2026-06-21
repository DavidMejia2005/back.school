// src/models/Usuario.js
// Modelo de Usuario para autenticación (documento NoSQL)

const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'El username es requerido'],
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'La contraseña es requerida'],
    },
    rol: {
      type: String,
      enum: ['admin', 'secretaria', 'docente'],
      default: 'secretaria',
    },
    activo: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: { createdAt: 'creado_en', updatedAt: 'actualizado_en' },
  }
);

module.exports = mongoose.model('Usuario', usuarioSchema);
