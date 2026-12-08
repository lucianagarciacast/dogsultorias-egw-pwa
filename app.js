const CONFIG = {
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxJVUoelKT3tz2aEtKvcRXDWXxw6tXX6fen70Dpu0UQYyVeO8vjwQ8gtIVKY9XjW4nP/exec',
  STORAGE_KEY: 'dogsultorias_egw_multidevice_v1'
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

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

let state = {
  isOnline: navigator.onLine,
  selectedDate: getTodayStr(),
  selectedClientId: null,
  citas: [],
  clientes: [],
  trabajos: [],
  deleted: {
    citas: [],
    clientes: [],
    trabajos: []
  },
  sentAlerts: {}
};

function loadState() {
  try {
    const raw = localStorage.getItem(CONFIG.STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state.citas = Array.isArray(parsed.citas) ? parsed.citas : [];
      state.clientes = Array.isArray(parsed.clientes) ? parsed.clientes : [];
      state.trabajos = Array.isArray(parsed.trabajos) ? parsed.trabajos : [];
      state.deleted = parsed.deleted || { citas: [], clientes: [], trabajos: [] };
      state.sentAlerts = parsed.sentAlerts || {};
    }
  } catch (err) {
    console.error('Error cargando estado local:', err);
  }
}

function saveState(shouldRender = true) {
  localStorage.setItem(
    CONFIG.STORAGE_KEY,
    JSON.stringify({
      citas: state.citas,
      clientes: state.clientes,
      trabajos: state.trabajos,
      deleted: state.deleted,
      sentAlerts: state.sentAlerts
    })
  );
  if (shouldRender) renderAll();
}

function getPendientesCount() {
  return (
    state.citas.filter((i) => i.estado_sincronizacion !== 'sincronizado').length +
    state.clientes.filter((i) => i.estado_sincronizacion !== 'sincronizado').length +
    state.trabajos.filter((i) => i.estado_sincronizacion !== 'sincronizado').length +
    (state.deleted.citas?.length || 0) +
    (state.deleted.clientes?.length || 0) +
    (state.deleted.trabajos?.length || 0)
  );
}

function updateConnectionBadge() {
  const btn = document.getElementById('syncStatusBtn');
  const text = document.getElementById('syncStatusText');
  const pend = getPendientesCount();
  if (!btn || !text) return;

  if (state.isOnline) {
    btn.classList.remove('offline');
    text.textContent = pend > 0 ? `En línea (${pend} pend.)` : 'En línea';
  } else {
    btn.classList.add('offline');
    text.textContent = pend > 0 ? `Sin conexión (${pend} pend.)` : 'Sin conexión';
  }
}

/* Sincronización multidispositivo con Google Sheets */
async function sincronizarConGoogle() {
  if (!state.isOnline) return;
  if (!CONFIG.APPS_SCRIPT_URL || CONFIG.APPS_SCRIPT_URL.startsWith('TU_URL_')) return;

  const pendientesCitas = state.citas.filter((i) => i.estado_sincronizacion !== 'sincronizado');
  const pendientesClientes = state.clientes.filter((i) => i.estado_sincronizacion !== 'sincronizado');
  const pendientesTrabajos = state.trabajos.filter((i) => i.estado_sincronizacion !== 'sincronizado');

  const tieneEnvios =
    pendientesCitas.length > 0 ||
    pendientesClientes.length > 0 ||
    pendientesTrabajos.length > 0 ||
    (state.deleted.citas?.length || 0) > 0 ||
    (state.deleted.clientes?.length || 0) > 0 ||
    (state.deleted.trabajos?.length || 0) > 0;

  try {
    if (tieneEnvios) {
      await fetch(CONFIG.APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          citas: pendientesCitas,
          clientes: pendientesClientes,
          trabajos: pendientesTrabajos,
          deleted: state.deleted
        })
      });

      state.citas.forEach((i) => { i.estado_sincronizacion = 'sincronizado'; });
      state.clientes.forEach((i) => { i.estado_sincronizacion = 'sincronizado'; });
      state.trabajos.forEach((i) => { i.estado_sincronizacion = 'sincronizado'; });
      state.deleted = { citas: [], clientes: [], trabajos: [] };
    }

    // Descargar estado actualizado desde Google Sheets para otros dispositivos
    const res = await fetch(CONFIG.APPS_SCRIPT_URL);
    if (res.ok) {
      const remote = await res.json();
      if (remote && remote.ok) {
        if (Array.isArray(remote.clientes)) state.clientes = remote.clientes;
        if (Array.isArray(remote.citas)) state.citas = remote.citas;
        if (Array.isArray(remote.trabajos)) state.trabajos = remote.trabajos;
      }
    }

    saveState(true);
  } catch (err) {
    console.warn('Sincronización en espera:', err);
    saveState(true);
  }
}

