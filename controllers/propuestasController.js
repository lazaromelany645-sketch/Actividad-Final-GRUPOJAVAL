const db = require('../config/database');
exports.listar = async (req, res) => {
    try {
        const [rows] = await db.query(`SELECT pr.*, c.nombre_equipo FROM propuestas pr
      JOIN candidatos c ON c.id=pr.candidato_id ORDER BY pr.id DESC`);
        res.json(rows);
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al listar propuestas' });
    }
};
exports.porCandidato = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM propuestas WHERE candidato_id=?', [req.params.candidatoId]);
        res.json(rows);
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al consultar propuestas' });
    }
};
exports.registrar = async (req, res) => {
    try {
        const { candidato_id, descripcion } = req.body;
        if (!candidato_id || !descripcion)
            return res.status(400).json({ mensaje: 'Completa los campos' });
        const [c] = await db.query(`SELECT p.estado FROM candidatos ca JOIN procesos p ON p.id=ca.proceso_id WHERE ca.id=?`, [candidato_id]);
        if (!c.length)
            return res.status(404).json({ mensaje: 'Candidato no encontrado' });
        if (c[0].estado !== 'Pendiente')
            return res.status(400).json({ mensaje: 'El proceso debe estar pendiente' });
        const [r] = await db.query('INSERT INTO propuestas (candidato_id,descripcion) VALUES (?,?)', [candidato_id, descripcion]);
        res.status(201).json({ mensaje: 'Propuesta registrada', id: r.insertId });
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al registrar propuesta' });
    }
};
exports.actualizar = async (req, res) => {
    try {
        const { descripcion } = req.body;
        if (!descripcion)
            return res.status(400).json({ mensaje: 'Escribe la propuesta' });
        const [r] = await db.query('UPDATE propuestas SET descripcion=? WHERE id=?', [descripcion, req.params.id]);
        if (!r.affectedRows)
            return res.status(404).json({ mensaje: 'Propuesta no encontrada' });
        res.json({ mensaje: 'Propuesta actualizada' });
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al actualizar propuesta' });
    }
};
exports.eliminar = async (req, res) => {
    try {
        const [r] = await db.query('DELETE FROM propuestas WHERE id=?', [req.params.id]);
        if (!r.affectedRows)
            return res.status(404).json({ mensaje: 'Propuesta no encontrada' });
        res.json({ mensaje: 'Propuesta eliminada' });
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al eliminar propuesta' });
    }
};
