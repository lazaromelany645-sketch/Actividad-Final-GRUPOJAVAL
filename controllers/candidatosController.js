const db = require('../config/database');
exports.listar = async (req, res) => {
    try {
        const [rows] = await db.query(`SELECT c.*, p.nombre AS proceso FROM candidatos c
      JOIN procesos p ON p.id=c.proceso_id ORDER BY c.id DESC`);
        res.json(rows);
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al listar candidatos' });
    }
};
exports.porProceso = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM candidatos WHERE proceso_id=?', [req.params.procesoId]);
        res.json(rows);
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al consultar candidatos' });
    }
};
exports.registrar = async (req, res) => {
    try {
        const { proceso_id, nombre_equipo, slogan } = req.body;
        if (!proceso_id || !nombre_equipo || !slogan)
            return res.status(400).json({ mensaje: 'Completa todos los campos' });
        const [p] = await db.query("SELECT estado FROM procesos WHERE id=?", [proceso_id]);
        if (!p.length)
            return res.status(404).json({ mensaje: 'Proceso no encontrado' });
        if (p[0].estado !== 'Pendiente')
            return res.status(400).json({ mensaje: 'El proceso debe estar pendiente' });
        const [n] = await db.query('SELECT COUNT(*) AS total FROM candidatos WHERE proceso_id=?', [proceso_id]);
        if (n[0].total >= 5)
            return res.status(400).json({ mensaje: 'Máximo 5 candidatos por proceso' });
        const [r] = await db.query('INSERT INTO candidatos (proceso_id,nombre_equipo,slogan) VALUES (?,?,?)', [proceso_id, nombre_equipo, slogan]);
        res.status(201).json({ mensaje: 'Candidato registrado', id: r.insertId });
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al registrar candidato' });
    }
};
exports.actualizar = async (req, res) => {
    try {
        const { nombre_equipo, slogan } = req.body;
        if (!nombre_equipo || !slogan)
            return res.status(400).json({ mensaje: 'Completa los campos' });
        const [r] = await db.query(`UPDATE candidatos SET nombre_equipo=?, slogan=? WHERE id=?`, [nombre_equipo, slogan, req.params.id]);
        if (!r.affectedRows)
            return res.status(404).json({ mensaje: 'Candidato no encontrado' });
        res.json({ mensaje: 'Candidato actualizado' });
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al actualizar candidato' });
    }
};
exports.eliminar = async (req, res) => {
    try {
        const [r] = await db.query('DELETE FROM candidatos WHERE id=?', [req.params.id]);
        if (!r.affectedRows)
            return res.status(404).json({ mensaje: 'Candidato no encontrado' });
        res.json({ mensaje: 'Candidato eliminado' });
    }
    catch (e) {
        res.status(500).json({ mensaje: 'No se puede eliminar: tiene propuestas o votos asociados' });
    }
};