/* Notificaciones en celular y recordatorio de 6 horas */
async function solicitarPermisoNotificacion() {
  if ('Notification' in window && Notification.permission === 'default') {
    try {
      await Notification.requestPermission();
    } catch (_) {}
  }
}

function dispararNotificacion(key, titulo, cuerpo) {
  if (state.sentAlerts[key]) return;
  state.sentAlerts[key] = true;
  saveState(false);

  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(titulo, { body: cuerpo });
    } catch (_) {}
  }
}

function revisarAlertasYRecordatorios() {
  const ahora = new Date();
  const hoyStr = getTodayStr();

  state.citas.forEach((cita) => {
    if (!cita.fecha || !cita.hora_inicio) return;
    const inicioDt = new Date(`${cita.fecha}T${cita.hora_inicio}:00`);
    if (Number.isNaN(inicioDt.getTime())) return;

    const diffHoras = (inicioDt.getTime() - ahora.getTime()) / (1000 * 60 * 60);
    const alertas = Array.isArray(cita.alertas_horas) ? cita.alertas_horas : [];

    alertas.forEach((h) => {
      if (diffHoras <= h && diffHoras > -0.5) {
        dispararNotificacion(
          `pre_${cita.id}_${h}`,
          `Cita en ${h}h — ${cita.cliente_estancia}`,
          `${cita.tipo_trabajo} a las ${cita.hora_inicio}`
        );
      }
    });

    // Si ya pasó la hora de inicio y no se registró el trabajo, a las 6 horas envía recordatorio
    const tieneTrabajo = state.trabajos.some((t) => t.cita_id === cita.id);
    const horasTranscurridas = (ahora.getTime() - inicioDt.getTime()) / (1000 * 60 * 60);
    if (!tieneTrabajo && horasTranscurridas >= 6) {
      dispararNotificacion(
        `post6h_${cita.id}`,
        `Actualizar trabajo — ${cita.cliente_estancia}`,
        `Pasaron 6 horas desde la cita de ${cita.tipo_trabajo}. Cargá el trabajo realizado.`
      );
    }
  });

  if (state.selectedDate === hoyStr) {
    renderCitasDia();
  }
}

function citaYaInicio(cita) {
  if (!cita.fecha || !cita.hora_inicio) return false;
  const inicioDt = new Date(`${cita.fecha}T${cita.hora_inicio}:00`);
  return !Number.isNaN(inicioDt.getTime()) && new Date() >= inicioDt;
}

/* Carrusel y calendario */
function buildDayCarousel() {
  const cont = document.getElementById('dayCarousel');
  if (!cont) return;

  const base = new Date(`${getTodayStr()}T12:00:00`);
  const dias = [];
  for (let offset = -3; offset <= 14; offset++) {
    const d = new Date(base);
    d.setDate(base.getDate() + offset);
    const iso = d.toISOString().slice(0, 10);
    const dow = d.toLocaleDateString('es-PY', { weekday: 'short' }).replace('.', '');
    const dom = d.getDate();
    dias.push({ iso, dow, dom });
  }

  cont.innerHTML = dias
    .map(
      (item) => `<button class="day-chip ${item.iso === state.selectedDate ? 'active' : ''}" type="button" data-date="${item.iso}">
        <span class="dow">${item.dow}</span>
        <span class="dom">${item.dom}</span>
      </button>`
    )
    .join('');

  cont.querySelectorAll('.day-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedDate = btn.getAttribute('data-date');
      document.getElementById('fullCalendarInput').value = state.selectedDate;
      renderInicio();
    });
  });
}

function renderInicio() {
  buildDayCarousel();
  const hoy = getTodayStr();
  const label = document.getElementById('selectedDateLabel');
  const titulo = document.getElementById('tituloDiaCitas');
  const esHoy = state.selectedDate === hoy;

  if (label) {
    label.textContent = esHoy ? `Hoy · ${state.selectedDate}` : `Fecha · ${state.selectedDate}`;
  }
  if (titulo) {
    titulo.textContent = esHoy ? 'Citas de hoy' : `Citas del ${state.selectedDate}`;
  }

  renderCitasDia();
}

