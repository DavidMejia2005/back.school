// src/controllers/gradosController.js
// Controlador CRUD de Grados (MongoDB / Mongoose)

const Grado      = require('../models/Grado');
const Estudiante = require('../models/Estudiante');

async function listar(req, res, next) {
  try {
    const grados = await Grado.find().sort({ nombre: 1 });
    res.json({ success: true, total: grados.length, datos: grados });
  } catch (err) { next(err); }
}

async function obtener(req, res, next) {
  try {
    const grado = await Grado.findById(req.params.id);
    if (!grado) return res.status(404).json({ success: false, mensaje: 'Grado no encontrado.' });

    // Estudiantes activos que pertenecen a este grado (consulta a otra colección)
    const estudiantes = await Estudiante.find({ grado_actual: grado._id, activo: true })
      .select('nombres apellidos email');

    res.json({ success: true, datos: { ...grado.toObject(), estudiantes } });
  } catch (err) { next(err); }
}

async function crear(req, res, next) {
  try {
    const { nombre, descripcion } = req.body;
    if (!nombre) return res.status(400).json({ success: false, mensaje: 'El nombre es requerido.' });
    const nuevo = await Grado.create({ nombre, descripcion });
    res.status(201).json({ success: true, mensaje: 'Grado creado.', datos: nuevo });
  } catch (err) { next(err); }
}

async function actualizar(req, res, next) {
  try {
    const grado = await Grado.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!grado) return res.status(404).json({ success: false, mensaje: 'Grado no encontrado.' });
    res.json({ success: true, mensaje: 'Grado actualizado.', datos: grado });
  } catch (err) { next(err); }
}

async function eliminar(req, res, next) {
  try {
    const grado = await Grado.findByIdAndDelete(req.params.id);
    if (!grado) return res.status(404).json({ success: false, mensaje: 'Grado no encontrado.' });
    res.json({ success: true, mensaje: 'Grado eliminado.' });
  } catch (err) { next(err); }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
