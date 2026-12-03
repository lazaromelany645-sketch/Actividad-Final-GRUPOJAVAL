const db = require('../config/database');
exports.todos = async (req, res) => {
    try {
        const [rows] = await db.query(`
      SELECT p.id AS proceso_id, p.nombre AS proceso, p.estado,
        c.id AS candidato_id, c.nombre_equipo, c.slogan,
        COUNT(v.id) AS total_votos,
        COALESCE(ROUND(COUNT(v.id)*100.0/NULLIF((
          SELECT COUNT(*) FROM votos v2 WHERE v2.proceso_id=p.id
        ),0),2),0) AS porcentaje
      FROM procesos p
      LEFT JOIN candidatos c ON c.proceso_id=p.id
      LEFT JOIN votos v ON v.candidato_id=c.id AND v.proceso_id=p.id
      GROUP BY p.id,p.nombre,p.estado,c.id,c.nombre_equipo,c.slogan
      ORDER BY p.id DESC,total_votos DESC`);
        res.json(rows);
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al obtener resultados' });
    }
};
exports.porProceso = async (req, res) => {
    try {
        const id = req.params.procesoId;
        const [p] = await db.query('SELECT id,nombre,estado FROM procesos WHERE id=?', [id]);
        if (!p.length)
            return res.status(404).json({ mensaje: 'Proceso no encontrado' });
        const [rows] = await db.query(`
      SELECT c.id AS candidato_id,c.nombre_equipo,c.slogan,
        COUNT(v.id) AS total_votos,
        COALESCE(ROUND(COUNT(v.id)*100.0/NULLIF((
          SELECT COUNT(*) FROM votos WHERE proceso_id=?
        ),0),2),0) AS porcentaje
      FROM candidatos c
      LEFT JOIN votos v ON v.candidato_id=c.id AND v.proceso_id=?
      WHERE c.proceso_id=?
      GROUP BY c.id,c.nombre_equipo,c.slogan
      ORDER BY total_votos DESC`, [id, id, id]);
        res.json({ proceso: p[0], resultados: rows });
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al consultar resultados' });
    }
};