function renderCitasDia() {
  const cont = document.getElementById('listaCitasDia');
  if (!cont) return;

  const citasDia = state.citas
    .filter((c) => c.fecha === state.selectedDate)
    .sort((a, b) => (a.hora_inicio || '').localeCompare(b.hora_inicio || ''));

  if (!citasDia.length) {
    cont.innerHTML = '<p class="item-meta">No hay citas para esta fecha.</p>';
    return;
  }

  cont.innerHTML = citasDia
    .map((c) => {
      const yaInicio = citaYaInicio(c);
      const trabajoCargado = state.trabajos.some((t) => t.cita_id === c.id);
      const syncOk = c.estado_sincronizacion === 'sincronizado';
      const alertasTxt = Array.isArray(c.alertas_horas) && c.alertas_horas.length
        ? `Alertas: ${c.alertas_horas.join('h, ')}h`
        : '';

      return `<div class="list-item">
        <div class="item-top-row">
          <div>
            <div class="item-title">${c.cliente_estancia} — ${c.tipo_trabajo}</div>
            <div class="item-meta">${c.hora_inicio} a ${c.hora_fin} ${c.dueno ? `· Dueño/a: ${c.dueno}` : ''} ${c.notas ? `· ${c.notas}` : ''}</div>
            ${alertasTxt ? `<div class="item-meta">${alertasTxt}</div>` : ''}
          </div>
          <div class="menu-wrap">
            <button class="dots-btn" type="button" onclick="toggleMenu('${c.id}')" aria-label="Opciones">⋮</button>
            <div id="menu_${c.id}" class="dots-menu">
              <button type="button" onclick="abrirEditarCita('${c.id}')">Editar cita</button>
              <button type="button" onclick="abrirRegistrarTrabajoDesdeCita('${c.id}')">Registrar trabajo</button>
              <button type="button" class="danger" onclick="eliminarCita('${c.id}')">Eliminar cita</button>
            </div>
          </div>
        </div>
        <div class="item-badges">
          ${
            trabajoCargado
              ? '<span class="pill pill-sync">Trabajo registrado</span>'
              : yaInicio
              ? `<button class="pill pill-work" style="border:none;cursor:pointer;" type="button" onclick="abrirRegistrarTrabajoDesdeCita('${c.id}')">Registro de trabajo (cargar)</button>`
              : '<span class="pill pill-service">Cita programada</span>'
          }
          <span class="pill ${syncOk ? 'pill-sync' : 'pill-pend'}">${c.estado_sincronizacion || 'pendiente'}</span>
        </div>
      </div>`;
    })
    .join('');
}

function toggleMenu(id) {
  document.querySelectorAll('.dots-menu').forEach((m) => {
    if (m.id !== `menu_${id}`) m.classList.remove('open');
  });
  document.getElementById(`menu_${id}`)?.classList.toggle('open');
}

function overlaps(inicioA, finA, inicioB, finB) {
  return inicioA < finB && finA > inicioB;
}

function poblarSelectClientes(selectId, selectedId = '') {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  sel.innerHTML =
    '<option value="">Seleccionar cliente...</option>' +
    state.clientes
      .map(
        (cl) =>
          `<option value="${cl.id}" ${cl.id === selectedId ? 'selected' : ''}>${cl.nombre_productor_estancia}${
            cl.dueno ? ` (${cl.dueno})` : ''
          }</option>`
      )
      .join('');
}

function abrirNuevaCita() {
  solicitarPermisoNotificacion();
  document.getElementById('modalCitaTitulo').textContent = 'Nueva cita';
  document.getElementById('citaEditId').value = '';
  document.getElementById('citaFecha').value = state.selectedDate || getTodayStr();
  document.getElementById('citaInicio').value = '';
  document.getElementById('citaFin').value = '';
  document.getElementById('citaNotas').value = '';
  document.getElementById('citaError').style.display = 'none';
  document.getElementById('inlineNuevoClienteBox').style.display = 'none';
  document.querySelectorAll('.alerta-chk').forEach((chk) => { chk.checked = false; });
  poblarSelectClientes('citaClienteSelect', state.selectedClientId || '');
  document.getElementById('modalCita').classList.add('open');
}

