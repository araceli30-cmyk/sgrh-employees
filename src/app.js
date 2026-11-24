require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const pool = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM employees');
    res.json({ ok: true, db: 'conectada', empleados: rows[0].total });
  } catch (err) { next(err); }
});

app.use('/api/employees', require('./routes/employees.routes'));
app.use('/api/departments', require('./routes/departments.routes'));
app.use('/api/incidencias', require('./routes/incidencias.routes'));
app.use('/api/dashboard', require('./routes/dashboard.routes'));

// 404 para rutas de API inexistentes
app.use('/api', (req, res) => {
  res.status(404).json({ ok: false, mensaje: 'Ruta no encontrada' });
});

// Manejo centralizado de errores
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ ok: false, mensaje: 'Error interno del servidor', detalle: err.message });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`SGRH corriendo en http://localhost:${PORT}`));