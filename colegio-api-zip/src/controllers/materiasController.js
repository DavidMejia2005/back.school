// src/controllers/materiasController.js
// Controlador CRUD de Materias (MongoDB / Mongoose)

const Materia = require('../models/Materia');

async function listar(req, res, next) {
  try {
    const materias = await Materia.find().sort({ nombre: 1 });
    res.json({ success: true, total: materias.length, datos: materias });
  } catch (err) { next(err); }
}

async function obtener(req, res, next) {
  try {
    const materia = await Materia.findById(req.params.id);
    if (!materia) return res.status(404).json({ success: false, mensaje: 'Materia no encontrada.' });
    res.json({ success: true, datos: materia });
  } catch (err) { next(err); }
}

async function crear(req, res, next) {
  try {
    const { nombre, descripcion, creditos } = req.body;
    if (!nombre) return res.status(400).json({ success: false, mensaje: 'El nombre es requerido.' });
    const nueva = await Materia.create({ nombre, descripcion, creditos });
    res.status(201).json({ success: true, mensaje: 'Materia creada.', datos: nueva });
  } catch (err) { next(err); }
}

async function actualizar(req, res, next) {
  try {
    const materia = await Materia.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!materia) return res.status(404).json({ success: false, mensaje: 'Materia no encontrada.' });
    res.json({ success: true, mensaje: 'Materia actualizada.', datos: materia });
  } catch (err) { next(err); }
}

async function eliminar(req, res, next) {
  try {
    const materia = await Materia.findByIdAndDelete(req.params.id);
    if (!materia) return res.status(404).json({ success: false, mensaje: 'Materia no encontrada.' });
    res.json({ success: true, mensaje: 'Materia eliminada.' });
  } catch (err) { next(err); }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
