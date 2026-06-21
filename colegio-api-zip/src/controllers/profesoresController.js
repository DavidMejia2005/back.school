// src/controllers/profesoresController.js
// Controlador CRUD de Profesores (MongoDB / Mongoose)

const Profesor = require('../models/Profesor');

async function listar(req, res, next) {
  try {
    const { activo, buscar } = req.query;
    const filtro = {};
    if (activo !== undefined) filtro.activo = activo === 'true';
    if (buscar) {
      const regex = new RegExp(buscar, 'i');
      filtro.$or = [{ nombres: regex }, { apellidos: regex }, { especialidad: regex }];
    }
    const profesores = await Profesor.find(filtro).sort({ apellidos: 1, nombres: 1 });
    res.json({ success: true, total: profesores.length, datos: profesores });
  } catch (err) { next(err); }
}

async function obtener(req, res, next) {
  try {
    const profesor = await Profesor.findById(req.params.id);
    if (!profesor) return res.status(404).json({ success: false, mensaje: 'Profesor no encontrado.' });
    res.json({ success: true, datos: profesor });
  } catch (err) { next(err); }
}

async function crear(req, res, next) {
  try {
    const { nombres, apellidos, email, telefono, especialidad } = req.body;
    if (!nombres || !apellidos || !email) {
      return res.status(400).json({ success: false, mensaje: 'nombres, apellidos y email son requeridos.' });
    }
    const nuevo = await Profesor.create({ nombres, apellidos, email, telefono, especialidad });
    res.status(201).json({ success: true, mensaje: 'Profesor creado.', datos: nuevo });
  } catch (err) { next(err); }
}

async function actualizar(req, res, next) {
  try {
    const profesor = await Profesor.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!profesor) return res.status(404).json({ success: false, mensaje: 'Profesor no encontrado.' });
    res.json({ success: true, mensaje: 'Profesor actualizado.', datos: profesor });
  } catch (err) { next(err); }
}

async function eliminar(req, res, next) {
  try {
    const profesor = await Profesor.findByIdAndUpdate(req.params.id, { activo: false }, { new: true });
    if (!profesor) return res.status(404).json({ success: false, mensaje: 'Profesor no encontrado.' });
    res.json({ success: true, mensaje: 'Profesor desactivado.' });
  } catch (err) { next(err); }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
