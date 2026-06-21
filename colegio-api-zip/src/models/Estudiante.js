// src/models/Estudiante.js
// Modelo de Estudiante (documento NoSQL)
// Aprovechando MongoDB: las NOTAS y la MATRÍCULA viven EMBEBIDAS dentro
// del propio documento del estudiante, en lugar de tablas separadas como en SQL.

const mongoose = require('mongoose');

// ─── Subdocumento: Nota ───────────────────────────────────────────────────────
const notaSchema = new mongoose.Schema(
  {
    materia: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Materia',
      required: true,
    },
    profesor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profesor',
      required: true,
    },
    periodo: {
      type: Number,
      required: true,
      min: 1,
      max: 4,
    },
    año_lectivo: {
      type: Number,
      required: true,
    },
    nota: {
      type: Number,
      required: true,
      min: 0,
      max: 5,
    },
    observaciones: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: { createdAt: 'creado_en', updatedAt: false },
  }
);

// ─── Subdocumento: Matrícula ──────────────────────────────────────────────────
const matriculaSchema = new mongoose.Schema(
  {
    grado: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Grado',
      required: true,
    },
    año_lectivo: {
      type: Number,
      required: true,
    },
    estado: {
      type: String,
      enum: ['activa', 'retirada', 'culminada'],
      default: 'activa',
    },
  },
  {
    timestamps: { createdAt: 'creado_en', updatedAt: false },
  }
);

// ─── Documento principal: Estudiante ──────────────────────────────────────────
const estudianteSchema = new mongoose.Schema(
  {
    nombres: {
      type: String,
      required: [true, 'Los nombres son requeridos'],
      trim: true,
    },
    apellidos: {
      type: String,
      required: [true, 'Los apellidos son requeridos'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'El email es requerido'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    telefono: {
      type: String,
      trim: true,
    },
    fecha_nac: {
      type: Date,
    },
    grado_actual: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Grado',
      default: null,
    },
    activo: {
      type: Boolean,
      default: true,
    },
    // Arreglo embebido de notas — ventaja típica de NoSQL:
    // se consultan junto con el estudiante en una sola lectura.
    notas: [notaSchema],
    // Arreglo embebido de matrículas (historial por año lectivo)
    matriculas: [matriculaSchema],
  },
  {
    timestamps: { createdAt: 'creado_en', updatedAt: 'actualizado_en' },
  }
);

module.exports = mongoose.model('Estudiante', estudianteSchema);
