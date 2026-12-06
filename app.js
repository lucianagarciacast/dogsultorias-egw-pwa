const CONFIG = {
  // Reemplazá esta URL por la URL de tu implementación de Google Apps Script cuando la publiques
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxJVUoelKT3tz2aEtKvcRXDWXxw6tXX6fen70Dpu0UQYyVeO8vjwQ8gtIVKY9XjW4nP/exec',
  STORAGE_KEY: 'dogsultorias_egw_data_v1'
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
    console.error('Error leyendo almacenamiento local:', err);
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

function updateConnectionBadge() {
  const btn = document.getElementById('syncStatusBtn');
  const text = document.getElementById('syncStatusText');
  if (!btn || !text) return;

  const pendientes = [
    ...state.citas.filter((i) => i.estado_sincronizacion !== 'sincronizado'),
    ...state.clientes.filter((i) => i.estado_sincronizacion !== 'sincronizado'),
    ...state.trabajos.filter((i) => i.estado_sincronizacion !== 'sincronizado')
  ].length;

  if (state.isOnline) {
    btn.classList.remove('offline');
    text.textContent = pendientes > 0 ? `En línea (${pendientes} pend. — Sincronizar)` : 'En línea';
  } else {
    btn.classList.add('offline');
    text.textContent = pendientes > 0 ? `Sin conexión (${pendientes} pend.)` : 'Sin conexión';
  }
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

  if (!fecha || !horaInicio || !horaFin || !cliente) return;

  if (horaFin <= horaInicio) {
    errorBox.textContent = 'La hora de fin debe ser posterior a la hora de inicio.';
    errorBox.style.display = 'block';
    return;
  }

  const haySolapamiento = state.citas.some(
    (c) => c.fecha === fecha && overlaps(horaInicio, horaFin, c.hora_inicio, c.hora_fin)
  );

  if (haySolapamiento) {
    errorBox.textContent = 'Ya existe una cita agendada en esa fecha y franja horaria. Revisá el horario para evitar solapamientos.';
    errorBox.style.display = 'block';
    return;
  }

  const nuevaCita = {
    id: `cita_${Date.now()}`,
    fecha,
    hora_inicio: horaInicio,
    hora_fin: horaFin,
    cliente_estancia: cliente,
    tipo_trabajo: servicio,
    notas: '',
    estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
  };

  state.citas.push(nuevaCita);
  saveState();
  e.target.reset();

  if (state.isOnline) {
    sincronizarConGoogle();
  }
}

function handleClienteSubmit(e) {
  e.preventDefault();
  const nombre = document.getElementById('clienteNombre').value.trim();
  if (!nombre) return;

  const nuevoCliente = {
    id: `cli_${Date.now()}`,
    nombre_productor_estancia: nombre,
    telefono_contacto: document.getElementById('clienteTelefono').value.trim(),
    ubicacion_campo: document.getElementById('clienteUbicacion').value.trim(),
    objetivo_productivo: document.getElementById('clienteObjetivo').value.trim(),
    observaciones: '',
    estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
  };

  state.clientes.push(nuevoCliente);
  saveState();
  e.target.reset();

  if (state.isOnline) {
    sincronizarConGoogle();
  }
}

function handleTrabajoSubmit(e) {
  e.preventDefault();
  const fecha = document.getElementById('trabajoFecha').value;
  const cliente = document.getElementById('trabajoCliente').value.trim();
  const tipo = document.getElementById('trabajoTipo').value;
  if (!fecha || !cliente) return;

  const nuevoTrabajo = {
    id: `trab_${Date.now()}`,
    fecha,
    cliente_estancia: cliente,
    tipo_trabajo: tipo,
    hallazgos_detalles: document.getElementById('trabajoHallazgos').value.trim(),
    insumos: document.getElementById('trabajoInsumos').value.trim(),
    estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
  };

  state.trabajos.push(nuevoTrabajo);
  saveState();
  e.target.reset();

  if (state.isOnline) {
    sincronizarConGoogle();
  }
}

async function sincronizarConGoogle() {
  if (!state.isOnline) return;
  if (!CONFIG.APPS_SCRIPT_URL || CONFIG.APPS_SCRIPT_URL.startsWith('TU_URL_')) return;

  const payload = {
    citas: state.citas.filter((i) => i.estado_sincronizacion !== 'sincronizado'),
    clientes: state.clientes.filter((i) => i.estado_sincronizacion !== 'sincronizado'),
    trabajos: state.trabajos.filter((i) => i.estado_sincronizacion !== 'sincronizado')
  };

  if (
    payload.citas.length === 0 &&
    payload.clientes.length === 0 &&
    payload.trabajos.length === 0
  ) {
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
    console.warn('No se pudo sincronizar en este momento:', err);
  }
}

function renderAll() {
  const listaCitas = document.getElementById('listaCitas');
  if (listaCitas) {
    listaCitas.innerHTML = state.citas.length
      ? state.citas
          .map(
            (c) =>
              `<p><strong>${c.fecha}</strong> (${c.hora_inicio}–${c.hora_fin}) — ${c.cliente_estancia} · <em>${c.tipo_trabajo}</em> [${c.estado_sincronizacion}]</p>`
          )
          .join('')
      : 'No hay citas cargadas todavía.';
  }

  const listaClientes = document.getElementById('listaClientes');
  if (listaClientes) {
    listaClientes.innerHTML = state.clientes.length
      ? state.clientes
          .map(
            (cl) =>
              `<p><strong>${cl.nombre_productor_estancia}</strong> — ${cl.ubicacion_campo || 'Sin ubicación'} · Objetivo: ${cl.objetivo_productivo || 'No especificado'}</p>`
          )
          .join('')
      : 'No hay clientes cargados todavía.';
  }

  const listaTrabajos = document.getElementById('listaTrabajos');
  if (listaTrabajos) {
    listaTrabajos.innerHTML = state.trabajos.length
      ? state.trabajos
          .map(
            (t) =>
              `<p><strong>${t.fecha}</strong> — ${t.cliente_estancia} · <em>${t.tipo_trabajo}</em> [${t.estado_sincronizacion}]</p>`
          )
          .join('')
      : 'No hay trabajos registrados todavía.';
  }

  const notif = document.getElementById('notificacionesResumen');
  if (notif) {
    notif.textContent = `Citas agendadas: ${state.citas.length} | Clientes: ${state.clientes.length} | Trabajos: ${state.trabajos.length}.`;
  }

  updateConnectionBadge();
}

function initNavigation() {
  const buttons = document.querySelectorAll('.nav-btn');
  const views = document.querySelectorAll('.section-view');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      views.forEach((v) => {
        v.classList.toggle('active', v.id === targetId);
      });
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadState();
  initNavigation();
  renderAll();

  document.getElementById('formCita')?.addEventListener('submit', handleCitaSubmit);
  document.getElementById('formCliente')?.addEventListener('submit', handleClienteSubmit);
  document.getElementById('formTrabajo')?.addEventListener('submit', handleTrabajoSubmit);
  document.getElementById('syncStatusBtn')?.addEventListener('click', sincronizarConGoogle);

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
