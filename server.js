require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./config/database');
const personasRoutes = require('./routes/personasRoutes');
const procesosRoutes = require('./routes/procesosRoutes');
const candidatosRoutes = require('./routes/candidatosRoutes');
const propuestasRoutes = require('./routes/propuestasRoutes');
const votosRoutes = require('./routes/votosRoutes');
const resultadosRoutes = require('./routes/resultadosRoutes');
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.get('/api/conexion', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT DATABASE() AS base');
        res.json({ mensaje: 'Conexión exitosa con MySQL', baseDatos: rows[0].base });
    }
    catch (error) {
        res.status(500).json({ mensaje: 'No se pudo conectar con MySQL', detalle: error.message });
    }
});
app.use('/api/personas', personasRoutes);
app.use('/api/procesos', procesosRoutes);
app.use('/api/candidatos', candidatosRoutes);
app.use('/api/propuestas', propuestasRoutes);
app.use('/api/votos', votosRoutes);
app.use('/api/resultados', resultadosRoutes);
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`GRUPOJAVAL funcionando en http://localhost:${PORT}`));
