const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Configurar CORS para permitir cualquier puerto localhost
app.use(cors({ 
  origin: (origin, callback) => {
    // Permitir solicitudes sin origen (como Postman, mobile apps, etc)
    if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
      callback(null, true);
    } else {
      callback(new Error('CORS no permitido'));
    }
  },
  credentials: true 
}));
app.use(express.json());

// Rutas
app.use('/api/auth', require('./routes/authRoutes'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
