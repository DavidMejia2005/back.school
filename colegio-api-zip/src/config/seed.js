// src/config/seed.js
// Script para poblar MongoDB Atlas con datos de ejemplo
// Ejecutar con: npm run seed

require('dotenv').config();
const mongoose  = require('mongoose');
const bcrypt    = require('bcryptjs');
const conectarDB = require('./db');

const Grado      = require('../models/Grado');
const Materia     = require('../models/Materia');
const Profesor    = require('../models/Profesor');
const Estudiante  = require('../models/Estudiante');
const Usuario     = require('../models/Usuario');

async function seed() {
  await conectarDB();

  console.log('\n🌱 Limpiando colecciones existentes...');
  await Promise.all([
    Grado.deleteMany({}),
    Materia.deleteMany({}),
    Profesor.deleteMany({}),
    Estudiante.deleteMany({}),
    Usuario.deleteMany({}),
  ]);

  // ─── Grados ──────────────────────────────────────────────────────────────
  console.log('🌱 Creando grados...');
  const grados = await Grado.insertMany([
    { nombre: 'Sexto',   descripcion: 'Grado 6° de Educación Básica Secundaria' },
    { nombre: 'Séptimo', descripcion: 'Grado 7° de Educación Básica Secundaria' },
    { nombre: 'Octavo',  descripcion: 'Grado 8° de Educación Básica Secundaria' },
    { nombre: 'Noveno',  descripcion: 'Grado 9° de Educación Básica Secundaria' },
    { nombre: 'Décimo',  descripcion: 'Grado 10° de Educación Media' },
    { nombre: 'Once',    descripcion: 'Grado 11° de Educación Media' },
  ]);

  // ─── Materias ────────────────────────────────────────────────────────────
  console.log('🌱 Creando materias...');
  const materias = await Materia.insertMany([
    { nombre: 'Matemáticas',    descripcion: 'Álgebra, geometría y estadística',        creditos: 4 },
    { nombre: 'Español',        descripcion: 'Lengua castellana y literatura',           creditos: 4 },
    { nombre: 'Ciencias Nat.',  descripcion: 'Biología, física y química',              creditos: 3 },
    { nombre: 'Historia',       descripcion: 'Ciencias sociales e historia de Colombia', creditos: 3 },
    { nombre: 'Inglés',         descripcion: 'Lengua extranjera inglés',                 creditos: 3 },
    { nombre: 'Educación Fís.', descripcion: 'Deporte y desarrollo físico',              creditos: 2 },
    { nombre: 'Informática',    descripcion: 'Tecnología e informática',                 creditos: 2 },
    { nombre: 'Ética',          descripcion: 'Ética y valores humanos',                  creditos: 2 },
  ]);

  // ─── Profesores ──────────────────────────────────────────────────────────
  console.log('🌱 Creando profesores...');
  const profesores = await Profesor.insertMany([
    { nombres: 'Carlos',   apellidos: 'Rodríguez', email: 'c.rodriguez@colegio.edu.co', telefono: '3001234567', especialidad: 'Matemáticas' },
    { nombres: 'María',    apellidos: 'González',  email: 'm.gonzalez@colegio.edu.co',  telefono: '3019876543', especialidad: 'Español' },
    { nombres: 'Andrés',   apellidos: 'Martínez',  email: 'a.martinez@colegio.edu.co',  telefono: '3025551234', especialidad: 'Ciencias Naturales' },
    { nombres: 'Luisa',    apellidos: 'Pérez',     email: 'l.perez@colegio.edu.co',     telefono: '3034445678', especialidad: 'Inglés' },
    { nombres: 'Fernando', apellidos: 'López',     email: 'f.lopez@colegio.edu.co',     telefono: '3043336789', especialidad: 'Informática' },
  ]);

  // ─── Estudiantes (con notas y matrículas EMBEBIDAS) ─────────────────────
  console.log('🌱 Creando estudiantes con notas y matrículas embebidas...');

  const [sexto, septimo, octavo] = grados;
  const [mate, esp, cienc, hist, ingles, edFis, info, etica] = materias;
  const [profMate, profEsp, profCienc, profIngles, profInfo] = profesores;

  await Estudiante.insertMany([
    {
      nombres: 'Juan Pablo', apellidos: 'Torres', email: 'jp.torres@estudiante.co',
      telefono: '3110001111', fecha_nac: new Date('2010-03-15'), grado_actual: sexto._id,
      matriculas: [{ grado: sexto._id, año_lectivo: 2024, estado: 'activa' }],
      notas: [
        { materia: mate._id, profesor: profMate._id, periodo: 1, año_lectivo: 2024, nota: 4.5, observaciones: 'Excelente desempeño' },
        { materia: esp._id,  profesor: profEsp._id,  periodo: 1, año_lectivo: 2024, nota: 4.0, observaciones: 'Buen rendimiento' },
      ],
    },
    {
      nombres: 'Valentina', apellidos: 'Ríos', email: 'v.rios@estudiante.co',
      telefono: '3120002222', fecha_nac: new Date('2010-07-22'), grado_actual: sexto._id,
      matriculas: [{ grado: sexto._id, año_lectivo: 2024, estado: 'activa' }],
      notas: [
        { materia: mate._id,   profesor: profMate._id,   periodo: 1, año_lectivo: 2024, nota: 3.8, observaciones: 'Rendimiento satisfactorio' },
        { materia: ingles._id, profesor: profIngles._id, periodo: 1, año_lectivo: 2024, nota: 4.7, observaciones: 'Destaca en pronunciación' },
      ],
    },
    {
      nombres: 'Sebastián', apellidos: 'Castro', email: 's.castro@estudiante.co',
      telefono: '3130003333', fecha_nac: new Date('2009-11-05'), grado_actual: septimo._id,
      matriculas: [{ grado: septimo._id, año_lectivo: 2024, estado: 'activa' }],
      notas: [
        { materia: mate._id, profesor: profMate._id, periodo: 1, año_lectivo: 2024, nota: 3.5, observaciones: 'Necesita refuerzo en álgebra' },
      ],
    },
    {
      nombres: 'Mariana', apellidos: 'Vargas', email: 'm.vargas@estudiante.co',
      telefono: '3140004444', fecha_nac: new Date('2009-01-18'), grado_actual: septimo._id,
      matriculas: [{ grado: septimo._id, año_lectivo: 2024, estado: 'activa' }],
      notas: [
        { materia: cienc._id, profesor: profCienc._id, periodo: 1, año_lectivo: 2024, nota: 4.2, observaciones: 'Muy buena comprensión' },
      ],
    },
    {
      nombres: 'Santiago', apellidos: 'Moreno', email: 'sa.moreno@estudiante.co',
      telefono: '3150005555', fecha_nac: new Date('2008-06-30'), grado_actual: octavo._id,
      matriculas: [{ grado: octavo._id, año_lectivo: 2024, estado: 'activa' }],
      notas: [
        { materia: info._id, profesor: profInfo._id, periodo: 1, año_lectivo: 2024, nota: 5.0, observaciones: 'Excelente en programación' },
      ],
    },
  ]);

  // ─── Usuarios del sistema ────────────────────────────────────────────────
  console.log('🌱 Creando usuarios del sistema...');
  await Usuario.insertMany([
    { username: 'admin',      password: bcrypt.hashSync('Admin2024*', 10),   rol: 'admin' },
    { username: 'secretaria', password: bcrypt.hashSync('Secre2024*', 10),   rol: 'secretaria' },
    { username: 'docente1',   password: bcrypt.hashSync('Docente2024*', 10), rol: 'docente' },
  ]);

  console.log('\n✅ Base de datos MongoDB poblada exitosamente.');
  console.log('   Usuarios: admin / Admin2024*  |  secretaria / Secre2024*  |  docente1 / Docente2024*\n');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('❌ Error al poblar la base de datos:', err);
  process.exit(1);
});
