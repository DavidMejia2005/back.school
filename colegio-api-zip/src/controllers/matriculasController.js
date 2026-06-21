// src/controllers/matriculasController.js
// Las matrículas viven embebidas en Estudiante.matriculas[]

const mongoose   = require('mongoose');
const Estudiante = require('../models/Estudiante');

// ─── LISTAR matrículas de todos los estudiantes ──────────────────────────────
async function listar(req, res, next) {
  try {
    const { año_lectivo, grado_id, estado } = req.query;

    const pipeline = [
      { $unwind: '$matriculas' },
      {
        $project: {
          _id: '$matriculas._id',
          estudiante_id: '$_id',
          estudiante: { $concat: ['$nombres', ' ', '$apellidos'] },
          grado_id: '$matriculas.grado',
          año_lectivo: '$matriculas.año_lectivo',
          estado: '$matriculas.estado',
        },
      },
    ];

    const filtro = {};
    if (año_lectivo) filtro.año_lectivo = Number(año_lectivo);
    if (grado_id)    filtro.grado_id = new mongoose.Types.ObjectId(grado_id);
    if (estado)      filtro.estado = estado;
    if (Object.keys(filtro).length) pipeline.push({ $match: filtro });

    pipeline.push(
      { $lookup: { from: 'grados', localField: 'grado_id', foreignField: '_id', as: 'gradoInfo' } },
      { $addFields: { grado: { $arrayElemAt: ['$gradoInfo.nombre', 0] } } },
      { $project: { gradoInfo: 0 } },
      { $sort: { año_lectivo: -1 } }
    );

    const matriculas = await Estudiante.aggregate(pipeline);
    res.json({ success: true, total: matriculas.length, datos: matriculas });
  } catch (err) { next(err); }
}

// ─── CREAR matrícula (push al arreglo embebido) ──────────────────────────────
async function crear(req, res, next) {
  try {
    const { estudiante_id, grado_id, año_lectivo } = req.body;
    if (!estudiante_id || !grado_id || !año_lectivo) {
      return res.status(400).json({ success: false, mensaje: 'estudiante_id, grado_id y año_lectivo son requeridos.' });
    }

    const estudiante = await Estudiante.findById(estudiante_id);
    if (!estudiante) {
      return res.status(404).json({ success: false, mensaje: 'Estudiante no encontrado.' });
    }

    estudiante.matriculas.push({ grado: grado_id, año_lectivo, estado: 'activa' });
    estudiante.grado_actual = grado_id; // actualiza también el grado activo
    await estudiante.save();

    const nueva = estudiante.matriculas[estudiante.matriculas.length - 1];
    res.status(201).json({ success: true, mensaje: 'Matrícula registrada.', datos: nueva });
  } catch (err) { next(err); }
}

// ─── ACTUALIZAR estado de una matrícula embebida ─────────────────────────────
async function actualizarEstado(req, res, next) {
  try {
    const { estudiante_id, matricula_id } = req.params;
    const { estado } = req.body;
    const validos = ['activa', 'retirada', 'culminada'];

    if (!validos.includes(estado)) {
      return res.status(400).json({ success: false, mensaje: `Estado inválido. Use: ${validos.join(', ')}` });
    }

    const resultado = await Estudiante.findOneAndUpdate(
      { _id: estudiante_id, 'matriculas._id': matricula_id },
      { $set: { 'matriculas.$.estado': estado } },
      { new: true }
    );

    if (!resultado) {
      return res.status(404).json({ success: false, mensaje: 'Matrícula o estudiante no encontrado.' });
    }

    const actualizada = resultado.matriculas.id(matricula_id);
    res.json({ success: true, mensaje: 'Estado de matrícula actualizado.', datos: actualizada });
  } catch (err) { next(err); }
}

// ─── ELIMINAR una matrícula embebida ──────────────────────────────────────────
async function eliminar(req, res, next) {
  try {
    const { estudiante_id, matricula_id } = req.params;

    const resultado = await Estudiante.findByIdAndUpdate(
      estudiante_id,
      { $pull: { matriculas: { _id: matricula_id } } },
      { new: true }
    );

    if (!resultado) {
      return res.status(404).json({ success: false, mensaje: 'Estudiante no encontrado.' });
    }
    res.json({ success: true, mensaje: 'Matrícula eliminada.' });
  } catch (err) { next(err); }
}

module.exports = { listar, crear, actualizarEstado, eliminar };
