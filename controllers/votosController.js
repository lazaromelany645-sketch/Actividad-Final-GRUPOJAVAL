const db = require('../config/database');
// Verifica identidad, estado del proceso, horario y voto previo.
exports.validarDNI = async (req, res) => {
    try {
        const { dni, proceso_id } = req.body;
        if (!dni || !proceso_id)
            return res.status(400).json({ mensaje: 'Ingresa DNI y proceso electoral' });
        const [personas] = await db.query('SELECT id,nombres,apellidos FROM personas WHERE dni=? AND estado=TRUE', [dni]);
        if (!personas.length)
            return res.status(404).json({ mensaje: 'DNI no encontrado o trabajador inactivo' });
        const [procesos] = await db.query(`SELECT *, (CURDATE()=fecha_eleccion AND CURTIME() BETWEEN hora_inicio AND hora_fin) AS dentro_horario
       FROM procesos WHERE id=?`, [proceso_id]);
        if (!procesos.length)
            return res.status(404).json({ mensaje: 'Proceso no encontrado' });
        if (procesos[0].estado !== 'Activo' || !procesos[0].dentro_horario)
            return res.status(400).json({ mensaje: 'La votación no está disponible en este momento' });
        const [previo] = await db.query('SELECT id FROM participaciones WHERE proceso_id=? AND persona_id=?', [proceso_id, personas[0].id]);
        if (previo.length)
            return res.status(409).json({ mensaje: 'Ya registraste tu voto en este proceso' });
        res.json({
            mensaje: 'Trabajador habilitado para votar',
            trabajador: { nombres: personas[0].nombres, apellidos: personas[0].apellidos },
            proceso: { id: procesos[0].id, nombre: procesos[0].nombre }
        });
    }
    catch (e) {
        res.status(500).json({ mensaje: 'Error al validar DNI' });
    }
};
// El frontend debe solicitar confirmación explícita antes de llamar este endpoint.
exports.registrar = async (req, res) => {
    const { dni, proceso_id, candidato_id, confirmar } = req.body;
    if (!dni || !proceso_id || !candidato_id || confirmar !== true)
        return res.status(400).json({ mensaje: 'Debes completar los datos y confirmar tu voto' });
    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();
        const [personas] = await conn.query('SELECT id FROM personas WHERE dni=? AND estado=TRUE', [dni]);
        if (!personas.length)
            throw new Error('Trabajador no encontrado o inactivo');
        const personaId = personas[0].id;
        const [procesos] = await conn.query(`SELECT *, (CURDATE()=fecha_eleccion AND CURTIME() BETWEEN hora_inicio AND hora_fin) AS dentro_horario
       FROM procesos WHERE id=? AND estado='Activo' FOR UPDATE`, [proceso_id]);
        if (!procesos.length || !procesos[0].dentro_horario)
            throw new Error('Proceso no activo o fuera del horario');
        const [candidatos] = await conn.query('SELECT id FROM candidatos WHERE id=? AND proceso_id=?', [candidato_id, proceso_id]);
        if (!candidatos.length)
            throw new Error('El candidato no pertenece a este proceso');
        await conn.query('INSERT INTO participaciones (proceso_id,persona_id) VALUES (?,?)', [proceso_id, personaId]);
        await conn.query('INSERT INTO votos (proceso_id,candidato_id) VALUES (?,?)', [proceso_id, candidato_id]);
        await conn.commit();
        res.status(201).json({ mensaje: 'Tu voto fue registrado correctamente. ¡Gracias por participar!' });
    }
    catch (e) {
        await conn.rollback();
        if (e.code === 'ER_DUP_ENTRY')
            return res.status(409).json({ mensaje: 'Ya registraste tu voto en este proceso' });
        res.status(400).json({ mensaje: e.message });
    }
    finally {
        conn.release();
    }
};
