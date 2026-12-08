const CONFIG = {
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxJVUoelKT3tz2aEtKvcRXDWXxw6tXX6fen70Dpu0UQYyVeO8vjwQ8gtIVKY9XjW4nP/exec',
  STORAGE_KEY: 'dogsultorias_egw_data_v2'
};

const CAMPOS_POR_SERVICIO = {
  'Inseminación': ['Protocolo / Tipo (IATF o celo natural)', 'Cantidad de vientres inseminados', 'Toro / Genética utilizada'],
  'Exámenes andrológicos a toros': ['Cantidad de toros evaluados', 'Circunferencia escrotal / Calidad seminal', 'Aptos vs. No aptos'],
  'Ecografías': ['Cantidad de hembras revisadas', 'Preñadas vs. Vacías (%)', 'Días de gestación promedio'],
  'Palpación': ['Cantidad de vientres palpados', 'Estado reproductivo / Ciclicidad', 'Condición corporal promedio'],
  'Selección de hembras': ['Cantidad evaluada / Seleccionadas', 'Categoría (vaquillas, vacas)', 'Criterio fenotípico / productivo'],
  'Selección de toros': ['Cantidad evaluada / Seleccionados', 'Raza / Línea genética', 'Aplomos y conformación'],
  'Consultoría general': ['Estado de pasturas y carga animal', 'Manejo sanitario y nutricional', 'Recomendación según objetivo del cliente']
};

let state = {
  isOnline: navigator.onLine,
  citas: [],
  clientes: [],
  trabajos: []
};

function loadState() {
  try {
    const saved = localStorage.getItem(CONFIG.STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      state.citas = Array.isArray(parsed.citas) ? parsed.citas : [];
      state.clientes = Array.isArray(parsed.clientes) ? parsed.clientes : [];
      state.trabajos = Array.isArray(parsed.trabajos) ? parsed.trabajos : [];
    }
  } catch (err) {
    console.error('Error leyendo datos locales:', err);
  }
}

function saveState() {
  localStorage.setItem(
    CONFIG.STORAGE_KEY,
    JSON.stringify({
      citas: state.citas,
      clientes: state.clientes,
      trabajos: state.trabajos
    })
  );
  renderAll();
}

function getPendientesCount() {
  return [
    ...state.citas.filter((i) => i.estado_sincronizacion !== 'sincronizado'),
    ...state.clientes.filter((i) => i.estado_sincronizacion !== 'sincronizado'),
    ...state.trabajos.filter((i) => i.estado_sincronizacion !== 'sincronizado')
  ].length;
}

function updateConnectionBadge() {
  const btn = document.getElementById('syncStatusBtn');
  const text = document.getElementById('syncStatusText');
  const pendientes = getPendientesCount();

  if (btn && text) {
    if (state.isOnline) {
      btn.classList.remove('offline');
      text.textContent = pendientes > 0 ? `En línea (${pendientes} pend.)` : 'En línea';
    } else {
      btn.classList.add('offline');
      text.textContent = pendientes > 0 ? `Modo Offline (${pendientes} pend.)` : 'Modo Offline';
    }
  }

  const statPend = document.getElementById('statPendientes');
  if (statPend) statPend.textContent = String(pendientes);
}

function renderCamposDinamicos() {
  const tipo = document.getElementById('trabajoTipo')?.value || 'Inseminación';
  const contenedor = document.getElementById('camposDinamicosTrabajo');
  if (!contenedor) return;

  const campos = CAMPOS_POR_SERVICIO[tipo] || [];
  contenedor.innerHTML = `
    <div class="dynamic-title">Datos específicos: ${tipo}</div>
    <div class="form-row">
      ${campos
        .map(
          (label, idx) => `
        <div class="field" style="margin-bottom:6px;">
          <label for="dynField_${idx}">${label}</label>
          <input id="dynField_${idx}" class="input dyn-input" data-label="${label}" type="text" />
        </div>`
        )
        .join('')}
    </div>
  `;
}

function overlaps(inicioA, finA, inicioB, finB) {
  return inicioA < finB && finA > inicioB;
}

