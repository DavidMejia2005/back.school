// src/controllers/estudiantesController.js
// Controlador CRUD de Estudiantes (MongoDB / Mongoose)
// Las notas y matrículas viven embebidas dentro del documento del estudiante.

const Estudiante = require('../models/Estudiante');

// ─── LISTAR TODOS ────────────────────────────────────────────────────────────
async function listar(req, res, next) {
  try {
    const { activo, grado_id, buscar } = req.query;
    const filtro = {};

    if (activo !== undefined) filtro.activo = activo === 'true';
    if (grado_id) filtro.grado_actual = grado_id;
    if (buscar) {
      const regex = new RegExp(buscar, 'i'); // búsqueda insensible a mayúsculas
      filtro.$or = [{ nombres: regex }, { apellidos: regex }, { email: regex }];
    }

    const estudiantes = await Estudiante.find(filtro)
      .populate('grado_actual', 'nombre')
      .select('-notas -matriculas') // listado liviano: sin notas/matrículas embebidas
      .sort({ apellidos: 1, nombres: 1 });

    res.json({ success: true, total: estudiantes.length, datos: estudiantes });
  } catch (err) { next(err); }
}

// ─── OBTENER UNO (incluye notas y matrículas embebidas) ─────────────────────
async function obtener(req, res, next) {
  try {
    const estudiante = await Estudiante.findById(req.params.id)
      .populate('grado_actual', 'nombre')
      .populate('notas.materia', 'nombre')
      .populate('notas.profesor', 'nombres apellidos')
      .populate('matriculas.grado', 'nombre');

    if (!estudiante) {
      return res.status(404).json({ success: false, mensaje: 'Estudiante no encontrado.' });
    }
    res.json({ success: true, datos: estudiante });
  } catch (err) { next(err); }
}

// ─── CREAR ───────────────────────────────────────────────────────────────────
async function crear(req, res, next) {
  try {
    const { nombres, apellidos, email, telefono, fecha_nac, grado_id } = req.body;

    if (!nombres || !apellidos || !email) {
      return res.status(400).json({ success: false, mensaje: 'nombres, apellidos y email son requeridos.' });
    }

    const nuevo = await Estudiante.create({
      nombres, apellidos, email,
      telefono: telefono || undefined,
      fecha_nac: fecha_nac || undefined,
      grado_actual: grado_id || undefined,
    });

    res.status(201).json({ success: true, mensaje: 'Estudiante creado exitosamente.', datos: nuevo });
  } catch (err) { next(err); }
}

// ─── ACTUALIZAR ──────────────────────────────────────────────────────────────
async function actualizar(req, res, next) {
  try {
    const { nombres, apellidos, email, telefono, fecha_nac, grado_id, activo } = req.body;

    const cambios = {};
    if (nombres   !== undefined) cambios.nombres = nombres;
    if (apellidos !== undefined) cambios.apellidos = apellidos;
    if (email     !== undefined) cambios.email = email;
    if (telefono  !== undefined) cambios.telefono = telefono;
    if (fecha_nac !== undefined) cambios.fecha_nac = fecha_nac;
    if (grado_id  !== undefined) cambios.grado_actual = grado_id;
    if (activo    !== undefined) cambios.activo = activo;

    const estudiante = await Estudiante.findByIdAndUpdate(req.params.id, cambios, {
      new: true,             // devuelve el documento ya actualizado
      runValidators: true,   // aplica las validaciones del schema
    });

    if (!estudiante) {
      return res.status(404).json({ success: false, mensaje: 'Estudiante no encontrado.' });
    }
    res.json({ success: true, mensaje: 'Estudiante actualizado.', datos: estudiante });
  } catch (err) { next(err); }
}

// ─── ELIMINAR (lógico) ───────────────────────────────────────────────────────
async function eliminar(req, res, next) {
  try {
    const estudiante = await Estudiante.findByIdAndUpdate(
      req.params.id,
      { activo: false },
      { new: true }
    );
    if (!estudiante) {
      return res.status(404).json({ success: false, mensaje: 'Estudiante no encontrado.' });
    }
    res.json({ success: true, mensaje: 'Estudiante desactivado correctamente.' });
  } catch (err) { next(err); }
}

// ─── NOTAS DEL ESTUDIANTE (subdocumentos embebidos) ──────────────────────────
async function notas(req, res, next) {
  try {
    const { año_lectivo } = req.query;

    const estudiante = await Estudiante.findById(req.params.id)
      .populate('notas.materia', 'nombre')
      .populate('notas.profesor', 'nombres apellidos');

    if (!estudiante) {
      return res.status(404).json({ success: false, mensaje: 'Estudiante no encontrado.' });
    }

    let resultado = estudiante.notas;
    if (año_lectivo) {
      resultado = resultado.filter((n) => n.año_lectivo === Number(año_lectivo));
    }

    res.json({ success: true, total: resultado.length, datos: resultado });
  } catch (err) { next(err); }
}

// ─── AGREGAR UNA NOTA (push al arreglo embebido) ─────────────────────────────
async function agregarNota(req, res, next) {
  try {
    const { materia, profesor, periodo, año_lectivo, nota, observaciones } = req.body;

    if (!materia || !profesor || !periodo || !año_lectivo || nota === undefined) {
      return res.status(400).json({
        success: false,
        mensaje: 'materia, profesor, periodo, año_lectivo y nota son requeridos.',
      });
    }

    const estudiante = await Estudiante.findById(req.params.id);
    if (!estudiante) {
      return res.status(404).json({ success: false, mensaje: 'Estudiante no encontrado.' });
    }

    estudiante.notas.push({ materia, profesor, periodo, año_lectivo, nota, observaciones });
    await estudiante.save(); // dispara las validaciones del subdocumento (ej: nota 0-5)

    const nuevaNota = estudiante.notas[estudiante.notas.length - 1];
    res.status(201).json({ success: true, mensaje: 'Nota registrada.', datos: nuevaNota });
  } catch (err) { next(err); }
}

module.exports = { listar, obtener, crear, actualizar, eliminar, notas, agregarNota };