function abrirEditarCita(citaId) {
  const c = state.citas.find((item) => item.id === citaId);
  if (!c) return;
  document.querySelectorAll('.dots-menu').forEach((m) => m.classList.remove('open'));
  document.getElementById('modalCitaTitulo').textContent = 'Editar cita';
  document.getElementById('citaEditId').value = c.id;
  document.getElementById('citaFecha').value = c.fecha;
  document.getElementById('citaInicio').value = c.hora_inicio;
  document.getElementById('citaFin').value = c.hora_fin;
  document.getElementById('citaServicio').value = c.tipo_trabajo;
  document.getElementById('citaNotas').value = c.notas || '';
  document.getElementById('citaError').style.display = 'none';
  document.getElementById('inlineNuevoClienteBox').style.display = 'none';

  const alertas = Array.isArray(c.alertas_horas) ? c.alertas_horas : [];
  document.querySelectorAll('.alerta-chk').forEach((chk) => {
    chk.checked = alertas.includes(Number(chk.value));
  });

  poblarSelectClientes('citaClienteSelect', c.cliente_id || '');
  document.getElementById('modalCita').classList.add('open');
}

function eliminarCita(citaId) {
  document.querySelectorAll('.dots-menu').forEach((m) => m.classList.remove('open'));
  state.citas = state.citas.filter((c) => c.id !== citaId);
  state.deleted.citas = state.deleted.citas || [];
  state.deleted.citas.push(citaId);
  saveState(true);
  if (state.isOnline) sincronizarConGoogle();
}

function handleCitaSubmit(e) {
  e.preventDefault();
  const errBox = document.getElementById('citaError');
  errBox.style.display = 'none';

  const editId = document.getElementById('citaEditId').value;
  const fecha = document.getElementById('citaFecha').value;
  const horaInicio = document.getElementById('citaInicio').value;
  const horaFin = document.getElementById('citaFin').value;
  const clienteId = document.getElementById('citaClienteSelect').value;
  const tipoTrabajo = document.getElementById('citaServicio').value;
  const notas = document.getElementById('citaNotas').value.trim();

  if (!fecha || !horaInicio || !horaFin || !clienteId) {
    errBox.textContent = 'Completá fecha, horario y cliente (o creá uno con "+ Nuevo cliente").';
    errBox.style.display = 'block';
    return;
  }

  if (horaFin <= horaInicio) {
    errBox.textContent = 'La hora de fin debe ser posterior a la de inicio.';
    errBox.style.display = 'block';
    return;
  }

  const conflicto = state.citas.find(
    (c) =>
      c.id !== editId &&
      c.fecha === fecha &&
      overlaps(horaInicio, horaFin, c.hora_inicio, c.hora_fin)
  );

  if (conflicto) {
    errBox.textContent = `Horario ocupado por "${conflicto.cliente_estancia}" (${conflicto.hora_inicio}–${conflicto.hora_fin}).`;
    errBox.style.display = 'block';
    return;
  }

  const clienteObj = state.clientes.find((cl) => cl.id === clienteId);
  const alertasHoras = Array.from(document.querySelectorAll('.alerta-chk:checked')).map((chk) =>
    Number(chk.value)
  );

  if (editId) {
    const idx = state.citas.findIndex((c) => c.id === editId);
    if (idx !== -1) {
      state.citas[idx] = Object.assign({}, state.citas[idx], {
        fecha,
        hora_inicio: horaInicio,
        hora_fin: horaFin,
        cliente_id: clienteId,
        cliente_estancia: clienteObj ? clienteObj.nombre_productor_estancia : '',
        dueno: clienteObj ? clienteObj.dueno || '' : '',
        tipo_trabajo: tipoTrabajo,
        notas,
        alertas_horas: alertasHoras,
        estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
      });
    }
  } else {
    state.citas.push({
      id: `cita_${Date.now()}`,
      fecha,
      hora_inicio: horaInicio,
      hora_fin: horaFin,
      cliente_id: clienteId,
      cliente_estancia: clienteObj ? clienteObj.nombre_productor_estancia : '',
      dueno: clienteObj ? clienteObj.dueno || '' : '',
      tipo_trabajo: tipoTrabajo,
      notas,
      alertas_horas: alertasHoras,
      recordatorio_6h_enviado: false,
      estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
    });
  }

  state.selectedDate = fecha;
  document.getElementById('modalCita').classList.remove('open');
  saveState(true);
  if (state.isOnline) sincronizarConGoogle();
}