function handleCitaSubmit(e) {
  e.preventDefault();
  const errorBox = document.getElementById('agendaError');
  errorBox.style.display = 'none';
  errorBox.textContent = '';

  const fecha = document.getElementById('citaFecha').value;
  const horaInicio = document.getElementById('citaInicio').value;
  const horaFin = document.getElementById('citaFin').value;
  const cliente = document.getElementById('citaCliente').value.trim();
  const servicio = document.getElementById('citaServicio').value;
  const notas = document.getElementById('citaNotas')?.value.trim() || '';

  if (!fecha || !horaInicio || !horaFin || !cliente) return;

  if (horaFin <= horaInicio) {
    errorBox.textContent = 'La hora de fin debe ser posterior a la hora de inicio.';
    errorBox.style.display = 'block';
    return;
  }

  const choque = state.citas.find(
    (c) => c.fecha === fecha && overlaps(horaInicio, horaFin, c.hora_inicio, c.hora_fin)
  );

  if (choque) {
    errorBox.textContent = `Conflicto de horario: ya existe una cita con "${choque.cliente_estancia}" de ${choque.hora_inicio} a ${choque.hora_fin}.`;
    errorBox.style.display = 'block';
    return;
  }

  state.citas.push({
    id: `cita_${Date.now()}`,
    fecha,
    hora_inicio: horaInicio,
    hora_fin: horaFin,
    cliente_estancia: cliente,
    tipo_trabajo: servicio,
    notas,
    estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
  });

  saveState();
  e.target.reset();
  if (state.isOnline) sincronizarConGoogle();
}

function handleClienteSubmit(e) {
  e.preventDefault();
  const nombre = document.getElementById('clienteNombre').value.trim();
  if (!nombre) return;

  state.clientes.push({
    id: `cli_${Date.now()}`,
    nombre_productor_estancia: nombre,
    telefono_contacto: document.getElementById('clienteTelefono').value.trim(),
    ubicacion_campo: document.getElementById('clienteUbicacion').value.trim(),
    objetivo_productivo: document.getElementById('clienteObjetivo').value.trim(),
    observaciones: document.getElementById('clienteObs')?.value.trim() || '',
    estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
  });

  saveState();
  e.target.reset();
  if (state.isOnline) sincronizarConGoogle();
}

function handleTrabajoSubmit(e) {
  e.preventDefault();
  const fecha = document.getElementById('trabajoFecha').value;
  const cliente = document.getElementById('trabajoCliente').value.trim();
  const tipo = document.getElementById('trabajoTipo').value;
  if (!fecha || !cliente) return;

  const extras = Array.from(document.querySelectorAll('.dyn-input'))
    .map((inp) => (inp.value.trim() ? `${inp.dataset.label}: ${inp.value.trim()}` : ''))
    .filter(Boolean)
    .join(' | ');

  const general = document.getElementById('trabajoHallazgos').value.trim();
  const hallazgosCompletos = [extras, general].filter(Boolean).join(' — ');

  state.trabajos.push({
    id: `trab_${Date.now()}`,
    fecha,
    cliente_estancia: cliente,
    tipo_trabajo: tipo,
    hallazgos_detalles: hallazgosCompletos,
    insumos: document.getElementById('trabajoInsumos').value.trim(),
    estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
  });

  saveState();
  e.target.reset();
  renderCamposDinamicos();
  if (state.isOnline) sincronizarConGoogle();
}

async function sincronizarConGoogle() {
  if (!state.isOnline) return;
  if (!CONFIG.APPS_SCRIPT_URL || CONFIG.APPS_SCRIPT_URL.startsWith('TU_URL_')) return;

  const payload = {
    citas: state.citas.filter((i) => i.estado_sincronizacion !== 'sincronizado'),
    clientes: state.clientes.filter((i) => i.estado_sincronizacion !== 'sincronizado'),
    trabajos: state.trabajos.filter((i) => i.estado_sincronizacion !== 'sincronizado')
  };

  if (!payload.citas.length && !payload.clientes.length && !payload.trabajos.length) {
    updateConnectionBadge();
    return;
  }

  try {
    await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    state.citas.forEach((i) => { i.estado_sincronizacion = 'sincronizado'; });
    state.clientes.forEach((i) => { i.estado_sincronizacion = 'sincronizado'; });
    state.trabajos.forEach((i) => { i.estado_sincronizacion = 'sincronizado'; });
    saveState();
  } catch (err) {
    console.warn('Error sincronizando con Google Sheets:', err);
  }
}

