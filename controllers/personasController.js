const db = require('../config/database');
exports.listar = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM personas ORDER BY id DESC');
        res.json(rows);
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al listar trabajadores', detalle: e.message });
    }
};
exports.buscar = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM personas WHERE id = ?', [req.params.id]);
        if (!rows.length)
            return res.status(404).json({ mensaje: 'Trabajador no encontrado' });
        res.json(rows[0]);
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al buscar trabajador' });
    }
};
exports.registrar = async (req, res) => {
    try {
        const { dni, apellidos, nombres, genero, fecha_nacimiento, tipo_contrato } = req.body;
        if (![dni, apellidos, nombres, genero, fecha_nacimiento, tipo_contrato].every(Boolean))
            return res.status(400).json({ mensaje: 'Completa todos los campos' });
        if (!/^\d{8}$/.test(dni))
            return res.status(400).json({ mensaje: 'El DNI debe tener 8 dígitos' });
        const [r] = await db.query(`INSERT INTO personas (dni, apellidos, nombres, genero, fecha_nacimiento, tipo_contrato)
       VALUES (?, ?, ?, ?, ?, ?)`, [dni, apellidos, nombres, genero, fecha_nacimiento, tipo_contrato]);
        res.status(201).json({ mensaje: 'Trabajador registrado', id: r.insertId });
    }
    catch (e) {
        res.status(e.code === 'ER_DUP_ENTRY' ? 409 : 500).json({
            mensaje: e.code === 'ER_DUP_ENTRY' ? 'Ese DNI ya está registrado' : 'Error al registrar trabajador'
        });
    }
};
exports.actualizar = async (req, res) => {
    try {
        const { dni, apellidos, nombres, genero, fecha_nacimiento, tipo_contrato, estado } = req.body;
        if (![dni, apellidos, nombres, genero, fecha_nacimiento, tipo_contrato].every(v => v !== undefined && v !== ''))
            return res.status(400).json({ mensaje: 'Completa todos los campos' });
        const [r] = await db.query(`UPDATE personas SET dni=?, apellidos=?, nombres=?, genero=?, fecha_nacimiento=?,
       tipo_contrato=?, estado=? WHERE id=?`, [dni, apellidos, nombres, genero, fecha_nacimiento, tipo_contrato, estado === false || stateOff(estado) ? 0 : 1, req.params.id]);
        if (!r.affectedRows)
            return res.status(404).json({ mensaje: 'Trabajador no encontrado' });
        res.json({ mensaje: 'Trabajador actualizado' });
    }
    catch (e) {
        res.status(e.code === 'ER_DUP_ENTRY' ? 409 : 500).json({ mensaje: 'No se pudo actualizar el trabajador' });
    }
};
function stateOff(value) { return value === 0 || value === '0' || value === 'false'; }
exports.eliminar = async (req, res) => {
    try {
        const [r] = await db.query('UPDATE personas SET estado = FALSE WHERE id = ?', [req.params.id]);
        if (!r.affectedRows)
            return res.status(404).json({ mensaje: 'Trabajador no encontrado' });
        res.json({ mensaje: 'Trabajador desactivado correctamente' });
    }
    catch (e) {
        res.status(500).json({ mensaje: 'No se pudo desactivar el trabajador' });
    }
};
