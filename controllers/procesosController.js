const db = require('../config/database');
exports.listar = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM procesos ORDER BY id DESC');
        res.json(rows);
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al listar procesos' });
    }
};
exports.buscar = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM procesos WHERE id=?', [req.params.id]);
        if (!rows.length)
            return res.status(404).json({ mensaje: 'Proceso no encontrado' });
        res.json(rows[0]);
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al buscar proceso' });
    }
};
exports.registrar = async (req, res) => {
    try {
        const { nombre, objetivo, periodo, fecha_eleccion, hora_inicio, hora_fin } = req.body;
        if (![nombre, objetivo, periodo, fecha_eleccion, hora_inicio, hora_fin].every(Boolean))
            return res.status(400).json({ mensaje: 'Completa todos los campos' });
        if (hora_inicio >= hora_fin)
            return res.status(400).json({ mensaje: 'La hora inicial debe ser menor que la final' });
        const [r] = await db.query(`INSERT INTO procesos (nombre, objetivo, periodo, fecha_eleccion, hora_inicio, hora_fin)
       VALUES (?, ?, ?, ?, ?, ?)`, [nombre, objetivo, periodo, fecha_eleccion, hora_inicio, hora_fin]);
        res.status(201).json({ mensaje: 'Proceso registrado', id: r.insertId });
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al registrar proceso' });
    }
};
exports.actualizar = async (req, res) => {
    try {
        const { nombre, objetivo, periodo, fecha_eleccion, hora_inicio, hora_fin, estado } = req.body;
        if (![nombre, objetivo, periodo, fecha_eleccion, hora_inicio, hora_fin].every(Boolean))
            return res.status(400).json({ mensaje: 'Completa todos los campos' });
        if (hora_inicio >= hora_fin)
            return res.status(400).json({ mensaje: 'La hora inicial debe ser menor que la final' });
        if (estado && !['Pendiente', 'Activo', 'Finalizado'].includes(estado))
            return res.status(400).json({ mensaje: 'Estado no válido' });
        const [r] = await db.query(`UPDATE procesos SET nombre=?, objetivo=?, periodo=?, fecha_eleccion=?,
       hora_inicio=?, hora_fin=?, estado=COALESCE(?, estado) WHERE id=?`, [nombre, objetivo, periodo, fecha_eleccion, hora_inicio, hora_fin, estado || null, req.params.id]);
        if (!r.affectedRows)
            return res.status(404).json({ mensaje: 'Proceso no encontrado' });
        res.json({ mensaje: 'Proceso actualizado' });
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al actualizar proceso' });
    }
};
exports.activar = async (req, res) => {
    try {
        const id = req.params.id;
        const [candidatos] = await db.query('SELECT id FROM candidatos WHERE proceso_id=?', [id]);
        if (candidatos.length < 1 || candidatos.length > 5)
            return res.status(400).json({ mensaje: 'El proceso debe tener entre 1 y 5 candidatos' });
        for (const c of candidatos) {
            const [p] = await db.query('SELECT COUNT(*) AS total FROM propuestas WHERE candidato_id=?', [c.id]);
            if (p[0].total < 3)
                return res.status(400).json({ mensaje: `El candidato ${c.id} necesita al menos 3 propuestas` });
        }
        const [r] = await db.query("UPDATE procesos SET estado='Activo' WHERE id=? AND estado='Pendiente'", [id]);
        if (!r.affectedRows)
            return res.status(400).json({ mensaje: 'No existe el proceso o no está pendiente' });
        res.json({ mensaje: 'Proceso activado correctamente' });
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al activar proceso' });
    }
};
exports.finalizar = async (req, res) => {
    try {
        const [r] = await db.query("UPDATE procesos SET estado='Finalizado' WHERE id=? AND estado='Activo'", [req.params.id]);
        if (!r.affectedRows)
            return res.status(400).json({ mensaje: 'No existe un proceso activo con ese ID' });
        res.json({ mensaje: 'Proceso finalizado' });
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al finalizar proceso' });
    }
};
exports.eliminar = async (req, res) => {
    try {
        const [r] = await db.query("DELETE FROM procesos WHERE id=? AND estado='Pendiente'", [req.params.id]);
        if (!r.affectedRows)
            return res.status(400).json({ mensaje: 'No se puede eliminar: verifica que exista y esté pendiente, y que no tenga registros asociados' });
        res.json({ mensaje: 'Proceso eliminado' });
    }
    catch (e) {
        res.status(500).json({ mensaje: 'No se pudo eliminar; puede tener datos asociados' });
    }
};