/* Descargas manuales (CSV compatible con Excel y Google Sheets) */
function escapeCsvCell(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

function downloadCsv(filename, rows) {
  const csvContent = '\uFEFF' + rows.map((r) => r.map(escapeCsvCell).join(';')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function descargarCitasGeneral() {
  const rows = [
    ['Fecha', 'Hora Inicio', 'Hora Fin', 'Cliente / Estancia', 'Tipo de Trabajo', 'Notas', 'Estado Sincronización'],
    ...state.citas.map((c) => [c.fecha, c.hora_inicio, c.hora_fin, c.cliente_estancia, c.tipo_trabajo, c.notas, c.estado_sincronizacion])
  ];
  downloadCsv('Dogsultorias_EGW_Citas.csv', rows);
}

function descargarClientesGeneral() {
  const rows = [
    ['Productor / Estancia', 'Teléfono', 'Ubicación / Campo', 'Objetivo Productivo', 'Observaciones'],
    ...state.clientes.map((cl) => [cl.nombre_productor_estancia, cl.telefono_contacto, cl.ubicacion_campo, cl.objetivo_productivo, cl.observaciones])
  ];
  downloadCsv('Dogsultorias_EGW_Clientes.csv', rows);
}

function descargarTrabajosGeneral() {
  const rows = [
    ['Fecha', 'Cliente / Estancia', 'Tipo de Trabajo', 'Hallazgos / Detalles', 'Insumos', 'Estado Sincronización'],
    ...state.trabajos.map((t) => [t.fecha, t.cliente_estancia, t.tipo_trabajo, t.hallazgos_detalles, t.insumos, t.estado_sincronizacion])
  ];
  downloadCsv('Dogsultorias_EGW_Trabajos.csv', rows);
}

function descargarTodoGeneral() {
  const rows = [
    ['Módulo', 'Fecha / Campo 1', 'Detalle 1', 'Detalle 2', 'Detalle 3', 'Estado'],
    ...state.citas.map((c) => ['CITA', `${c.fecha} ${c.hora_inicio}-${c.hora_fin}`, c.cliente_estancia, c.tipo_trabajo, c.notas, c.estado_sincronizacion]),
    ...state.clientes.map((cl) => ['CLIENTE', cl.nombre_productor_estancia, cl.telefono_contacto, cl.ubicacion_campo, cl.objetivo_productivo, cl.estado_sincronizacion]),
    ...state.trabajos.map((t) => ['TRABAJO', t.fecha, t.cliente_estancia, t.tipo_trabajo, `${t.hallazgos_detalles} | Insumos: ${t.insumos}`, t.estado_sincronizacion])
  ];
  downloadCsv('Dogsultorias_EGW_Respaldo_Completo.csv', rows);
}

function descargarClienteIndividual(clienteId) {
  const cl = state.clientes.find((item) => item.id === clienteId);
  if (!cl) return;

  const nombre = cl.nombre_productor_estancia;
  const citasCliente = state.citas.filter((c) => c.cliente_estancia.toLowerCase() === nombre.toLowerCase());
  const trabajosCliente = state.trabajos.filter((t) => t.cliente_estancia.toLowerCase() === nombre.toLowerCase());

  const rows = [
    ['Ficha de Cliente', 'Productor / Estancia', 'Teléfono', 'Ubicación', 'Objetivo Productivo', 'Observaciones'],
    ['Datos', cl.nombre_productor_estancia, cl.telefono_contacto, cl.ubicacion_campo, cl.objetivo_productivo, cl.observaciones],
    [],
    ['Citas asociadas', 'Fecha', 'Horario', 'Servicio', 'Notas', 'Estado'],
    ...citasCliente.map((c) => ['Cita', c.fecha, `${c.hora_inicio}-${c.hora_fin}`, c.tipo_trabajo, c.notas, c.estado_sincronizacion]),
    [],
    ['Trabajos asociados', 'Fecha', 'Servicio', 'Hallazgos / Detalles', 'Insumos', 'Estado'],
    ...trabajosCliente.map((t) => ['Trabajo', t.fecha, t.tipo_trabajo, t.hallazgos_detalles, t.insumos, t.estado_sincronizacion])
  ];

  const safeName = nombre.replace(/[^a-zA-Z0-9_-]/g, '_');
  downloadCsv(`Cliente_${safeName}.csv`, rows);
}

function descargarTrabajoIndividual(trabajoId) {
  const t = state.trabajos.find((item) => item.id === trabajoId);
  if (!t) return;

  const rows = [
    ['Fecha', 'Cliente / Estancia', 'Tipo de Trabajo', 'Hallazgos / Detalles', 'Insumos', 'Estado Sincronización'],
    [t.fecha, t.cliente_estancia, t.tipo_trabajo, t.hallazgos_detalles, t.insumos, t.estado_sincronizacion]
  ];

  const safeClient = (t.cliente_estancia || 'Registro').replace(/[^a-zA-Z0-9_-]/g, '_');
  downloadCsv(`Trabajo_${t.fecha}_${safeClient}.csv`, rows);
}

function renderAll() {
  document.getElementById('statCitas').textContent = String(state.citas.length);
  document.getElementById('statClientes').textContent = String(state.clientes.length);
  document.getElementById('statTrabajos').textContent = String(state.trabajos.length);

  const listaCitas = document.getElementById('listaCitas');
  if (listaCitas) {
    listaCitas.innerHTML = state.citas.length
      ? state.citas
          .map((c) => {
            const ok = c.estado_sincronizacion === 'sincronizado';
            return `<div class="list-item coral-left">
              <div class="item-main">
                <div class="item-title">${c.cliente_estancia} — ${c.tipo_trabajo}</div>
                <div class="item-meta">${c.fecha} · ${c.hora_inicio} a ${c.hora_fin} ${c.notas ? `· ${c.notas}` : ''}</div>
              </div>
              <div class="item-actions">
                <span class="pill ${ok ? 'pill-sync' : 'pill-pend'}">${c.estado_sincronizacion}</span>
              </div>
            </div>`;
          })
          .join('')
      : '<p class="section-desc">No hay citas cargadas todavía.</p>';
  }

  const filtro = (document.getElementById('buscarClienteInput')?.value || '').toLowerCase().trim();
  const clientesFiltrados = state.clientes.filter(
    (cl) =>
      !filtro ||
      cl.nombre_productor_estancia.toLowerCase().includes(filtro) ||
      (cl.ubicacion_campo || '').toLowerCase().includes(filtro) ||
      (cl.objetivo_productivo || '').toLowerCase().includes(filtro)
  );

  const listaClientes = document.getElementById('listaClientes');
  if (listaClientes) {
    listaClientes.innerHTML = clientesFiltrados.length
      ? clientesFiltrados
          .map(
            (cl) => `<div class="list-item">
              <div class="item-main">
                <div class="item-title">${cl.nombre_productor_estancia}</div>
                <div class="item-meta">${cl.ubicacion_campo || 'Sin ubicación'} · Tel: ${cl.telefono_contacto || 'N/D'} · Objetivo: ${cl.objetivo_productivo || 'No especificado'}</div>
              </div>
              <div class="item-actions">
                <button class="btn btn-outline btn-sm" type="button" onclick="descargarClienteIndividual('${cl.id}')">Descargar cliente</button>
              </div>
            </div>`
          )
          .join('')
      : '<p class="section-desc">No hay clientes para mostrar.</p>';
  }

  const listaTrabajos = document.getElementById('listaTrabajos');
  if (listaTrabajos) {
    listaTrabajos.innerHTML = state.trabajos.length
      ? state.trabajos
          .map((t) => {
            const ok = t.estado_sincronizacion === 'sincronizado';
            return `<div class="list-item coral-left">
              <div class="item-main">
                <div class="item-title">${t.cliente_estancia} <span class="pill pill-service">${t.tipo_trabajo}</span></div>
                <div class="item-meta">Fecha: ${t.fecha} · ${t.hallazgos_detalles || 'Sin observaciones'} ${t.insumos ? `· Insumos: ${t.insumos}` : ''}</div>
              </div>
              <div class="item-actions">
                <span class="pill ${ok ? 'pill-sync' : 'pill-pend'}">${t.estado_sincronizacion}</span>
                <button class="btn btn-outline btn-sm" type="button" onclick="descargarTrabajoIndividual('${t.id}')">Descargar trabajo</button>
              </div>
            </div>`;
          })
          .join('')
      : '<p class="section-desc">No hay trabajos registrados todavía.</p>';
  }

  const notif = document.getElementById('notificacionesResumen');
  if (notif) {
    notif.textContent = `Tenés ${state.citas.length} cita(s) agendada(s), ${state.clientes.length} cliente(s) registrado(s) y ${getPendientesCount()} registro(s) pendiente(s) de sincronizar con Google Sheets.`;
  }

  updateConnectionBadge();
}

function initNavigation() {
  const buttons = document.querySelectorAll('.nav-item');
  const views = document.querySelectorAll('.view-panel');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-target');
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      views.forEach((v) => v.classList.toggle('active', v.id === target));
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadState();
  initNavigation();
  renderCamposDinamicos();
  renderAll();

  document.getElementById('trabajoTipo')?.addEventListener('change', renderCamposDinamicos);
  document.getElementById('buscarClienteInput')?.addEventListener('input', renderAll);
  document.getElementById('formCita')?.addEventListener('submit', handleCitaSubmit);
  document.getElementById('formCliente')?.addEventListener('submit', handleClienteSubmit);
  document.getElementById('formTrabajo')?.addEventListener('submit', handleTrabajoSubmit);
  document.getElementById('btnSyncNow')?.addEventListener('click', sincronizarConGoogle);

  document.getElementById('syncStatusBtn')?.addEventListener('click', () => {
    state.isOnline = !state.isOnline;
    updateConnectionBadge();
    if (state.isOnline) sincronizarConGoogle();
  });

  window.addEventListener('online', () => {
    state.isOnline = true;
    updateConnectionBadge();
    sincronizarConGoogle();
  });

  window.addEventListener('offline', () => {
    state.isOnline = false;
    updateConnectionBadge();
  });
});
