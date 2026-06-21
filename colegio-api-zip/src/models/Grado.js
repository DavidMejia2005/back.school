// src/models/Grado.js
// Modelo de Grado (documento NoSQL)

const mongoose = require('mongoose');

const gradoSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre del grado es requerido'],
      unique: true,
      trim: true,
    },
    descripcion: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: { createdAt: 'creado_en', updatedAt: 'actualizado_en' },
  }
);

module.exports = mongoose.model('Grado', gradoSchema);
