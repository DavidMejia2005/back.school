// src/models/Materia.js
// Modelo de Materia (documento NoSQL)

const mongoose = require('mongoose');

const materiaSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre de la materia es requerido'],
      unique: true,
      trim: true,
    },
    descripcion: {
      type: String,
      trim: true,
    },
    creditos: {
      type: Number,
      default: 3,
      min: 1,
    },
  },
  {
    timestamps: { createdAt: 'creado_en', updatedAt: 'actualizado_en' },
  }
);

module.exports = mongoose.model('Materia', materiaSchema);
