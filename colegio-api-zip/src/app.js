// src/app.js
// Punto de entrada principal de la API RESTful del Sistema de Colegio
// Versión NoSQL — MongoDB Atlas + Mongoose
// GA6-220501123-AA2-EV01

require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const morgan     = require('morgan');
const conectarDB = require('./config/db');

const { errorHandler, notFound } = require('./middleware/errorHandler');

// ─── Rutas ─────────────────────────────────────────────────────────────────
const authRoutes        = require('./routes/auth');
const estudiantesRoutes = require('./routes/estudiantes');
const profesoresRoutes  = require('./routes/profesores');
const materiasRoutes    = require('./routes/materias');
const gradosRoutes      = require('./routes/grados');
const notasRoutes       = require('./routes/notas');
const matriculasRoutes  = require('./routes/matriculas');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─── Middlewares globales ─────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// ─── Ruta de bienvenida / health check ───────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    mensaje: '🏫 API RESTful - Sistema de Colegio (MongoDB / NoSQL)',
    version: '2.0.0',
    base_datos: 'MongoDB Atlas',
    evidencia: 'GA6-220501123-AA2-EV01',
    endpoints: {
      auth:        '/api/auth',
      estudiantes: '/api/estudiantes',
      profesores:  '/api/profesores',
      materias:    '/api/materias',
      grados:      '/api/grados',
      notas:       '/api/notas',
      matriculas:  '/api/matriculas',
    },
  });
});

app.get('/api', (req, res) => {
  res.json({
    success: true,
    mensaje: 'API del Sistema de Colegio activa (MongoDB)',
    nota: 'Los IDs son ObjectId de MongoDB (cadenas de 24 caracteres hexadecimales).',
    rutas_disponibles: [
      { metodo: 'POST',   ruta: '/api/auth/login',                          descripcion: 'Iniciar sesión', auth: false },
      { metodo: 'GET',    ruta: '/api/auth/perfil',                         descripcion: 'Perfil del usuario', auth: true },

      { metodo: 'GET',    ruta: '/api/estudiantes',                         descripcion: 'Listar estudiantes', auth: true },
      { metodo: 'POST',   ruta: '/api/estudiantes',                         descripcion: 'Crear estudiante', auth: true },
      { metodo: 'GET',    ruta: '/api/estudiantes/:id',                     descripcion: 'Obtener estudiante (con notas y matrículas)', auth: true },
      { metodo: 'PUT',    ruta: '/api/estudiantes/:id',                     descripcion: 'Actualizar estudiante', auth: true },
      { metodo: 'DELETE', ruta: '/api/estudiantes/:id',                     descripcion: 'Desactivar estudiante', auth: true },
      { metodo: 'GET',    ruta: '/api/estudiantes/:id/notas',               descripcion: 'Notas embebidas del estudiante', auth: true },
      { metodo: 'POST',   ruta: '/api/estudiantes/:id/notas',               descripcion: 'Agregar nota al estudiante', auth: true },

      { metodo: 'GET',    ruta: '/api/profesores',                         descripcion: 'Listar profesores', auth: true },
      { metodo: 'POST',   ruta: '/api/profesores',                         descripcion: 'Crear profesor', auth: true },
      { metodo: 'GET',    ruta: '/api/profesores/:id',                     descripcion: 'Obtener profesor', auth: true },
      { metodo: 'PUT',    ruta: '/api/profesores/:id',                     descripcion: 'Actualizar profesor', auth: true },
      { metodo: 'DELETE', ruta: '/api/profesores/:id',                     descripcion: 'Desactivar profesor', auth: true },

      { metodo: 'GET',    ruta: '/api/materias',                           descripcion: 'Listar materias', auth: true },
      { metodo: 'POST',   ruta: '/api/materias',                           descripcion: 'Crear materia', auth: true },
      { metodo: 'GET',    ruta: '/api/materias/:id',                       descripcion: 'Obtener materia', auth: true },
      { metodo: 'PUT',    ruta: '/api/materias/:id',                       descripcion: 'Actualizar materia', auth: true },
      { metodo: 'DELETE', ruta: '/api/materias/:id',                       descripcion: 'Eliminar materia', auth: true },

      { metodo: 'GET',    ruta: '/api/grados',                             descripcion: 'Listar grados', auth: true },
      { metodo: 'POST',   ruta: '/api/grados',                             descripcion: 'Crear grado', auth: true },
      { metodo: 'GET',    ruta: '/api/grados/:id',                         descripcion: 'Obtener grado con estudiantes', auth: true },
      { metodo: 'PUT',    ruta: '/api/grados/:id',                         descripcion: 'Actualizar grado', auth: true },
      { metodo: 'DELETE', ruta: '/api/grados/:id',                         descripcion: 'Eliminar grado', auth: true },

      { metodo: 'GET',    ruta: '/api/notas',                              descripcion: 'Listar notas de todos los estudiantes (filtros)', auth: true },
      { metodo: 'GET',    ruta: '/api/notas/promedio/:estudiante_id',      descripcion: 'Promedio del estudiante por materia', auth: true },
      { metodo: 'PUT',    ruta: '/api/notas/:estudiante_id/:nota_id',      descripcion: 'Actualizar una nota embebida', auth: true },
      { metodo: 'DELETE', ruta: '/api/notas/:estudiante_id/:nota_id',      descripcion: 'Eliminar una nota embebida', auth: true },

      { metodo: 'GET',    ruta: '/api/matriculas',                                    descripcion: 'Listar matrículas de todos los estudiantes', auth: true },
      { metodo: 'POST',   ruta: '/api/matriculas',                                    descripcion: 'Registrar matrícula', auth: true },
      { metodo: 'PATCH',  ruta: '/api/matriculas/:estudiante_id/:matricula_id/estado', descripcion: 'Cambiar estado de matrícula', auth: true },
      { metodo: 'DELETE', ruta: '/api/matriculas/:estudiante_id/:matricula_id',        descripcion: 'Eliminar matrícula', auth: true },
    ],
  });
});

// ─── Montar rutas ─────────────────────────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/estudiantes', estudiantesRoutes);
app.use('/api/profesores',  profesoresRoutes);
app.use('/api/materias',    materiasRoutes);
app.use('/api/grados',      gradosRoutes);
app.use('/api/notas',       notasRoutes);
app.use('/api/matriculas',  matriculasRoutes);

// ─── Manejo de rutas no encontradas y errores ─────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Iniciar servidor (conecta primero a MongoDB) ────────────────────────────
async function iniciar() {
  await conectarDB();

  app.listen(PORT, () => {
    console.log(`\n🏫  Sistema de Colegio - API RESTful (MongoDB)`);
    console.log(`✅  Servidor ejecutándose en http://localhost:${PORT}`);
    console.log(`📋  Documentación de rutas: http://localhost:${PORT}/api\n`);
  });
}

iniciar();

module.exports = app;
