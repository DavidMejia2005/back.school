// src/controllers/notasController.js
// Consultas GLOBALES de notas a través de todos los estudiantes
// (las notas viven embebidas en Estudiante; aquí usamos el Aggregation
// Pipeline de MongoDB — el equivalente NoSQL a un JOIN de SQL — para
// "desenrollar" ($unwind) el arreglo embebido y consultarlo como tabla plana)

const mongoose   = require('mongoose');
const Estudiante = require('../models/Estudiante');

// ─── LISTAR notas de todos los estudiantes (con filtros) ─────────────────────
async function listar(req, res, next) {
  try {
    const { estudiante_id, materia_id, profesor_id, periodo, año_lectivo } = req.query;

    const pipeline = [];

    if (estudiante_id) {
      pipeline.push({ $match: { _id: new mongoose.Types.ObjectId(estudiante_id) } });
    }

    // Desenrolla el arreglo "notas" para tratarlo como filas individuales
    pipeline.push(
      { $unwind: '$notas' },
      {
        $project: {
          _id: '$notas._id',
          estudiante: { $concat: ['$nombres', ' ', '$apellidos'] },
          estudiante_id: '$_id',
          materia_id: '$notas.materia',
          profesor_id: '$notas.profesor',
          periodo: '$notas.periodo',
          año_lectivo: '$notas.año_lectivo',
          nota: '$notas.nota',
          observaciones: '$notas.observaciones',
        },
      }
    );

    const filtroNotas = {};
    if (materia_id)   filtroNotas.materia_id   = new mongoose.Types.ObjectId(materia_id);
    if (profesor_id)  filtroNotas.profesor_id  = new mongoose.Types.ObjectId(profesor_id);
    if (periodo)      filtroNotas.periodo      = Number(periodo);
    if (año_lectivo)  filtroNotas.año_lectivo  = Number(año_lectivo);
    if (Object.keys(filtroNotas).length) pipeline.push({ $match: filtroNotas });

    // Trae nombre de materia y profesor (similar a un JOIN)
    pipeline.push(
      { $lookup: { from: 'materias',   localField: 'materia_id',  foreignField: '_id', as: 'materiaInfo' } },
      { $lookup: { from: 'profesors',  localField: 'profesor_id', foreignField: '_id', as: 'profesorInfo' } },
      {
        $addFields: {
          materia: { $arrayElemAt: ['$materiaInfo.nombre', 0] },
          profesor: {
            $concat: [
              { $arrayElemAt: ['$profesorInfo.nombres', 0] }, ' ',
              { $arrayElemAt: ['$profesorInfo.apellidos', 0] },
            ],
          },
        },
      },
      { $project: { materiaInfo: 0, profesorInfo: 0 } },
      { $sort: { año_lectivo: 1, periodo: 1 } }
    );

    const notas = await Estudiante.aggregate(pipeline);
    res.json({ success: true, total: notas.length, datos: notas });
  } catch (err) { next(err); }
}

// ─── PROMEDIO de un estudiante por materia ────────────────────────────────────
async function promedio(req, res, next) {
  try {
    const { año_lectivo } = req.query;
    const estudianteId = new mongoose.Types.ObjectId(req.params.estudiante_id);

    const pipeline = [
      { $match: { _id: estudianteId } },
      { $unwind: '$notas' },
    ];

    if (año_lectivo) {
      pipeline.push({ $match: { 'notas.año_lectivo': Number(año_lectivo) } });
    }

    pipeline.push(
      {
        $group: {
          _id: '$notas.materia',
          promedio: { $avg: '$notas.nota' },
          periodos_evaluados: { $sum: 1 },
        },
      },
      { $lookup: { from: 'materias', localField: '_id', foreignField: '_id', as: 'materiaInfo' } },
      {
        $project: {
          materia_id: '$_id',
          materia: { $arrayElemAt: ['$materiaInfo.nombre', 0] },
          promedio: { $round: ['$promedio', 2] },
          periodos_evaluados: 1,
          _id: 0,
        },
      },
      { $sort: { materia: 1 } }
    );

    const resultado = await Estudiante.aggregate(pipeline);
    const promedioGeneral = resultado.length
      ? resultado.reduce((acc, r) => acc + r.promedio, 0) / resultado.length
      : 0;

    res.json({
      success: true,
      promedio_general: Math.round(promedioGeneral * 100) / 100,
      datos: resultado,
    });
  } catch (err) { next(err); }
}

// ─── ACTUALIZAR una nota embebida específica ─────────────────────────────────
async function actualizar(req, res, next) {
  try {
    const { estudiante_id, nota_id } = req.params;
    const { nota, observaciones } = req.body;

    if (nota !== undefined && (nota < 0 || nota > 5)) {
      return res.status(400).json({ success: false, mensaje: 'La nota debe estar entre 0.0 y 5.0.' });
    }

    const cambios = {};
    if (nota !== undefined) cambios['notas.$.nota'] = nota;
    if (observaciones !== undefined) cambios['notas.$.observaciones'] = observaciones;

    const resultado = await Estudiante.findOneAndUpdate(
      { _id: estudiante_id, 'notas._id': nota_id },
      { $set: cambios },
      { new: true, runValidators: true }
    );

    if (!resultado) {
      return res.status(404).json({ success: false, mensaje: 'Nota o estudiante no encontrado.' });
    }

    const notaActualizada = resultado.notas.id(nota_id);
    res.json({ success: true, mensaje: 'Nota actualizada.', datos: notaActualizada });
  } catch (err) { next(err); }
}

// ─── ELIMINAR una nota embebida específica ───────────────────────────────────
async function eliminar(req, res, next) {
  try {
    const { estudiante_id, nota_id } = req.params;

    const resultado = await Estudiante.findByIdAndUpdate(
      estudiante_id,
      { $pull: { notas: { _id: nota_id } } },
      { new: true }
    );

    if (!resultado) {
      return res.status(404).json({ success: false, mensaje: 'Estudiante no encontrado.' });
    }
    res.json({ success: true, mensaje: 'Nota eliminada.' });
  } catch (err) { next(err); }
}

module.exports = { listar, promedio, actualizar, eliminar };
