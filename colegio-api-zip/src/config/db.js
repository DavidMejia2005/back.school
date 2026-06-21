// src/config/db.js
// Conexión a MongoDB Atlas mediante Mongoose

const mongoose = require('mongoose');

async function conectarDB() {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri || uri.includes('<usuario>')) {
      console.error('\n❌ ERROR: Debes configurar MONGODB_URI en el archivo .env');
      console.error('   Reemplaza <usuario>, <password> y <cluster> con tus datos de MongoDB Atlas.\n');
      process.exit(1);
    }

    await mongoose.connect(uri);

    console.log(`✅  Conectado a MongoDB Atlas`);
    console.log(`📦  Base de datos: ${mongoose.connection.name}`);
  } catch (error) {
    console.error('❌  Error al conectar a MongoDB:', error.message);
    process.exit(1);
  }
}

module.exports = conectarDB;