/* Clientes, buscador por estancia o dueño/a, perfil y trabajos */
function crearClienteObjeto({ estancia, dueno, telefono, ubicacion, objetivo, obs }) {
  return {
    id: `cli_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    nombre_productor_estancia: estancia.trim(),
    dueno: (dueno || '').trim(),
    telefono_contacto: (telefono || '').trim(),
    ubicacion_campo: (ubicacion || '').trim(),
    objetivo_productivo: (objetivo || '').trim(),
    observaciones: (obs || '').trim(),
    estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
  };
}

function handleClienteSubmit(e) {
  e.preventDefault();
  const estancia = document.getElementById('clienteEstancia').value.trim();
  const dueno = document.getElementById('clienteDueno').value.trim();
  if (!estancia) return;

  const nuevo = crearClienteObjeto({
    estancia,
    dueno,
    telefono: document.getElementById('clienteTelefono').value,
    ubicacion: document.getElementById('clienteUbicacion').value,
    objetivo: document.getElementById('clienteObjetivo').value,
    obs: document.getElementById('clienteObs').value
  });

  state.clientes.push(nuevo);
  state.selectedClientId = nuevo.id;
  document.getElementById('modalCliente').classList.remove('open');
  e.target.reset();
  saveState(true);
  if (state.isOnline) sincronizarConGoogle();
}

function handleGuardarInlineCliente() {
  const estancia = document.getElementById('inlineEstancia').value.trim();
  const dueno = document.getElementById('inlineDueno').value.trim();
  if (!estancia) return;

  const nuevo = crearClienteObjeto({
    estancia,
    dueno,
    telefono: document.getElementById('inlineTelefono').value,
    ubicacion: document.getElementById('inlineUbicacion').value,
    objetivo: document.getElementById('inlineObjetivo').value
  });

  state.clientes.push(nuevo);
  saveState(false);
  poblarSelectClientes('citaClienteSelect', nuevo.id);

  document.getElementById('inlineEstancia').value = '';
  document.getElementById('inlineDueno').value = '';
  document.getElementById('inlineTelefono').value = '';
  document.getElementById('inlineUbicacion').value = '';
  document.getElementById('inlineObjetivo').value = '';
  document.getElementById('inlineNuevoClienteBox').style.display = 'none';

  renderClientes();
  if (state.isOnline) sincronizarConGoogle();
}

function renderClientes() {
  const q = (document.getElementById('buscarClienteInput')?.value || '').toLowerCase().trim();
  const cont = document.getElementById('listaClientes');
  if (!cont) return;

  const filtrados = state.clientes.filter((cl) => {
    if (!q) return true;
    const estancia = (cl.nombre_productor_estancia || '').toLowerCase();
    const dueno = (cl.dueno || '').toLowerCase();
    return estancia.includes(q) || dueno.includes(q);
  });

  if (!filtrados.length) {
    cont.innerHTML = '<p class="item-meta">No se encontraron clientes con ese criterio.</p>';
  } else {
    cont.innerHTML = filtrados
      .map((cl) => {
        const trabajosCount = state.trabajos.filter(
          (t) => t.cliente_id === cl.id || t.cliente_estancia === cl.nombre_productor_estancia
        ).length;

        const pendientesCount = state.citas.filter(
          (c) =>
            (c.cliente_id === cl.id || c.cliente_estancia === cl.nombre_productor_estancia) &&
            citaYaInicio(c) &&
            !state.trabajos.some((t) => t.cita_id === c.id)
        ).length;

        return `<div class="list-item client-card" onclick="seleccionarCliente('${cl.id}')">
          <div class="item-top-row">
            <div>
              <div class="item-title">${cl.nombre_productor_estancia}</div>
              <div class="item-meta">Dueño/a: ${cl.dueno || 'No especificado'} · ${cl.ubicacion_campo || 'Sin ubicación'}</div>
            </div>
            <button class="btn btn-outline btn-sm" type="button" onclick="event.stopPropagation(); exportarClienteIndividualXlsx('${cl.id}')">Exportar (.xlsx)</button>
          </div>
          <div class="item-badges">
            <span class="pill pill-service">${trabajosCount} trabajo(s)</span>
            ${pendientesCount > 0 ? `<span class="pill pill-work">${pendientesCount} carga de trabajo pendiente</span>` : ''}
          </div>
        </div>`;
      })
      .join('');
  }

  renderPerfilCliente();
}

function seleccionarCliente(clienteId) {
  state.selectedClientId = clienteId;
  renderPerfilCliente();
  document.getElementById('perfilClienteCard')?.scrollIntoView({ behavior: 'smooth' });
}

function renderPerfilCliente() {
  const card = document.getElementById('perfilClienteCard');
  if (!card) return;

  const cl = state.clientes.find((item) => item.id === state.selectedClientId);
  if (!cl) {
    card.style.display = 'none';
    return;
  }

  card.style.display = 'block';

  const trabajosCliente = state.trabajos.filter(
    (t) => t.cliente_id === cl.id || t.cliente_estancia === cl.nombre_productor_estancia
  );

  // Citas ya iniciadas sin trabajo registrado -> "Carga de trabajo pendiente"
  const citasPendientesTrabajo = state.citas.filter(
    (c) =>
      (c.cliente_id === cl.id || c.cliente_estancia === cl.nombre_productor_estancia) &&
      citaYaInicio(c) &&
      !state.trabajos.some((t) => t.cita_id === c.id)
  );

  card.innerHTML = `
    <div class="section-header">
      <div>
        <h3 class="section-title">${cl.nombre_productor_estancia}</h3>
        <div class="item-meta">Dueño/a: ${cl.dueno || 'No especificado'} · Tel: ${cl.telefono_contacto || 'N/D'} · Campo: ${cl.ubicacion_campo || 'N/D'}</div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button class="btn btn-coral btn-sm" type="button" onclick="abrirRegistrarTrabajoParaCliente('${cl.id}')">+ Registrar trabajo</button>
        <button class="btn btn-outline btn-sm" type="button" onclick="exportarClienteIndividualXlsx('${cl.id}')">Descargar ficha (.xlsx)</button>
      </div>
    </div>

    ${
      citasPendientesTrabajo.length
        ? `<div class="alert-box" style="display:block;">
            <strong>Carga de trabajo pendiente:</strong>
            ${citasPendientesTrabajo
              .map(
                (cp) =>
                  `<div style="margin-top:6px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                    <span>${cp.fecha} (${cp.hora_inicio}) — ${cp.tipo_trabajo}</span>
                    <button class="btn btn-coral btn-sm" type="button" onclick="abrirRegistrarTrabajoDesdeCita('${cp.id}')">Cargar trabajo</button>
                  </div>`
              )
              .join('')}
          </div>`
        : ''
    }

    <h4 class="section-title" style="font-size:0.92rem;margin-top:8px;margin-bottom:8px;">Trabajos realizados</h4>
    ${
      trabajosCliente.length
        ? trabajosCliente
            .map(
              (t) => `<div class="list-item">
                <div class="item-top-row">
                  <div>
                    <div class="item-title">${t.tipo_trabajo} — ${t.fecha}</div>
                    <div class="item-meta">${t.hallazgos_detalles || 'Sin observaciones'} ${t.insumos ? `· Insumos: ${t.insumos}` : ''}</div>
                  </div>
                  <button class="btn btn-outline btn-sm" type="button" onclick="exportarTrabajoIndividualXlsx('${t.id}')">Exportar (.xlsx)</button>
                </div>
              </div>`
            )
            .join('')
        : '<p class="item-meta">Todavía no hay trabajos registrados para este cliente.</p>'
    }
  `;
}

/* Registro de trabajos con campos dinámicos por servicio */
function renderCamposDinamicos() {
  const tipo = document.getElementById('trabajoTipo')?.value || 'Inseminación';
  const box = document.getElementById('camposDinamicosTrabajo');
  if (!box) return;
  const campos = CAMPOS_POR_SERVICIO[tipo] || [];
  box.innerHTML = `
    <div class="dynamic-title">Detalle específico: ${tipo}</div>
    <div class="form-row">
      ${campos
        .map(
          (lbl, idx) => `<div class="field" style="margin-bottom:4px;">
            <label for="dyn_${idx}">${lbl}</label>
            <input id="dyn_${idx}" class="input dyn-input" data-label="${lbl}" type="text" />
          </div>`
        )
        .join('')}
    </div>
  `;
}

function abrirRegistrarTrabajoDesdeCita(citaId) {
  document.querySelectorAll('.dots-menu').forEach((m) => m.classList.remove('open'));
  const cita = state.citas.find((c) => c.id === citaId);
  if (!cita) return;

  document.getElementById('trabajoCitaId').value = cita.id;
  document.getElementById('trabajoClienteId').value = cita.cliente_id || '';
  document.getElementById('trabajoFecha').value = cita.fecha || getTodayStr();
  document.getElementById('trabajoTipo').value = cita.tipo_trabajo || 'Inseminación';
  document.getElementById('trabajoHallazgos').value = '';
  document.getElementById('trabajoInsumos').value = '';

  poblarSelectClientes('trabajoClienteSelect', cita.cliente_id || '');
  renderCamposDinamicos();
  document.getElementById('modalTrabajo').classList.add('open');
}

function abrirRegistrarTrabajoParaCliente(clienteId) {
  document.getElementById('trabajoCitaId').value = '';
  document.getElementById('trabajoClienteId').value = clienteId;
  document.getElementById('trabajoFecha').value = getTodayStr();
  document.getElementById('trabajoHallazgos').value = '';
  document.getElementById('trabajoInsumos').value = '';

  poblarSelectClientes('trabajoClienteSelect', clienteId);
  renderCamposDinamicos();
  document.getElementById('modalTrabajo').classList.add('open');
}

function handleTrabajoSubmit(e) {
  e.preventDefault();
  const citaId = document.getElementById('trabajoCitaId').value;
  const fecha = document.getElementById('trabajoFecha').value;
  const clienteId = document.getElementById('trabajoClienteSelect').value;
  const tipo = document.getElementById('trabajoTipo').value;
  if (!fecha || !clienteId) return;

  const cl = state.clientes.find((item) => item.id === clienteId);
  const extras = Array.from(document.querySelectorAll('.dyn-input'))
    .map((inp) => (inp.value.trim() ? `${inp.dataset.label}: ${inp.value.trim()}` : ''))
    .filter(Boolean)
    .join(' | ');

  const general = document.getElementById('trabajoHallazgos').value.trim();
  const hallazgos = [extras, general].filter(Boolean).join(' — ');

  state.trabajos.push({
    id: `trab_${Date.now()}`,
    cita_id: citaId,
    fecha,
    cliente_id: clienteId,
    cliente_estancia: cl ? cl.nombre_productor_estancia : '',
    dueno: cl ? cl.dueno || '' : '',
    tipo_trabajo: tipo,
    hallazgos_detalles: hallazgos,
    insumos: document.getElementById('trabajoInsumos').value.trim(),
    estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
  });

  state.selectedClientId = clienteId;
  document.getElementById('modalTrabajo').classList.remove('open');
  e.target.reset();
  saveState(true);
  if (state.isOnline) sincronizarConGoogle();
}

/* Exportación a Excel (.xlsx) con SheetJS */
function writeXlsx(filename, sheetsData) {
  if (typeof XLSX === 'undefined') {
    alert('No se pudo cargar la librería de Excel. Verificá tu conexión.');
    return;
  }
  const wb = XLSX.utils.book_new();
  Object.entries(sheetsData).forEach(([sheetName, rows]) => {
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  });
  XLSX.writeFile(wb, filename);
}

function exportarCitasXlsx() {
  const rows = [
    ['Fecha', 'Hora Inicio', 'Hora Fin', 'Estancia', 'Dueño/a', 'Servicio', 'Alertas (hs)', 'Notas', 'Estado'],
    ...state.citas.map((c) => [
      c.fecha,
      c.hora_inicio,
      c.hora_fin,
      c.cliente_estancia,
      c.dueno || '',
      c.tipo_trabajo,
      Array.isArray(c.alertas_horas) ? c.alertas_horas.join(', ') : '',
      c.notas || '',
      c.estado_sincronizacion || ''
    ])
  ];
  writeXlsx('Dogsultorias_EGW_Citas.xlsx', { Citas: rows });
}

function exportarClientesXlsx() {
  const rows = [
    ['Estancia / Productor', 'Dueño/a', 'Teléfono', 'Ubicación', 'Objetivo Productivo', 'Observaciones'],
    ...state.clientes.map((cl) => [
      cl.nombre_productor_estancia,
      cl.dueno || '',
      cl.telefono_contacto || '',
      cl.ubicacion_campo || '',
      cl.objetivo_productivo || '',
      cl.observaciones || ''
    ])
  ];
  writeXlsx('Dogsultorias_EGW_Clientes.xlsx', { Clientes: rows });
}

function exportarTrabajosXlsx() {
  const rows = [
    ['Fecha', 'Estancia', 'Dueño/a', 'Tipo de Trabajo', 'Hallazgos / Detalles', 'Insumos'],
    ...state.trabajos.map((t) => [
      t.fecha,
      t.cliente_estancia,
      t.dueno || '',
      t.tipo_trabajo,
      t.hallazgos_detalles || '',
      t.insumos || ''
    ])
  ];
  writeXlsx('Dogsultorias_EGW_Trabajos.xlsx', { Trabajos: rows });
}

function exportarClienteIndividualXlsx(clienteId) {
  const cl = state.clientes.find((item) => item.id === clienteId);
  if (!cl) return;

  const trabajosCl = state.trabajos.filter(
    (t) => t.cliente_id === cl.id || t.cliente_estancia === cl.nombre_productor_estancia
  );

  const fichaRows = [
    ['Campo', 'Valor'],
    ['Estancia / Productor', cl.nombre_productor_estancia],
    ['Dueño/a', cl.dueno || ''],
    ['Teléfono', cl.telefono_contacto || ''],
    ['Ubicación / Campo', cl.ubicacion_campo || ''],
    ['Objetivo productivo', cl.objetivo_productivo || ''],
    ['Observaciones', cl.observaciones || '']
  ];

  const trabajosRows = [
    ['Fecha', 'Tipo de Trabajo', 'Hallazgos / Detalles', 'Insumos'],
    ...trabajosCl.map((t) => [t.fecha, t.tipo_trabajo, t.hallazgos_detalles || '', t.insumos || ''])
  ];

  const safeName = (cl.nombre_productor_estancia || 'Cliente').replace(/[^a-zA-Z0-9_-]/g, '_');
  writeXlsx(`Cliente_${safeName}.xlsx`, {
    Ficha: fichaRows,
    Trabajos: trabajosRows
  });
}

function exportarTrabajoIndividualXlsx(trabajoId) {
  const t = state.trabajos.find((item) => item.id === trabajoId);
  if (!t) return;

  const rows = [
    ['Fecha', 'Estancia', 'Dueño/a', 'Tipo de Trabajo', 'Hallazgos / Detalles', 'Insumos'],
    [t.fecha, t.cliente_estancia, t.dueno || '', t.tipo_trabajo, t.hallazgos_detalles || '', t.insumos || '']
  ];

  const safeClient = (t.cliente_estancia || 'Registro').replace(/[^a-zA-Z0-9_-]/g, '_');
  writeXlsx(`Trabajo_${t.fecha}_${safeClient}.xlsx`, { Trabajo: rows });
}

function renderAll() {
  renderInicio();
  renderClientes();
  updateConnectionBadge();
}

function initNavigation() {
  const buttons = document.querySelectorAll('.nav-item');
  const views = document.querySelectorAll('.view-panel');
  const fab = document.getElementById('fabNuevaCita');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-target');
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      views.forEach((v) => v.classList.toggle('active', v.id === target));
      if (fab) fab.style.display = target === 'view-inicio' ? 'flex' : 'none';
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadState();
  initNavigation();
  renderCamposDinamicos();
  renderAll();
  revisarAlertasYRecordatorios();

  document.getElementById('fullCalendarInput').value = state.selectedDate;
  document.getElementById('fullCalendarInput').addEventListener('change', (e) => {
    if (e.target.value) {
      state.selectedDate = e.target.value;
      renderInicio();
    }
  });

  document.getElementById('btnToggleCalendar').addEventListener('click', () => {
    document.getElementById('calendarExpandBox').classList.toggle('open');
  });

  document.getElementById('btnIrHoy').addEventListener('click', () => {
    state.selectedDate = getTodayStr();
    document.getElementById('fullCalendarInput').value = state.selectedDate;
    renderInicio();
  });

  document.getElementById('fabNuevaCita').addEventListener('click', abrirNuevaCita);
  document.getElementById('cerrarModalCita').addEventListener('click', () => {
    document.getElementById('modalCita').classList.remove('open');
  });

  document.getElementById('btnInlineNuevoCliente').addEventListener('click', () => {
    const box = document.getElementById('inlineNuevoClienteBox');
    box.style.display = box.style.display === 'none' ? 'block' : 'none';
  });

  document.getElementById('btnGuardarInlineCliente').addEventListener('click', handleGuardarInlineCliente);
  document.getElementById('formCita').addEventListener('submit', handleCitaSubmit);

  document.getElementById('btnAbrirNuevoCliente').addEventListener('click', () => {
    document.getElementById('modalCliente').classList.add('open');
  });
  document.getElementById('cerrarModalCliente').addEventListener('click', () => {
    document.getElementById('modalCliente').classList.remove('open');
  });
  document.getElementById('formCliente').addEventListener('submit', handleClienteSubmit);

  document.getElementById('cerrarModalTrabajo').addEventListener('click', () => {
    document.getElementById('modalTrabajo').classList.remove('open');
  });
  document.getElementById('trabajoTipo').addEventListener('change', renderCamposDinamicos);
  document.getElementById('formTrabajo').addEventListener('submit', handleTrabajoSubmit);

  document.getElementById('buscarClienteInput').addEventListener('input', renderClientes);
  document.getElementById('btnSyncNow').addEventListener('click', sincronizarConGoogle);

  document.getElementById('syncStatusBtn').addEventListener('click', () => {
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

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.menu-wrap')) {
      document.querySelectorAll('.dots-menu').forEach((m) => m.classList.remove('open'));
    }
  });

  setInterval(revisarAlertasYRecordatorios, 60000);
  if (state.isOnline) sincronizarConGoogle();
});
