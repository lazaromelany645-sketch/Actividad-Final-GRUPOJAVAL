const $ = (id) => document.getElementById(id);
const state = { personas: [], procesos: [], candidatos: [], selectedCandidate: null, voter: null };
const api = async (url, options = {}) => {
    const response = await fetch('/api' + url, {
        headers: { 'Content-Type': 'application/json' },
        ...options
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok)
        throw new Error(data.mensaje || 'Ocurrió un error en la solicitud');
    return data;
};
const showAlert = (message, error = false) => {
    const box = $('alert');
    box.textContent = message;
    box.className = 'alert' + (error ? ' error' : '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => box.classList.add('hidden'), 5000);
};
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function go(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    $('page-' + page).classList.add('active');
    document.querySelectorAll('.nav-link').forEach(b => b.classList.toggle('active', b.dataset.page === page));
    const titles = { inicio: 'Panel principal', personas: 'Trabajadores', procesos: 'Procesos electorales', equipos: 'Equipos y propuestas', votar: 'Votación', resultados: 'Resultados electorales' };
    $('page-title').textContent = titles[page];
    if (page === 'resultados')
        loadResults();
}
document.querySelectorAll('.nav-link').forEach(b => b.addEventListener('click', () => go(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
async function loadAll() {
    try {
        [state.personas, state.procesos, state.candidatos] = await Promise.all([
            api('/personas'), api('/procesos'), api('/candidatos')
        ]);
        renderPersonas();
        renderProcesos();
        renderCandidateTables();
        fillSelects();
        updateHome();
    }
    catch (e) {
        showAlert(e.message + '. Verifica MySQL y el archivo .env.', true);
    }
}
function updateHome() {
    $('stat-personas').textContent = state.personas.filter(p => Number(p.estado) === 1).length;
    $('stat-procesos').textContent = state.procesos.length;
    api('/resultados').then(rows => $('stat-votos').textContent = rows.reduce((n, r) => n + Number(r.total_votos || 0), 0)).catch(() => $('stat-votos').textContent = '0');
    $('home-processes').innerHTML = state.procesos.map(p => `<article class="process-card"><span class="pill ${p.estado}">${escapeHtml(p.estado)}</span><h3>${escapeHtml(p.nombre)}</h3><p>${escapeHtml(p.objetivo)}</p><p>Elección: ${escapeHtml(String(p.fecha_eleccion).slice(0, 10))} · ${escapeHtml(p.hora_inicio)}–${escapeHtml(p.hora_fin)}</p></article>`).join('') || '<p class="muted">Todavía no hay procesos registrados.</p>';
}
function renderPersonas(filter = '') {
    const term = filter.toLowerCase();
    $('personas-table').innerHTML = state.personas.filter(p => `${p.dni} ${p.nombres} ${p.apellidos}`.toLowerCase().includes(term)).map(p => `<tr><td>${p.id}</td><td>${escapeHtml(p.dni)}</td><td>${escapeHtml(p.apellidos + ', ' + p.nombres)}</td><td>${escapeHtml(p.genero)}</td><td>${escapeHtml(p.tipo_contrato)}</td><td><span class="pill">${Number(p.estado) ? 'Activo' : 'Inactivo'}</span></td><td><button class="action-btn" onclick="editPersona(${p.id})">Editar</button><button class="action-btn danger" onclick="deletePersona(${p.id})">Desactivar</button></td></tr>`).join('') || '<tr><td colspan="7">No hay trabajadores para mostrar.</td></tr>';
}
$('persona-search').addEventListener('input', e => renderPersonas(e.target.value));
function clearPersona() { $('persona-form').reset(); $('persona-id').value = ''; $('persona-form-title').textContent = 'Registrar trabajador'; }
$('persona-cancel').addEventListener('click', clearPersona);
window.editPersona = id => {
    const p = state.personas.find(x => x.id === id);
    if (!p)
        return;
    $('persona-id').value = p.id;
    $('persona-dni').value = p.dni;
    $('persona-apellidos').value = p.apellidos;
    $('persona-nombres').value = p.nombres;
    $('persona-genero').value = p.genero;
    $('persona-fecha').value = String(p.fecha_nacimiento).slice(0, 10);
    $('persona-contrato').value = p.tipo_contrato;
    $('persona-form-title').textContent = 'Actualizar trabajador';
    window.scrollTo({ top: 0, behavior: 'smooth' });
};
window.deletePersona = async (id) => {
    if (!confirm('¿Deseas desactivar este trabajador?'))
        return;
    try {
        await api('/personas/' + id, { method: 'DELETE' });
        showAlert('Trabajador desactivado');
        await loadAll();
    }
    catch (e) {
        showAlert(e.message, true);
    }
};
$('persona-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = $('persona-id').value;
    const body = { dni: $('persona-dni').value, apellidos: $('persona-apellidos').value, nombres: $('persona-nombres').value,
        genero: $('persona-genero').value, fecha_nacimiento: $('persona-fecha').value, tipo_contrato: $('persona-contrato').value };
    try {
        await api('/personas' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
        showAlert(id ? 'Trabajador actualizado' : 'Trabajador registrado');
        clearPersona();
        await loadAll();
    }
    catch (e) {
        showAlert(e.message, true);
    }
});
function renderProcesos() {
    $('process-list').innerHTML = state.procesos.map(p => `<article class="process-card"><span class="pill ${p.estado}">${escapeHtml(p.estado)}</span><h3>${escapeHtml(p.nombre)}</h3><p>${escapeHtml(p.objetivo)}</p><p><b>Periodo:</b> ${escapeHtml(p.periodo)} · <b>Fecha:</b> ${escapeHtml(String(p.fecha_eleccion).slice(0, 10))}</p><p><b>Horario:</b> ${escapeHtml(p.hora_inicio)} a ${escapeHtml(p.hora_fin)}</p><div class="form-actions">${p.estado === 'Pendiente' ? `<button class="action-btn" onclick="activateProcess(${p.id})">Activar</button>` : ''}${p.estado === 'Activo' ? `<button class="action-btn" onclick="finishProcess(${p.id})">Finalizar</button>` : ''}<button class="action-btn danger" onclick="deleteProcess(${p.id})">Eliminar</button></div></article>`).join('') || '<p class="muted">No hay procesos registrados.</p>';
}
function clearProceso() { $('proceso-form').reset(); $('proceso-id').value = ''; $('proceso-form-title').textContent = 'Crear proceso electoral'; }
$('proceso-cancel').addEventListener('click', clearProceso);
$('proceso-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = $('proceso-id').value;
    const body = { nombre: $('proceso-nombre').value, periodo: $('proceso-periodo').value, objetivo: $('proceso-objetivo').value,
        fecha_eleccion: $('proceso-fecha').value, hora_inicio: $('proceso-inicio').value, hora_fin: $('proceso-fin').value };
    try {
        await api('/procesos' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
        showAlert('Proceso guardado');
        clearProceso();
        await loadAll();
    }
    catch (e) {
        showAlert(e.message, true);
    }
});
window.activateProcess = async (id) => { if (!confirm('¿Activar este proceso? Verifica que cada equipo tenga al menos 3 propuestas.'))
    return; try {
    await api(`/procesos/${id}/activar`, { method: 'PATCH' });
    showAlert('Proceso activado');
    await loadAll();
}
catch (e) {
    showAlert(e.message, true);
} };
window.finishProcess = async (id) => { if (!confirm('¿Finalizar este proceso?'))
    return; try {
    await api(`/procesos/${id}/finalizar`, { method: 'PATCH' });
    showAlert('Proceso finalizado');
    await loadAll();
}
catch (e) {
    showAlert(e.message, true);
} };
window.deleteProcess = async (id) => { if (!confirm('¿Eliminar este proceso pendiente?'))
    return; try {
    await api('/procesos/' + id, { method: 'DELETE' });
    showAlert('Proceso eliminado');
    await loadAll();
}
catch (e) {
    showAlert(e.message, true);
} };
function fillSelects() {
    const opts = state.procesos.map(p => `<option value="${p.id}">${escapeHtml(p.nombre)} (${escapeHtml(p.estado)})</option>`).join('');
    ['cand-proceso', 'vote-proceso', 'results-process'].forEach(id => $(id).innerHTML = opts || '<option value="">No hay procesos</option>');
    $('prop-candidato').innerHTML = state.candidatos.map(c => `<option value="${c.id}">${escapeHtml(c.nombre_equipo)} — ${escapeHtml(c.proceso || '')}</option>`).join('') || '<option value="">No hay equipos</option>';
}
function renderCandidateTables() {
    $('candidatos-table').innerHTML = state.candidatos.map(c => `<tr><td>${escapeHtml(c.proceso || '')}</td><td>${escapeHtml(c.nombre_equipo)}</td><td>${escapeHtml(c.slogan)}</td><td><span class="pill" id="prop-count-${c.id}">Cargando...</span></td></tr>`).join('') || '<tr><td colspan="4">No hay equipos registrados.</td></tr>';
    state.candidatos.forEach(async (c) => { try {
        const ps = await api('/propuestas/candidato/' + c.id);
        const el = $('prop-count-' + c.id);
        if (el)
            el.textContent = ps.length + ' propuestas';
    }
    catch { } });
}
$('candidato-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        await api('/candidatos', { method: 'POST', body: JSON.stringify({ proceso_id: $('cand-proceso').value, nombre_equipo: $('cand-nombre').value, slogan: $('cand-slogan').value }) });
        showAlert('Equipo candidato registrado');
        e.target.reset();
        await loadAll();
    }
    catch (e) {
        showAlert(e.message, true);
    }
});
$('propuesta-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        await api('/propuestas', { method: 'POST', body: JSON.stringify({ candidato_id: $('prop-candidato').value, descripcion: $('prop-descripcion').value }) });
        showAlert('Propuesta agregada');
        e.target.reset();
        renderCandidateTables();
    }
    catch (e) {
        showAlert(e.message, true);
    }
});
$('validate-voter').addEventListener('submit', async (e) => {
    e.preventDefault();
    state.voter = null;
    state.selectedCandidate = null;
    $('vote-step').classList.add('hidden');
    $('confirm-vote').disabled = true;
    try {
        const data = await api('/votos/validar', { method: 'POST', body: JSON.stringify({ dni: $('vote-dni').value, proceso_id: $('vote-proceso').value }) });
        state.voter = { dni: $('vote-dni').value, proceso_id: $('vote-proceso').value };
        $('voter-message').textContent = data.mensaje;
        $('voter-name').textContent = `Bienvenido/a, ${data.trabajador.nombres} ${data.trabajador.apellidos}.`;
        const candidates = await api('/candidatos/proceso/' + state.voter.proceso_id);
        const full = await Promise.all(candidates.map(async (c) => ({ ...c, propuestas: await api('/propuestas/candidato/' + c.id) })));
        $('vote-candidates').innerHTML = full.map(c => `<label class="candidate-option"><input type="radio" name="candidate" value="${c.id}"><h4>${escapeHtml(c.nombre_equipo)}</h4><p>${escapeHtml(c.slogan)}</p><ul>${c.propuestas.map(p => `<li>${escapeHtml(p.descripcion)}</li>`).join('')}</ul></label>`).join('') || '<p>No hay equipos disponibles.</p>';
        document.querySelectorAll('input[name="candidate"]').forEach(r => r.addEventListener('change', () => { state.selectedCandidate = r.value; document.querySelectorAll('.candidate-option').forEach(el => el.classList.remove('selected')); r.closest('.candidate-option').classList.add('selected'); $('confirm-vote').disabled = false; }));
        $('vote-step').classList.remove('hidden');
    }
    catch (err) {
        $('voter-message').textContent = err.message;
        showAlert(err.message, true);
    }
});
$('confirm-vote').addEventListener('click', async () => {
    if (!state.voter || !state.selectedCandidate)
        return;
    const chosen = document.querySelector('input[name="candidate"]:checked')?.closest('.candidate-option')?.querySelector('h4')?.textContent || 'el equipo seleccionado';
    if (!confirm(`¿Está seguro que desea votar por ${chosen}? Esta acción no se puede deshacer.`))
        return;
    try {
        const data = await api('/votos', { method: 'POST', body: JSON.stringify({ ...state.voter, candidato_id: state.selectedCandidate, confirmar: true }) });
        showAlert(data.mensaje);
        $('vote-step').classList.add('hidden');
        $('validate-voter').reset();
        $('voter-message').textContent = 'Gracias por participar.';
    }
    catch (e) {
        showAlert(e.message, true);
    }
});
async function loadResults() {
    try {
        const rows = await api('/resultados');
        const id = $('results-process').value || state.procesos[0]?.id;
        $('results-process').innerHTML = state.procesos.map(p => `<option value="${p.id}">${escapeHtml(p.nombre)}</option>`).join('');
        if (!id) {
            $('results-list').innerHTML = '<p class="muted">No hay procesos para mostrar.</p>';
            return;
        }
        $('results-process').value = id;
        const data = await api('/resultados/' + id);
        const total = data.resultados.reduce((n, r) => n + Number(r.total_votos), 0);
        $('results-summary').innerHTML = `<article class="stat-card"><span>Proceso</span><strong style="font-size:17px">${escapeHtml(data.proceso.nombre)}</strong><small>${escapeHtml(data.proceso.estado)}</small></article><article class="stat-card"><span>Total de votos</span><strong>${total}</strong><small>Votos registrados</small></article><article class="stat-card"><span>Equipos participantes</span><strong>${data.resultados.length}</strong><small>Candidaturas registradas</small></article>`;
        $('results-list').innerHTML = data.resultados.map(r => `<article class="result-card"><div class="result-top"><strong>${escapeHtml(r.nombre_equipo)}</strong><span>${r.total_votos} votos · ${r.porcentaje}%</span></div><div class="bar"><span style="width:${Math.min(100, Number(r.porcentaje))}%"></span></div><small class="muted">${escapeHtml(r.slogan)}</small></article>`).join('');
    }
    catch (e) {
        showAlert(e.message, true);
    }
}
$('results-process').addEventListener('change', loadResults);
$('refresh-results').addEventListener('click', loadResults);
loadAll();
