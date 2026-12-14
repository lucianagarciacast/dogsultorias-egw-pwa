const CONFIG = {
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxJVUoelKT3tz2aEtKvcRXDWXxw6tXX6fen70Dpu0UQYyVeO8vjwQ8gtIVKY9XjW4nP/exec',
  STORAGE_KEY: 'dogsultorias_egw_v23_state',
  PREVIOUS_STORAGE_KEYS: [
    'dogsultorias_egw_v22_state',
    'dogsultorias_egw_v21_state',
    'dogsultorias_egw_v20_state',
    'dogsultorias_egw_v19_state',
    'dogsultorias_egw_v18_state',
    'dogsultorias_egw_v17_state',
    'dogsultorias_egw_v16_state',
    'dogsultorias_egw_v15_state'
  ]
};

const SERVICIOS_CONOCIDOS = [
  'GDR (selección de hembras)',
  'D0 IATF',
  'D8 IATF',
  'IATF',
  'Aspiración folicular',
  'FIV',
  'TETF receptoras (Transferencia de embriones a tiempo fijo)',
  'Super ovulación de donantes',
  'Selección de donantes',
  'Selección de receptoras',
  'Selección de hembras',
  'Selección toros jóvenes',
  'Andrología',
  'Colecta para congelamiento con VA',
  'Colecta para congelamiento con vaca',
  'Exámenes andrológicos a toros',
  'Selección de toros',
  'Inseminación',
  'Ecografías',
  'Palpación',
  'Consultoría general'
];

const CAMPOS_POR_SERVICIO = {
  'GDR (selección de hembras)': ['Cantidad de hembras evaluadas', 'Categoría / Condición corporal', 'Hembras aptas / Observaciones'],
  'D0 IATF': ['Cantidad de vientres iniciados', 'Dispositivo / Tratamiento aplicado', 'Observaciones del lote'],
  'D8 IATF': ['Cantidad de vientres revisados', 'Retiro / Aplicación realizada', 'Observaciones del lote'],
  'IATF': ['Cantidad de vientres inseminados', 'Toro / Partida de semen', 'Observaciones de celo / manejo'],
  'Aspiración folicular': ['Cantidad de donantes aspiradas', 'Oocitos recuperados / Calidad', 'Observaciones del procedimiento'],
  'FIV': ['Oocitos fertilizados / Embriones producidos', 'Donante / Toro', 'Observaciones de laboratorio / envío'],
  'TETF receptoras (Transferencia de embriones a tiempo fijo)': ['Cantidad de receptoras transferidas', 'Cuerpo lúteo / Sincronización', 'Embriones transferidos / Observaciones'],
  'Super ovulación de donantes': ['Cantidad de donantes en protocolo', 'Dosis / Esfuerzo ovárico', 'Observaciones del manejo'],
  'Selección de donantes': ['Cantidad evaluada / Seleccionadas', 'Antecedentes / Mérito genético', 'Observaciones'],
  'Selección de receptoras': ['Cantidad evaluada / Seleccionadas', 'Ciclicidad / Condición corporal', 'Observaciones'],
  'Selección de hembras': ['Cantidad evaluada / Seleccionadas', 'Categoría (vaquillas, vacas)', 'Criterio fenotípico / productivo'],
  'Selección toros jóvenes': ['Cantidad evaluada / Seleccionados', 'Raza / Peso / Desarrollo', 'Observaciones'],
  'Andrología': ['Cantidad de toros evaluados', 'Circunferencia escrotal / Motilidad / Morfología', 'Aptos vs. No aptos'],
  'Colecta para congelamiento con VA': ['Cantidad de toros colectados', 'Dosis congeladas / Evaluación seminal', 'Observaciones'],
  'Colecta para congelamiento con vaca': ['Cantidad de toros colectados', 'Dosis congeladas / Evaluación seminal', 'Observaciones'],
  'Exámenes andrológicos a toros': ['Cantidad de toros evaluados', 'Circunferencia escrotal / Calidad seminal', 'Aptos vs. No aptos'],
  'Selección de toros': ['Cantidad evaluada / Seleccionados', 'Raza / Línea genética', 'Aplomos y conformación'],
  'Inseminación': ['Protocolo / Tipo (IATF o celo natural)', 'Cantidad de vientres inseminados', 'Toro / Genética utilizada'],
  'Ecografías': ['Cantidad de hembras revisadas', 'Preñadas vs. Vacías (%)', 'Días de gestación promedio'],
  'Palpación': ['Cantidad de vientres palpados', 'Estado reproductivo / Ciclicidad', 'Condición corporal promedio'],
  'Consultoría general': ['Estado de pasturas y carga animal', 'Manejo sanitario y nutricional', 'Recomendación según objetivo del cliente']
};

function normalizeDateStr(val) {
  if (!val) return '';
  if (typeof val === 'string') {
    const clean = val.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(clean)) return clean.slice(0, 10);
    const parsed = new Date(clean);
    if (!Number.isNaN(parsed.getTime())) {
      const y = parsed.getFullYear();
      const m = String(parsed.getMonth() + 1).padStart(2, '0');
      const d = String(parsed.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    return clean;
  }
  const dt = new Date(val);
  if (!Number.isNaN(dt.getTime())) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return '';
}

function getSeguimientoDateStr(recordatorioSeguimiento) {
  if (!recordatorioSeguimiento) return '';
  return normalizeDateStr(String(recordatorioSeguimiento).slice(0, 10));
}

function calcularDiasHastaSeguimiento(recordatorioSeguimiento) {
  const segFecha = getSeguimientoDateStr(recordatorioSeguimiento);
  const hoyStr = getTodayStr();
  if (!segFecha || !hoyStr) return 0;

  const [hy, hm, hd] = hoyStr.split('-').map(Number);
  const [sy, sm, sd] = segFecha.split('-').map(Number);
  const hoyUtc = Date.UTC(hy, hm - 1, hd);
  const segUtc = Date.UTC(sy, sm - 1, sd);
  const diffDias = Math.round((segUtc - hoyUtc) / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDias);
}

function formatTextoSeguimientoDias(trabajo) {
  const tipo = (trabajo && trabajo.tipo_trabajo) || 'trabajo';
  const cliente = (trabajo && trabajo.cliente_estancia) || 'cliente';
  const dias = calcularDiasHastaSeguimiento(trabajo && trabajo.recordatorio_seguimiento);
  return `Seguimiento de ${tipo} con ${cliente} en ${dias} días`;
}

function normalizeTimeStr(val) {
  if (!val) return '';
  if (typeof val === 'string') {
    const clean = val.trim();
    const match = clean.match(/^(\d{1,2}):(\d{2})/);
    if (match) {
      return `${String(match[1]).padStart(2, '0')}:${match[2]}`;
    }
    const parsed = new Date(clean);
    if (!Number.isNaN(parsed.getTime())) {
      return `${String(parsed.getHours()).padStart(2, '0')}:${String(parsed.getMinutes()).padStart(2, '0')}`;
    }
    return clean;
  }
  const dt = new Date(val);
  if (!Number.isNaN(dt.getTime())) {
    return `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
  }
  return '';
}

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatTiempoTranscurrido(timestamp) {
  if (!timestamp || typeof timestamp !== 'number' || Number.isNaN(timestamp)) {
    return 'nunca';
  }
  const diffMs = Math.max(0, Date.now() - timestamp);
  const diffHoras = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHoras < 1) {
    const diffMin = Math.floor(diffMs / (1000 * 60));
    return diffMin <= 1 ? 'hace 1 min' : `hace ${diffMin} min`;
  }

  if (diffHoras < 24) {
    return diffHoras === 1 ? 'hace 1 hora' : `hace ${diffHoras} horas`;
  }

  const diffDias = Math.floor(diffHoras / 24);
  return diffDias === 1 ? 'hace 1 día' : `hace ${diffDias} días`;
}

function formatRegistroTitulo(numeroOrden) {
  if (numeroOrden === 1) return '1er registro';
  if (numeroOrden === 2) return '2do registro';
  if (numeroOrden === 3) return '3er registro';
  return `${numeroOrden}to registro`;
}

function limpiarTextoLinea(txt) {
  return String(txt || '')
    .replace(/\r?\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parsearRegistrosHistorial(textoPrevio) {
  const raw = String(textoPrevio || '').trim();
  if (!raw) return [];

  const marcadorRegex = /(?:^|\n)(?:(\d+)(?:er|do|ter|to)\s+(?:registro|cambio))\s*:\s*/gi;
  const matches = [];
  let m;
  while ((m = marcadorRegex.exec(raw)) !== null) {
    matches.push({
      index: m.index,
      fullMatch: m[0],
      num: Number(m[1]) || matches.length + 1
    });
  }

  if (matches.length > 0) {
    return matches
      .map((item, idx) => {
        const start = item.index + item.fullMatch.length;
        const end = idx + 1 < matches.length ? matches[idx + 1].index : raw.length;
        const cuerpo = raw.slice(start, end).trim();
        const campos = cuerpo
          .split(/\s*\|\s*|\s*·\s*|\r?\n/)
          .map((c) => c.replace(/^\s*-\s*/, '').trim())
          .filter(Boolean);
        return {
          numero: idx + 1,
          titulo: formatRegistroTitulo(idx + 1),
          campos
        };
      })
      .filter((r) => r.campos.length > 0);
  }

  const bloquesLegados = raw.split(/\s+—\s+/);
  return bloquesLegados
    .map((bloque, idx) => {
      const campos = bloque
        .split(/\s*\|\s*|\s*·\s*|\r?\n/)
        .map((c) => c.replace(/^\s*-\s*/, '').trim())
        .filter(Boolean);
      return {
        numero: idx + 1,
        titulo: formatRegistroTitulo(idx + 1),
        campos
      };
    })
    .filter((r) => r.campos.length > 0);
}

function serializarRegistrosHistorial(registros) {
  return registros
    .map((reg, idx) => {
      const titulo = formatRegistroTitulo(idx + 1);
      const lineasCampos = (reg.campos || []).map((c) => `  - ${limpiarTextoLinea(c)}`);
      return `${titulo}:\n${lineasCampos.join('\n')}`;
    })
    .join('\n\n');
}

function renderListadoRegistrosHtml(textoPrevio) {
  const registros = parsearRegistrosHistorial(textoPrevio);
  if (!registros.length) {
    return '<div class="item-meta">Sin registros cargados</div>';
  }

  return registros
    .map((reg) => {
      const itemsHtml = reg.campos
        .map((campo) => `<div class="item-meta" style="padding-left:10px;">• ${escapeHtml(campo)}</div>`)
        .join('');
      return `
        <div style="margin-top:6px; padding-left:6px; border-left:2px solid #cbd5e1;">
          <div class="item-meta" style="font-weight:700; color:#0f172a;">${escapeHtml(reg.titulo)}</div>
          ${itemsHtml}
        </div>
      `;
    })
    .join('');
}

let state = {
  isOnline: navigator.onLine,
  isSyncing: false,
  lastSyncTimestamp: null,
  selectedDate: getTodayStr(),
  calendarYear: new Date().getFullYear(),
  calendarMonth: new Date().getMonth(),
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

function filtrarCitasNoEliminadas(listaCitas) {
  const borradas = new Set(
    ((state.deleted && state.deleted.citas) || []).map((id) => String(id).trim()).filter(Boolean)
  );
  return (Array.isArray(listaCitas) ? listaCitas : []).filter(
    (c) => !borradas.has(String(c.id || '').trim())
  );
}

function filtrarTrabajosNoEliminados(listaTrabajos) {
  const borrados = new Set(
    ((state.deleted && state.deleted.trabajos) || []).map((id) => String(id).trim()).filter(Boolean)
  );
  return (Array.isArray(listaTrabajos) ? listaTrabajos : []).filter(
    (t) => !borrados.has(String(t.id || '').trim())
  );
}

function normalizeRemoteCita(c) {
  let alertas = [];
  if (Array.isArray(c.alertas_horas)) {
    alertas = c.alertas_horas.map((n) => Number(n)).filter((n) => !Number.isNaN(n));
  } else if (typeof c.alertas_horas === 'string' && c.alertas_horas.trim() !== '') {
    alertas = c.alertas_horas
      .split(',')
      .map((n) => Number(n.trim()))
      .filter((n) => !Number.isNaN(n));
  }

  return Object.assign({}, c, {
    id: String(c.id || ''),
    fecha: normalizeDateStr(c.fecha),
    hora_inicio: normalizeTimeStr(c.hora_inicio),
    hora_fin: normalizeTimeStr(c.hora_fin),
    alertas_horas: alertas,
    estado_sincronizacion: 'sincronizado'
  });
}

function normalizeRemoteTrabajo(t) {
  const registros = parsearRegistrosHistorial(t.hallazgos_detalles);
  const hallazgosNormalizados = registros.length > 0
    ? serializarRegistrosHistorial(registros)
    : String(t.hallazgos_detalles || '');

  return Object.assign({}, t, {
    id: String(t.id || ''),
    cita_id: String(t.cita_id || ''),
    cliente_id: String(t.cliente_id || ''),
    fecha: normalizeDateStr(t.fecha),
    hallazgos_detalles: hallazgosNormalizados,
    estado_sincronizacion: 'sincronizado'
  });
}

function loadState() {
  try {
    let raw = localStorage.getItem(CONFIG.STORAGE_KEY);
    let migradoDesdeAnterior = false;

    if (!raw && Array.isArray(CONFIG.PREVIOUS_STORAGE_KEYS)) {
      for (const prevKey of CONFIG.PREVIOUS_STORAGE_KEYS) {
        const candidate = localStorage.getItem(prevKey);
        if (candidate) {
          raw = candidate;
          migradoDesdeAnterior = true;
          break;
        }
      }
    }

    if (raw) {
      const parsed = JSON.parse(raw);
      state.lastSyncTimestamp = typeof parsed.lastSyncTimestamp === 'number' ? parsed.lastSyncTimestamp : null;
      state.deleted = parsed.deleted || { citas: [], clientes: [], trabajos: [] };
      state.citas = filtrarCitasNoEliminadas(
        (Array.isArray(parsed.citas) ? parsed.citas : []).map(normalizeRemoteCita)
      );
      state.clientes = (Array.isArray(parsed.clientes) ? parsed.clientes : []).map((cl) =>
        Object.assign({}, cl, { id: String(cl.id || '') })
      );
      state.trabajos = filtrarTrabajosNoEliminados(
        (Array.isArray(parsed.trabajos) ? parsed.trabajos : []).map(normalizeRemoteTrabajo)
      );
      state.sentAlerts = parsed.sentAlerts || {};

      if (migradoDesdeAnterior) {
        saveState(false);
      }
    }
  } catch (err) {
    console.error('Error cargando estado local:', err);
  }
}

function saveState(shouldRender = true) {
  localStorage.setItem(
    CONFIG.STORAGE_KEY,
    JSON.stringify({
      lastSyncTimestamp: state.lastSyncTimestamp,
      citas: state.citas,
      clientes: state.clientes,
      trabajos: state.trabajos,
      deleted: state.deleted,
      sentAlerts: state.sentAlerts
    })
  );
  if (shouldRender) renderAll();
}

function renderLastSyncBadge() {
  const el = document.getElementById('lastSyncText');
  if (!el) return;
  el.textContent = `Últ. sincronización: ${formatTiempoTranscurrido(state.lastSyncTimestamp)}`;
}

function setSyncSpinner(active) {
  state.isSyncing = active;
  const sp = document.getElementById('syncSpinner');
  const btn = document.getElementById('btnSyncNow');
  if (sp) sp.classList.toggle('active', active);
  if (btn) btn.disabled = active;
}

function getPendientesCount() {
  return (
    state.citas.filter((i) => i.estado_sincronizacion !== 'sincronizado').length +
    state.clientes.filter((i) => i.estado_sincronizacion !== 'sincronizado').length +
    state.trabajos.filter((i) => i.estado_sincronizacion !== 'sincronizado').length +
    ((state.deleted && state.deleted.citas && state.deleted.citas.length) || 0) +
    ((state.deleted && state.deleted.clientes && state.deleted.clientes.length) || 0) +
    ((state.deleted && state.deleted.trabajos && state.deleted.trabajos.length) || 0)
  );
}

function updateConnectionBadge() {
  const btn = document.getElementById('syncStatusBtn');
  const text = document.getElementById('syncStatusText');
  const pend = getPendientesCount();
  renderLastSyncBadge();
  if (!btn || !text) return;

  if (state.isOnline) {
    btn.classList.remove('offline');
    text.textContent = pend > 0 ? `En línea (${pend} pend.)` : 'En línea';
  } else {
    btn.classList.add('offline');
    text.textContent = pend > 0 ? `Sin conexión (${pend} pend.)` : 'Sin conexión';
  }
}

async function sincronizarConGoogle() {
  if (!state.isOnline) return;
  if (!CONFIG.APPS_SCRIPT_URL || CONFIG.APPS_SCRIPT_URL.startsWith('TU_URL_')) return;
  if (state.isSyncing) return;

  setSyncSpinner(true);

  const pendientesCitas = state.citas.filter((i) => i.estado_sincronizacion !== 'sincronizado');
  const pendientesClientes = state.clientes.filter((i) => i.estado_sincronizacion !== 'sincronizado');
  const pendientesTrabajos = state.trabajos.filter((i) => i.estado_sincronizacion !== 'sincronizado');

  const tieneEnvios =
    pendientesCitas.length > 0 ||
    pendientesClientes.length > 0 ||
    pendientesTrabajos.length > 0 ||
    ((state.deleted && state.deleted.citas && state.deleted.citas.length) || 0) > 0 ||
    ((state.deleted && state.deleted.clientes && state.deleted.clientes.length) || 0) > 0 ||
    ((state.deleted && state.deleted.trabajos && state.deleted.trabajos.length) || 0) > 0;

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

      await new Promise((r) => setTimeout(r, 900));

      state.citas.forEach((i) => { i.estado_sincronizacion = 'sincronizado'; });
      state.clientes.forEach((i) => { i.estado_sincronizacion = 'sincronizado'; });
      state.trabajos.forEach((i) => { i.estado_sincronizacion = 'sincronizado'; });
      state.deleted = { citas: [], clientes: [], trabajos: [] };
      state.lastSyncTimestamp = Date.now();
      saveState(true);
    } else {
      const res = await fetch(CONFIG.APPS_SCRIPT_URL);
      if (res.ok) {
        const remote = await res.json();
        if (remote && remote.ok) {
          if (Array.isArray(remote.clientes) && (remote.clientes.length > 0 || state.clientes.length === 0)) {
            state.clientes = remote.clientes.map((cl) => Object.assign({}, cl, { id: String(cl.id || '') }));
          }
          if (Array.isArray(remote.citas) && (remote.citas.length > 0 || state.citas.length === 0)) {
            state.citas = filtrarCitasNoEliminadas(remote.citas.map(normalizeRemoteCita));
          }
          if (Array.isArray(remote.trabajos) && (remote.trabajos.length > 0 || state.trabajos.length === 0)) {
            state.trabajos = filtrarTrabajosNoEliminados(remote.trabajos.map(normalizeRemoteTrabajo));
          }
          state.lastSyncTimestamp = Date.now();
          saveState(true);
        }
      }
    }
  } catch (err) {
    console.warn('Error de sincronización:', err);
    saveState(true);
  } finally {
    setSyncSpinner(false);
  }
}

function syncCitaServicioManual() {
  const sel = document.getElementById('citaServicio');
  const box = document.getElementById('citaServicioManualBox');
  if (!sel || !box) return;
  box.style.display = sel.value === '__MANUAL__' ? 'block' : 'none';
}

function getCitaServicioValor() {
  const sel = document.getElementById('citaServicio');
  if (!sel) return '';
  if (sel.value === '__MANUAL__') {
    const manual = document.getElementById('citaServicioManual');
    return manual ? manual.value.trim() : '';
  }
  return sel.value;
}

function setCitaServicioValor(valor) {
  const sel = document.getElementById('citaServicio');
  const manualInp = document.getElementById('citaServicioManual');
  if (!sel || !manualInp) return;

  if (SERVICIOS_CONOCIDOS.includes(valor)) {
    sel.value = valor;
    manualInp.value = '';
  } else if (valor) {
    sel.value = '__MANUAL__';
    manualInp.value = valor;
  } else {
    sel.value = 'GDR (selección de hembras)';
    manualInp.value = '';
  }
  syncCitaServicioManual();
}

function syncTrabajoTipoManual() {
  const sel = document.getElementById('trabajoTipo');
  const box = document.getElementById('trabajoTipoManualBox');
  if (!sel || !box) return;
  box.style.display = sel.value === '__MANUAL__' ? 'block' : 'none';
}

function getTrabajoTipoValor() {
  const sel = document.getElementById('trabajoTipo');
  if (!sel) return '';
  if (sel.value === '__MANUAL__') {
    const manual = document.getElementById('trabajoTipoManual');
    return manual ? manual.value.trim() : '';
  }
  return sel.value;
}

function setTrabajoTipoValor(valor) {
  const sel = document.getElementById('trabajoTipo');
  const manualInp = document.getElementById('trabajoTipoManual');
  if (!sel || !manualInp) return;

  if (SERVICIOS_CONOCIDOS.includes(valor)) {
    sel.value = valor;
    manualInp.value = '';
  } else if (valor) {
    sel.value = '__MANUAL__';
    manualInp.value = valor;
  } else {
    sel.value = 'GDR (selección de hembras)';
    manualInp.value = '';
  }
  syncTrabajoTipoManual();
  renderCamposDinamicos();
}

async function solicitarPermisoNotificacion() {
  if ('Notification' in window && Notification.permission === 'default') {
    try {
      await Notification.requestPermission();
    } catch (_) {}
  }
}

function dispararNotificacion(key, cuerpo) {
  if (state.sentAlerts[key]) return;
  state.sentAlerts[key] = true;
  localStorage.setItem(
    CONFIG.STORAGE_KEY,
    JSON.stringify({
      lastSyncTimestamp: state.lastSyncTimestamp,
      citas: state.citas,
      clientes: state.clientes,
      trabajos: state.trabajos,
      deleted: state.deleted,
      sentAlerts: state.sentAlerts
    })
  );

  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification('Dogsultorias EGW', { body: cuerpo });
    } catch (_) {}
  }
}

function revisarAlertasYRecordatorios() {
  const ahora = new Date();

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
          `Cita en ${h}h — ${cita.cliente_estancia} (${cita.tipo_trabajo} a las ${cita.hora_inicio})`
        );
      }
    });

    if (cita.alerta_personalizada) {
      const customDt = new Date(cita.alerta_personalizada);
      if (!Number.isNaN(customDt.getTime()) && ahora >= customDt) {
        dispararNotificacion(
          `custom_${cita.id}_${cita.alerta_personalizada}`,
          `Recordatorio de cita — ${cita.cliente_estancia} (${cita.fecha} ${cita.hora_inicio})`
        );
      }
    }

    const tieneTrabajo = state.trabajos.some((t) => String(t.cita_id) === String(cita.id));
    const horasTranscurridas = (ahora.getTime() - inicioDt.getTime()) / (1000 * 60 * 60);
    if (!tieneTrabajo && horasTranscurridas >= 6) {
      dispararNotificacion(
        `post6h_${cita.id}`,
        `Actualizar trabajo — ${cita.cliente_estancia}: cargá el trabajo realizado de la cita de ${cita.tipo_trabajo}.`
      );
    }
  });

  state.trabajos.forEach((t) => {
    if (t.recordatorio_seguimiento) {
      const segDt = new Date(t.recordatorio_seguimiento);
      if (!Number.isNaN(segDt.getTime()) && ahora >= segDt) {
        dispararNotificacion(
          `seg_${t.id}_${t.recordatorio_seguimiento}`,
          formatTextoSeguimientoDias(t)
        );
      }
    }
  });
}

function citaYaInicio(cita) {
  if (!cita.fecha || !cita.hora_inicio) return false;
  const inicioDt = new Date(`${cita.fecha}T${cita.hora_inicio}:00`);
  return !Number.isNaN(inicioDt.getTime()) && new Date() >= inicioDt;
}

function getDayDotFlags(isoDate) {
  const citasDelDia = state.citas.filter((c) => c.fecha === isoDate);
  const trabajosDelDia = state.trabajos.filter((t) => t.fecha === isoDate);
  const seguimientosDelDia = state.trabajos.filter(
    (t) => t.recordatorio_seguimiento && getSeguimientoDateStr(t.recordatorio_seguimiento) === isoDate
  );

  const faltaCargarTrabajo = citasDelDia.some(
    (c) => citaYaInicio(c) && !state.trabajos.some((t) => String(t.cita_id) === String(c.id))
  );

  const tieneCitaOTrabajoRegistrado = citasDelDia.length > 0 || trabajosDelDia.length > 0;

  return {
    rojo: tieneCitaOTrabajoRegistrado,
    amarillo: faltaCargarTrabajo,
    seguimiento: seguimientosDelDia.length > 0
  };
}

function buildDayCarousel() {
  const cont = document.getElementById('dayCarousel');
  if (!cont) return;

  const base = new Date(`${getTodayStr()}T12:00:00`);
  const dias = [];
  for (let offset = -3; offset <= 30; offset++) {
    const d = new Date(base);
    d.setDate(base.getDate() + offset);
    const iso = d.toISOString().slice(0, 10);
    const dow = d.toLocaleDateString('es-PY', { weekday: 'short' }).replace('.', '');
    const dom = d.getDate();
    const flags = getDayDotFlags(iso);
    dias.push({ iso, dow, dom, ...flags });
  }

  cont.innerHTML = dias
    .map(
      (item) => `<button class="day-chip ${item.iso === state.selectedDate ? 'active' : ''}" type="button" data-date="${item.iso}">
        <span class="dow">${item.dow}</span>
        <span class="dom">${item.dom}</span>
        <span class="dots-row">
          ${item.rojo ? '<i class="dot-rojo"></i>' : ''}
          ${item.amarillo ? '<i class="dot-amarillo"></i>' : ''}
          ${item.seguimiento ? '<i class="dot-seguimiento"></i>' : ''}
        </span>
      </button>`
    )
    .join('');

  cont.querySelectorAll('.day-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedDate = btn.getAttribute('data-date');
      const dt = new Date(`${state.selectedDate}T12:00:00`);
      state.calendarYear = dt.getFullYear();
      state.calendarMonth = dt.getMonth();
      renderInicio();
    });
  });
}

function buildExpandedCalendar() {
  const grid = document.getElementById('calGrid');
  const label = document.getElementById('calMonthLabel');
  if (!grid || !label) return;

  const firstOfMonth = new Date(state.calendarYear, state.calendarMonth, 1);
  label.textContent = firstOfMonth.toLocaleDateString('es-PY', { month: 'long', year: 'numeric' });

  const dows = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const startDate = new Date(state.calendarYear, state.calendarMonth, 1 - startOffset);

  let html = dows.map((d) => `<div class="cal-dow">${d}</div>`).join('');

  for (let i = 0; i < 42; i++) {
    const curr = new Date(startDate);
    curr.setDate(startDate.getDate() + i);
    const y = curr.getFullYear();
    const m = String(curr.getMonth() + 1).padStart(2, '0');
    const d = String(curr.getDate()).padStart(2, '0');
    const iso = `${y}-${m}-${d}`;
    const inMonth = curr.getMonth() === state.calendarMonth;
    const isSelected = iso === state.selectedDate;
    const flags = getDayDotFlags(iso);

    html += `<button class="cal-day-btn ${!inMonth ? 'muted' : ''} ${isSelected ? 'selected' : ''}" type="button" data-date="${iso}">
      <span>${curr.getDate()}</span>
      <span class="dots-row">
        ${flags.rojo ? '<i class="dot-rojo"></i>' : ''}
        ${flags.amarillo ? '<i class="dot-amarillo"></i>' : ''}
        ${flags.seguimiento ? '<i class="dot-seguimiento"></i>' : ''}
      </span>
    </button>`;
  }

  grid.innerHTML = html;
  grid.querySelectorAll('.cal-day-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedDate = btn.getAttribute('data-date');
      const dt = new Date(`${state.selectedDate}T12:00:00`);
      state.calendarYear = dt.getFullYear();
      state.calendarMonth = dt.getMonth();
      renderInicio();
    });
  });
}

function eliminarNotificacionSeguimiento(trabajoId) {
  const targetId = String(trabajoId || '').trim();
  if (!targetId) return;
  const idx = (state.trabajos || []).findIndex((t) => String(t.id || '').trim() === targetId);
  if (idx === -1) return;

  const oldVal = state.trabajos[idx].recordatorio_seguimiento || '';
  state.trabajos[idx] = Object.assign({}, state.trabajos[idx], {
    recordatorio_seguimiento: '',
    estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
  });

  if (oldVal) {
    delete state.sentAlerts[`seg_${targetId}_${oldVal}`];
  }

  saveState(true);
  if (state.isOnline && typeof sincronizarConGoogle === 'function') {
    sincronizarConGoogle();
  }
}

function editarNotificacionSeguimiento(trabajoId) {
  abrirEditarTrabajo(trabajoId);
  setTimeout(() => {
    const recInp = document.getElementById('trabajoRecordatorioFutura');
    if (recInp) recInp.focus();
  }, 50);
}

function eliminarNotificacionCita(citaId) {
  const targetId = String(citaId || '').trim();
  if (!targetId) return;
  const idx = (state.citas || []).findIndex((c) => String(c.id || '').trim() === targetId);
  if (idx === -1) return;

  const cita = state.citas[idx];
  const oldCustom = cita.alerta_personalizada || '';
  const oldHoras = Array.isArray(cita.alertas_horas) ? cita.alertas_horas : [];

  state.citas[idx] = Object.assign({}, cita, {
    alerta_personalizada: '',
    alertas_horas: [],
    estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
  });

  if (oldCustom) {
    delete state.sentAlerts[`custom_${targetId}_${oldCustom}`];
  }
  oldHoras.forEach((h) => {
    delete state.sentAlerts[`pre_${targetId}_${h}`];
  });

  saveState(true);
  if (state.isOnline && typeof sincronizarConGoogle === 'function') {
    sincronizarConGoogle();
  }
}

function ensureSeguimientosDiaBox() {
  const listaCitas = document.getElementById('listaCitasDia');
  if (!listaCitas || !listaCitas.parentNode) return null;

  let box = document.getElementById('seguimientosDiaBox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'seguimientosDiaBox';
    box.style.marginTop = '12px';
    listaCitas.parentNode.insertBefore(box, listaCitas.nextSibling);
  }
  return box;
}

function renderSeguimientosDia() {
  const box = ensureSeguimientosDiaBox();
  if (!box) return;

  const seguimientosDia = (state.trabajos || []).filter(
    (t) => t.recordatorio_seguimiento && getSeguimientoDateStr(t.recordatorio_seguimiento) === state.selectedDate
  );

  if (!seguimientosDia.length) {
    box.innerHTML = '';
    box.style.display = 'none';
    return;
  }

  box.style.display = 'block';
  box.innerHTML = '<h4 class="section-title" style="font-size:0.92rem; margin-bottom:8px;">Seguimientos programados</h4>';

  seguimientosDia.forEach((t) => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.style.borderLeft = '4px solid #2563eb';

    const row = document.createElement('div');
    row.className = 'item-top-row';
    row.style.alignItems = 'center';
    row.style.gap = '8px';

    const info = document.createElement('div');
    info.innerHTML = `<div class="item-title">${escapeHtml(formatTextoSeguimientoDias(t))}</div>`;

    const actionsBox = document.createElement('div');
    actionsBox.style.display = 'flex';
    actionsBox.style.gap = '6px';
    actionsBox.style.flexWrap = 'wrap';

    const btnEditNotif = document.createElement('button');
    btnEditNotif.type = 'button';
    btnEditNotif.className = 'btn btn-outline btn-sm';
    btnEditNotif.textContent = 'Editar';
    btnEditNotif.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      editarNotificacionSeguimiento(t.id);
    });

    const btnDelNotif = document.createElement('button');
    btnDelNotif.type = 'button';
    btnDelNotif.className = 'btn btn-outline btn-sm';
    btnDelNotif.style.color = '#dc2626';
    btnDelNotif.style.borderColor = '#fca5a5';
    btnDelNotif.textContent = 'Eliminar';
    btnDelNotif.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      eliminarNotificacionSeguimiento(t.id);
    });

    actionsBox.appendChild(btnEditNotif);
    actionsBox.appendChild(btnDelNotif);

    row.appendChild(info);
    row.appendChild(actionsBox);
    item.appendChild(row);
    box.appendChild(item);
  });
}

function renderInicio() {
  buildDayCarousel();
  buildExpandedCalendar();

  const hoy = getTodayStr();
  const label = document.getElementById('selectedDateLabel');
  const titulo = document.getElementById('tituloDiaCitas');
  const esHoy = state.selectedDate === hoy;

  if (label) label.textContent = esHoy ? `Hoy · ${state.selectedDate}` : `Fecha · ${state.selectedDate}`;
  if (titulo) titulo.textContent = esHoy ? 'Citas de hoy' : `Citas del ${state.selectedDate}`;

  renderCitasDia();
  renderSeguimientosDia();
}

function closeAllMenus() {
  document.querySelectorAll('.dots-menu').forEach((m) => m.classList.remove('open'));
}

function eliminarCita(citaId) {
  const targetId = String(citaId || '').trim();
  if (!targetId) return;

  state.deleted = state.deleted || { citas: [], clientes: [], trabajos: [] };
  state.deleted.citas = Array.from(
    new Set([...(state.deleted.citas || []).map((id) => String(id).trim()), targetId])
  );

  state.citas = (state.citas || []).filter((c) => String(c.id || '').trim() !== targetId);

  state.trabajos = (state.trabajos || []).map((t) =>
    String(t.cita_id || '').trim() === targetId
      ? Object.assign({}, t, {
          cita_id: '',
          estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
        })
      : t
  );

  saveState(true);
  if (state.isOnline && typeof sincronizarConGoogle === 'function') {
    sincronizarConGoogle();
  }
}

function renderCitasDia() {
  const cont = document.getElementById('listaCitasDia');
  if (!cont) return;

  const citasDia = (state.citas || [])
    .filter((c) => c.fecha === state.selectedDate)
    .sort((a, b) => (a.hora_inicio || '').localeCompare(b.hora_inicio || ''));

  if (!citasDia.length) {
    cont.innerHTML = '<p class="item-meta">No hay citas para esta fecha.</p>';
    return;
  }

  cont.innerHTML = '';

  citasDia.forEach((c) => {
    const yaInicio = citaYaInicio(c);
    const trabajoVinculado = (state.trabajos || []).find(
      (t) => String(t.cita_id || '').trim() !== '' && String(t.cita_id).trim() === String(c.id).trim()
    );
    const servicioMostrado = (trabajoVinculado && trabajoVinculado.tipo_trabajo) || c.tipo_trabajo;
    const trabajoCargado = Boolean(trabajoVinculado);
    const alertasTxt = Array.isArray(c.alertas_horas) && c.alertas_horas.length
      ? `Alertas: ${c.alertas_horas.join('h, ')}h`
      : '';
    const tieneAlertaCita = Boolean(c.alerta_personalizada) || (Array.isArray(c.alertas_horas) && c.alertas_horas.length > 0);

    const registrosHtml = trabajoVinculado
      ? renderListadoRegistrosHtml(trabajoVinculado.hallazgos_detalles)
      : '';

    const seguimientoHtml = trabajoVinculado && trabajoVinculado.recordatorio_seguimiento
      ? `<div class="item-meta" style="margin-top:4px; color:#1d4ed8; font-weight:600;">${escapeHtml(formatTextoSeguimientoDias(trabajoVinculado))}</div>`
      : '';

    const card = document.createElement('div');
    card.className = 'list-item';
    card.style.overflow = 'visible';

    const topRow = document.createElement('div');
    topRow.className = 'item-top-row';

    const infoDiv = document.createElement('div');
    infoDiv.innerHTML = `
      <div class="item-title">${escapeHtml(c.cliente_estancia)} — ${escapeHtml(servicioMostrado)}</div>
      <div class="item-meta">${escapeHtml(c.hora_inicio)} a ${escapeHtml(c.hora_fin)} ${c.dueno ? `· Dueño/a: ${escapeHtml(c.dueno)}` : ''} ${c.notas ? `· ${escapeHtml(c.notas)}` : ''}</div>
      ${alertasTxt ? `<div class="item-meta">${escapeHtml(alertasTxt)}</div>` : ''}
      ${c.alerta_personalizada ? `<div class="item-meta">Alerta personalizada: ${escapeHtml(String(c.alerta_personalizada).replace('T', ' '))}</div>` : ''}
      ${trabajoVinculado ? registrosHtml : ''}
      ${seguimientoHtml}
    `;

    const menuWrap = document.createElement('div');
    menuWrap.className = 'menu-wrap';
    menuWrap.style.position = 'relative';
    menuWrap.style.zIndex = '20';

    const dotsBtn = document.createElement('button');
    dotsBtn.className = 'dots-btn';
    dotsBtn.type = 'button';
    dotsBtn.setAttribute('aria-label', 'Opciones');
    dotsBtn.textContent = '⋮';

    const menuDiv = document.createElement('div');
    menuDiv.className = 'dots-menu';
    menuDiv.style.zIndex = '100';

    const btnEditar = document.createElement('button');
    btnEditar.type = 'button';
    btnEditar.textContent = 'Editar cita';
    btnEditar.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      menuDiv.classList.remove('open');
      abrirEditarCita(c.id);
    });
    menuDiv.appendChild(btnEditar);

    if (trabajoVinculado) {
      const btnEditarTrab = document.createElement('button');
      btnEditarTrab.type = 'button';
      btnEditarTrab.textContent = 'Editar trabajo';
      btnEditarTrab.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        menuDiv.classList.remove('open');
        abrirEditarTrabajo(trabajoVinculado.id);
      });
      menuDiv.appendChild(btnEditarTrab);
    } else {
      const btnRegTrab = document.createElement('button');
      btnRegTrab.type = 'button';
      btnRegTrab.textContent = 'Registrar trabajo';
      btnRegTrab.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        menuDiv.classList.remove('open');
        abrirRegistrarTrabajoDesdeCita(c.id);
      });
      menuDiv.appendChild(btnRegTrab);
    }

    if (tieneAlertaCita) {
      const btnDelAlerta = document.createElement('button');
      btnDelAlerta.type = 'button';
      btnDelAlerta.textContent = 'Eliminar notificación';
      btnDelAlerta.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        menuDiv.classList.remove('open');
        eliminarNotificacionCita(c.id);
      });
      menuDiv.appendChild(btnDelAlerta);
    }

    const btnEliminar = document.createElement('button');
    btnEliminar.type = 'button';
    btnEliminar.className = 'danger';
    btnEliminar.textContent = 'Eliminar cita';
    btnEliminar.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      menuDiv.classList.remove('open');
      if (!confirm('¿Estás seguro de que querés eliminar esta cita?')) return;
      eliminarCita(c.id);
    });
    menuDiv.appendChild(btnEliminar);

    dotsBtn.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const wasOpen = menuDiv.classList.contains('open');
      closeAllMenus();
      if (!wasOpen) menuDiv.classList.add('open');
    });

    menuWrap.appendChild(dotsBtn);
    menuWrap.appendChild(menuDiv);

    topRow.appendChild(infoDiv);
    topRow.appendChild(menuWrap);
    card.appendChild(topRow);

    const badgesDiv = document.createElement('div');
    badgesDiv.className = 'item-badges';
    badgesDiv.style.alignItems = 'center';

    if (trabajoCargado) {
      const statusBadge = document.createElement('span');
      statusBadge.className = 'pill pill-sync';
      statusBadge.textContent = 'Trabajo registrado';
      badgesDiv.appendChild(statusBadge);
    } else if (yaInicio) {
      const regBtn = document.createElement('button');
      regBtn.className = 'pill pill-work';
      regBtn.style.border = 'none';
      regBtn.style.cursor = 'pointer';
      regBtn.type = 'button';
      regBtn.textContent = 'Registro de trabajo (cargar)';
      regBtn.addEventListener('click', () => abrirRegistrarTrabajoDesdeCita(c.id));
      badgesDiv.appendChild(regBtn);
    } else {
      const b1 = document.createElement('span');
      b1.className = 'pill pill-service';
      b1.textContent = 'Cita programada';
      badgesDiv.appendChild(b1);
    }

    card.appendChild(badgesDiv);
    cont.appendChild(card);
  });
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
          `<option value="${cl.id}" ${String(cl.id) === String(selectedId) ? 'selected' : ''}>${escapeHtml(cl.nombre_productor_estancia)}${
            cl.dueno ? ` (${escapeHtml(cl.dueno)})` : ''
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
  setCitaServicioValor('GDR (selección de hembras)');
  const alertaPers = document.getElementById('citaAlertaPersonalizada');
  if (alertaPers) alertaPers.value = '';
  document.getElementById('citaNotas').value = '';
  document.getElementById('citaError').style.display = 'none';
  document.getElementById('inlineNuevoClienteBox').style.display = 'none';
  document.querySelectorAll('.alerta-chk').forEach((chk) => { chk.checked = false; });
  poblarSelectClientes('citaClienteSelect', state.selectedClientId || '');
  document.getElementById('modalCita').classList.add('open');
}

function abrirEditarCita(citaId) {
  const c = state.citas.find((item) => String(item.id) === String(citaId));
  if (!c) return;
  document.getElementById('modalCitaTitulo').textContent = 'Editar cita';
  document.getElementById('citaEditId').value = c.id;
  document.getElementById('citaFecha').value = c.fecha;
  document.getElementById('citaInicio').value = c.hora_inicio;
  document.getElementById('citaFin').value = c.hora_fin;
  setCitaServicioValor(c.tipo_trabajo);
  const alertaPers = document.getElementById('citaAlertaPersonalizada');
  if (alertaPers) alertaPers.value = c.alerta_personalizada || '';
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

function handleCitaSubmit(e) {
  e.preventDefault();
  const errBox = document.getElementById('citaError');
  errBox.style.display = 'none';

  const editId = document.getElementById('citaEditId').value;
  const fecha = document.getElementById('citaFecha').value;
  const horaInicio = document.getElementById('citaInicio').value;
  const horaFin = document.getElementById('citaFin').value;
  const clienteId = document.getElementById('citaClienteSelect').value;
  const tipoTrabajo = getCitaServicioValor();
  const alertaPersEl = document.getElementById('citaAlertaPersonalizada');
  const alertaPersonalizada = alertaPersEl ? alertaPersEl.value : '';
  const notas = document.getElementById('citaNotas').value.trim();

  if (!fecha || !horaInicio || !horaFin || !clienteId || !tipoTrabajo) {
    errBox.textContent = 'Completá fecha, horario, cliente y servicio (o escribí el servicio manual).';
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
      String(c.id) !== String(editId) &&
      c.fecha === fecha &&
      overlaps(horaInicio, horaFin, c.hora_inicio, c.hora_fin)
  );

  if (conflicto) {
    errBox.textContent = `Horario ocupado por "${conflicto.cliente_estancia}" (${conflicto.hora_inicio}–${conflicto.hora_fin}).`;
    errBox.style.display = 'block';
    return;
  }

  const clienteObj = state.clientes.find((cl) => String(cl.id) === String(clienteId));
  const alertasHoras = Array.from(document.querySelectorAll('.alerta-chk:checked')).map((chk) =>
    Number(chk.value)
  );

  if (editId) {
    const idx = state.citas.findIndex((c) => String(c.id) === String(editId));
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
        alerta_personalizada: alertaPersonalizada,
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
      alerta_personalizada: alertaPersonalizada,
      estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
    });
  }

  state.selectedDate = fecha;
  const dt = new Date(`${fecha}T12:00:00`);
  state.calendarYear = dt.getFullYear();
  state.calendarMonth = dt.getMonth();
  document.getElementById('modalCita').classList.remove('open');
  saveState(true);
  if (state.isOnline) sincronizarConGoogle();
}

function crearClienteObjeto({ estancia, dueno, telefono, ubicacion, objetivo, obs }) {
  const soloNumeros = String(telefono || '').replace(/\D+/g, '');
  return {
    id: `cli_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    nombre_productor_estancia: estancia.trim(),
    dueno: (dueno || '').trim(),
    telefono_contacto: soloNumeros,
    ubicacion_campo: (ubicacion || '').trim(),
    objetivo_productivo: (objetivo || '').trim(),
    observaciones: (obs || '').trim(),
    estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
  };
}

function abrirNuevoClienteModal() {
  document.getElementById('modalClienteTitulo').textContent = 'Nuevo cliente';
  document.getElementById('clienteEditId').value = '';
  document.getElementById('formCliente').reset();
  document.getElementById('modalCliente').classList.add('open');
}

function abrirEditarCliente(clienteId) {
  const cl = state.clientes.find((i) => String(i.id) === String(clienteId));
  if (!cl) return;

  document.getElementById('modalClienteTitulo').textContent = 'Editar cliente';
  document.getElementById('clienteEditId').value = cl.id;
  document.getElementById('clienteEstancia').value = cl.nombre_productor_estancia || '';
  document.getElementById('clienteDueno').value = cl.dueno || '';
  document.getElementById('clienteTelefono').value = cl.telefono_contacto || '';
  document.getElementById('clienteUbicacion').value = cl.ubicacion_campo || '';
  document.getElementById('clienteObjetivo').value = cl.objetivo_productivo || '';
  document.getElementById('clienteObs').value = cl.observaciones || '';
  document.getElementById('modalCliente').classList.add('open');
}

function handleClienteSubmit(e) {
  e.preventDefault();
  const editId = document.getElementById('clienteEditId').value;
  const estancia = document.getElementById('clienteEstancia').value.trim();
  const dueno = document.getElementById('clienteDueno').value.trim();
  const soloNumeros = String(document.getElementById('clienteTelefono').value || '').replace(/\D+/g, '');
  const ubicacion = document.getElementById('clienteUbicacion').value.trim();
  const objetivo = document.getElementById('clienteObjetivo').value.trim();
  const obs = document.getElementById('clienteObs').value.trim();
  if (!estancia) return;

  if (editId) {
    const idx = state.clientes.findIndex((i) => String(i.id) === String(editId));
    if (idx !== -1) {
      state.clientes[idx] = Object.assign({}, state.clientes[idx], {
        nombre_productor_estancia: estancia,
        dueno,
        telefono_contacto: soloNumeros,
        ubicacion_campo: ubicacion,
        objetivo_productivo: objetivo,
        observaciones: obs,
        estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
      });
      state.selectedClientId = editId;
    }
  } else {
    const nuevo = crearClienteObjeto({ estancia, dueno, telefono: soloNumeros, ubicacion, objetivo, obs });
    state.clientes.push(nuevo);
    state.selectedClientId = nuevo.id;
  }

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

function perteneceACliente(registro, cliente) {
  if (!registro || !cliente) return false;
  const cid = String(cliente.id || '').trim();
  const nombreCl = (cliente.nombre_productor_estancia || '').trim();
  const regCid = String(registro.cliente_id || '').trim();
  const regEstancia = (registro.cliente_estancia || '').trim();
  return (cid && regCid === cid) || (nombreCl && regEstancia === nombreCl);
}

function eliminarCliente(clienteId) {
  const targetId = String(clienteId || '').trim();
  const cl = state.clientes.find((i) => String(i.id || '').trim() === targetId);
  if (!cl) return;

  const seguro = confirm(
    `¿Estás seguro de que querés eliminar al cliente "${cl.nombre_productor_estancia}"? También se eliminarán todas sus citas y trabajos registrados.`
  );
  if (!seguro) return;

  const citasEliminadas = state.citas.filter((c) => perteneceACliente(c, cl));
  const trabajosEliminados = state.trabajos.filter((t) => perteneceACliente(t, cl));

  state.deleted = state.deleted || { citas: [], clientes: [], trabajos: [] };
  state.deleted.clientes = Array.from(new Set([...(state.deleted.clientes || []), targetId]));
  state.deleted.citas = Array.from(
    new Set([
      ...(state.deleted.citas || []),
      ...citasEliminadas.map((c) => String(c.id || '').trim()).filter(Boolean)
    ])
  );
  state.deleted.trabajos = Array.from(
    new Set([
      ...(state.deleted.trabajos || []),
      ...trabajosEliminados.map((t) => String(t.id || '').trim()).filter(Boolean)
    ])
  );

  state.clientes = state.clientes.filter((i) => String(i.id || '').trim() !== targetId);
  state.citas = state.citas.filter((c) => !perteneceACliente(c, cl));
  state.trabajos = state.trabajos.filter((t) => !perteneceACliente(t, cl));

  if (String(state.selectedClientId || '').trim() === targetId) {
    state.selectedClientId = null;
  }

  saveState(true);
  if (state.isOnline) sincronizarConGoogle();
}

function renderClientes() {
  const buscarEl = document.getElementById('buscarClienteInput');
  const q = (buscarEl ? buscarEl.value : '').toLowerCase().trim();
  const cont = document.getElementById('listaClientes');
  if (!cont) return;

  const filtrados = state.clientes.filter((cl) => {
    if (!q) return true;
    const estancia = (cl.nombre_productor_estancia || '').toLowerCase();
    const dueno = (cl.dueno || '').toLowerCase();
    return estancia.includes(q) || dueno.includes(q);
  });

  cont.innerHTML = '';

  if (!filtrados.length) {
    cont.innerHTML = '<p class="item-meta">No se encontraron clientes con ese criterio.</p>';
  } else {
    filtrados.forEach((cl) => {
      const trabajosCount = state.trabajos.filter((t) => perteneceACliente(t, cl)).length;

      const pendientesCount = state.citas.filter(
        (c) =>
          perteneceACliente(c, cl) &&
          citaYaInicio(c) &&
          !state.trabajos.some((t) => String(t.cita_id) === String(c.id))
      ).length;

      const card = document.createElement('div');
      card.className = 'list-item client-card';
      card.addEventListener('click', () => seleccionarCliente(cl.id));

      const topRow = document.createElement('div');
      topRow.className = 'item-top-row';

      const infoDiv = document.createElement('div');
      infoDiv.innerHTML = `
        <div class="item-title">${escapeHtml(cl.nombre_productor_estancia)}</div>
        <div class="item-meta">Dueño/a: ${escapeHtml(cl.dueno || 'No especificado')} · ${escapeHtml(cl.ubicacion_campo || 'Sin ubicación')}</div>
      `;

      const rightBox = document.createElement('div');
      rightBox.style.display = 'flex';
      rightBox.style.alignItems = 'center';
      rightBox.style.gap = '6px';

      const btnExp = document.createElement('button');
      btnExp.className = 'btn btn-outline btn-sm';
      btnExp.type = 'button';
      btnExp.textContent = 'Exportar';
      btnExp.addEventListener('click', (ev) => {
        ev.stopPropagation();
        exportarClienteIndividualXlsx(cl.id);
      });

      const menuWrap = document.createElement('div');
      menuWrap.className = 'menu-wrap';

      const dotsBtn = document.createElement('button');
      dotsBtn.className = 'dots-btn';
      dotsBtn.type = 'button';
      dotsBtn.setAttribute('aria-label', 'Opciones');
      dotsBtn.textContent = '⋮';

      const menuDiv = document.createElement('div');
      menuDiv.className = 'dots-menu';

      const btnEdit = document.createElement('button');
      btnEdit.type = 'button';
      btnEdit.textContent = 'Editar cliente';
      btnEdit.addEventListener('click', (ev) => {
        ev.stopPropagation();
        closeAllMenus();
        abrirEditarCliente(cl.id);
      });

      const btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.className = 'danger';
      btnDel.textContent = 'Eliminar cliente';
      btnDel.addEventListener('click', (ev) => {
        ev.stopPropagation();
        closeAllMenus();
        eliminarCliente(cl.id);
      });

      menuDiv.appendChild(btnEdit);
      menuDiv.appendChild(btnDel);

      dotsBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const wasOpen = menuDiv.classList.contains('open');
        closeAllMenus();
        if (!wasOpen) menuDiv.classList.add('open');
      });

      menuWrap.appendChild(dotsBtn);
      menuWrap.appendChild(menuDiv);

      rightBox.appendChild(btnExp);
      rightBox.appendChild(menuWrap);

      topRow.appendChild(infoDiv);
      topRow.appendChild(rightBox);
      card.appendChild(topRow);

      const badges = document.createElement('div');
      badges.className = 'item-badges';
      badges.innerHTML = `
        <span class="pill pill-service">${trabajosCount} trabajo(s)</span>
        ${pendientesCount > 0 ? `<span class="pill pill-work">${pendientesCount} carga de trabajo pendiente</span>` : ''}
      `;
      card.appendChild(badges);

      cont.appendChild(card);
    });
  }

  renderPerfilCliente();
}

function seleccionarCliente(clienteId) {
  state.selectedClientId = clienteId;
  renderPerfilCliente();
  const perfil = document.getElementById('perfilClienteCard');
  if (perfil) perfil.scrollIntoView({ behavior: 'smooth' });
}

function eliminarTrabajo(trabajoId) {
  if (!confirm('¿Estás seguro de que querés eliminar este trabajo registrado?')) return;
  state.trabajos = state.trabajos.filter((t) => String(t.id) !== String(trabajoId));
  state.deleted.trabajos = state.deleted.trabajos || [];
  state.deleted.trabajos.push(String(trabajoId));
  saveState(true);
  if (state.isOnline) sincronizarConGoogle();
}

function renderPerfilCliente() {
  const card = document.getElementById('perfilClienteCard');
  if (!card) return;

  const cl = state.clientes.find((item) => String(item.id) === String(state.selectedClientId));
  if (!cl) {
    card.style.display = 'none';
    return;
  }

  card.style.display = 'block';
  card.innerHTML = '';

  const trabajosCliente = state.trabajos.filter((t) => perteneceACliente(t, cl));

  const citasPendientesTrabajo = state.citas.filter(
    (c) =>
      perteneceACliente(c, cl) &&
      citaYaInicio(c) &&
      !state.trabajos.some((t) => String(t.cita_id) === String(c.id))
  );

  const header = document.createElement('div');
  header.className = 'section-header';
  header.innerHTML = `
    <div>
      <h3 class="section-title">${escapeHtml(cl.nombre_productor_estancia)}</h3>
      <div class="item-meta">Dueño/a: ${escapeHtml(cl.dueno || 'No especificado')} · Tel: ${escapeHtml(cl.telefono_contacto || 'N/D')} · Campo: ${escapeHtml(cl.ubicacion_campo || 'N/D')}</div>
    </div>
  `;

  const actions = document.createElement('div');
  actions.style.display = 'flex';
  actions.style.gap = '6px';
  actions.style.flexWrap = 'wrap';

  const btnReg = document.createElement('button');
  btnReg.className = 'btn btn-coral btn-sm';
  btnReg.type = 'button';
  btnReg.textContent = '+ Registrar trabajo';
  btnReg.addEventListener('click', () => abrirRegistrarTrabajoParaCliente(cl.id));

  const btnExpCl = document.createElement('button');
  btnExpCl.className = 'btn btn-outline btn-sm';
  btnExpCl.type = 'button';
  btnExpCl.textContent = 'Exportar';
  btnExpCl.addEventListener('click', () => exportarClienteIndividualXlsx(cl.id));

  actions.appendChild(btnReg);
  actions.appendChild(btnExpCl);
  header.appendChild(actions);
  card.appendChild(header);

  if (citasPendientesTrabajo.length) {
    const pendBox = document.createElement('div');
    pendBox.className = 'alert-box';
    pendBox.style.display = 'block';
    pendBox.innerHTML = '<strong>Carga de trabajo pendiente:</strong>';

    citasPendientesTrabajo.forEach((cp) => {
      const row = document.createElement('div');
      row.style.marginTop = '6px';
      row.style.display = 'flex';
      row.style.justifyContent = 'space-between';
      row.style.alignItems = 'center';
      row.style.gap = '8px';
      row.style.flexWrap = 'wrap';

      const txt = document.createElement('span');
      txt.textContent = `${cp.fecha} (${cp.hora_inicio}) — ${cp.tipo_trabajo}`;

      const btnLoad = document.createElement('button');
      btnLoad.className = 'pill pill-work';
      btnLoad.style.border = 'none';
      btnLoad.style.cursor = 'pointer';
      btnLoad.type = 'button';
      btnLoad.textContent = 'Registro de trabajo (cargar)';
      btnLoad.addEventListener('click', () => abrirRegistrarTrabajoDesdeCita(cp.id));

      row.appendChild(txt);
      row.appendChild(btnLoad);
      pendBox.appendChild(row);
    });

    card.appendChild(pendBox);
  }

  const seguimientosCliente = trabajosCliente.filter((t) => Boolean(t.recordatorio_seguimiento));
  if (seguimientosCliente.length) {
    const segBox = document.createElement('div');
    segBox.style.marginTop = '8px';
    segBox.style.marginBottom = '8px';
    segBox.innerHTML = '<h4 class="section-title" style="font-size:0.92rem; margin-bottom:6px;">Seguimientos programados</h4>';

    seguimientosCliente.forEach((t) => {
      const item = document.createElement('div');
      item.className = 'list-item';
      item.style.borderLeft = '4px solid #2563eb';

      const row = document.createElement('div');
      row.className = 'item-top-row';
      row.style.alignItems = 'center';
      row.style.gap = '8px';

      const info = document.createElement('div');
      info.innerHTML = `<div class="item-title">${escapeHtml(formatTextoSeguimientoDias(t))}</div>`;

      const actionsBox = document.createElement('div');
      actionsBox.style.display = 'flex';
      actionsBox.style.gap = '6px';

      const btnEditSeg = document.createElement('button');
      btnEditSeg.type = 'button';
      btnEditSeg.className = 'btn btn-outline btn-sm';
      btnEditSeg.textContent = 'Editar';
      btnEditSeg.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        editarNotificacionSeguimiento(t.id);
      });

      const btnDelSeg = document.createElement('button');
      btnDelSeg.type = 'button';
      btnDelSeg.className = 'btn btn-outline btn-sm';
      btnDelSeg.style.color = '#dc2626';
      btnDelSeg.style.borderColor = '#fca5a5';
      btnDelSeg.textContent = 'Eliminar';
      btnDelSeg.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        eliminarNotificacionSeguimiento(t.id);
      });

      actionsBox.appendChild(btnEditSeg);
      actionsBox.appendChild(btnDelSeg);

      row.appendChild(info);
      row.appendChild(actionsBox);
      item.appendChild(row);
      segBox.appendChild(item);
    });

    card.appendChild(segBox);
  }

  const subTitle = document.createElement('h4');
  subTitle.className = 'section-title';
  subTitle.style.fontSize = '0.92rem';
  subTitle.style.marginTop = '8px';
  subTitle.style.marginBottom = '8px';
  subTitle.textContent = 'Trabajos realizados';
  card.appendChild(subTitle);

  if (!trabajosCliente.length) {
    const empty = document.createElement('p');
    empty.className = 'item-meta';
    empty.textContent = 'Todavía no hay trabajos registrados para este cliente.';
    card.appendChild(empty);
  } else {
    trabajosCliente.forEach((t) => {
      const item = document.createElement('div');
      item.className = 'list-item';

      const top = document.createElement('div');
      top.className = 'item-top-row';

      const info = document.createElement('div');
      info.innerHTML = `
        <div class="item-title">${escapeHtml(t.tipo_trabajo)} — ${escapeHtml(t.fecha)}</div>
        ${renderListadoRegistrosHtml(t.hallazgos_detalles)}
        ${t.insumos ? `<div class="item-meta" style="margin-top:4px;">Insumos: ${escapeHtml(t.insumos)}</div>` : ''}
        ${t.recordatorio_seguimiento ? `<div class="item-meta" style="color:#1d4ed8; font-weight:600;">${escapeHtml(formatTextoSeguimientoDias(t))}</div>` : ''}
      `;

      const rightControls = document.createElement('div');
      rightControls.style.display = 'flex';
      rightControls.style.alignItems = 'center';
      rightControls.style.gap = '6px';

      const btnExpT = document.createElement('button');
      btnExpT.className = 'btn btn-outline btn-sm';
      btnExpT.type = 'button';
      btnExpT.textContent = 'Exportar';
      btnExpT.addEventListener('click', (ev) => {
        ev.stopPropagation();
        exportarTrabajoIndividualXlsx(t.id);
      });

      const menuWrap = document.createElement('div');
      menuWrap.className = 'menu-wrap';

      const dotsBtn = document.createElement('button');
      dotsBtn.className = 'dots-btn';
      dotsBtn.type = 'button';
      dotsBtn.setAttribute('aria-label', 'Opciones');
      dotsBtn.textContent = '⋮';

      const menuDiv = document.createElement('div');
      menuDiv.className = 'dots-menu';

      const btnEditT = document.createElement('button');
      btnEditT.type = 'button';
      btnEditT.textContent = 'Editar trabajo';
      btnEditT.addEventListener('click', (ev) => {
        ev.stopPropagation();
        closeAllMenus();
        abrirEditarTrabajo(t.id);
      });

      const btnDelT = document.createElement('button');
      btnDelT.type = 'button';
      btnDelT.className = 'danger';
      btnDelT.textContent = 'Eliminar trabajo';
      btnDelT.addEventListener('click', (ev) => {
        ev.stopPropagation();
        closeAllMenus();
        eliminarTrabajo(t.id);
      });

      menuDiv.appendChild(btnEditT);
      menuDiv.appendChild(btnDelT);

      dotsBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const wasOpen = menuDiv.classList.contains('open');
        closeAllMenus();
        if (!wasOpen) menuDiv.classList.add('open');
      });

      menuWrap.appendChild(dotsBtn);
      menuWrap.appendChild(menuDiv);

      rightControls.appendChild(btnExpT);
      rightControls.appendChild(menuWrap);

      top.appendChild(info);
      top.appendChild(rightControls);
      item.appendChild(top);
      card.appendChild(item);
    });
  }
}

function ensureHistorialModalBox() {
  const hallazgosInp = document.getElementById('trabajoHallazgos');
  if (!hallazgosInp || !hallazgosInp.parentNode) return null;

  let box = document.getElementById('trabajoHistorialPreviewBox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'trabajoHistorialPreviewBox';
    box.style.marginBottom = '8px';
    box.style.padding = '8px 10px';
    box.style.borderRadius = '8px';
    box.style.background = '#f8fafc';
    box.style.border = '1px solid #e2e8f0';
    box.style.display = 'none';
    hallazgosInp.parentNode.insertBefore(box, hallazgosInp);
  }
  return box;
}

function renderCamposDinamicos() {
  const tipo = getTrabajoTipoValor() || 'Trabajo';
  const box = document.getElementById('camposDinamicosTrabajo');
  if (!box) return;
  const campos = CAMPOS_POR_SERVICIO[tipo] || ['Detalle del trabajo realizado', 'Cantidad / Animales involucrados', 'Observaciones / Resultados'];
  box.innerHTML = `
    <div class="dynamic-title">Detalle específico: ${escapeHtml(tipo)}</div>
    <div class="form-row">
      ${campos
        .map(
          (lbl, idx) => `<div class="field" style="margin-bottom:4px;">
            <label for="dyn_${idx}">${escapeHtml(lbl)}</label>
            <input id="dyn_${idx}" class="input dyn-input" data-label="${escapeHtml(lbl)}" type="text" value="" />
          </div>`
        )
        .join('')}
    </div>
  `;
}

function limpiarCamposDinamicos() {
  document.querySelectorAll('.dyn-input').forEach((inp) => {
    inp.value = '';
  });
}

function resolverClienteIdParaCita(cita) {
  if (cita.cliente_id && state.clientes.some((cl) => String(cl.id) === String(cita.cliente_id))) {
    return String(cita.cliente_id);
  }
  const porNombre = state.clientes.find(
    (cl) => (cl.nombre_productor_estancia || '').trim() === (cita.cliente_estancia || '').trim()
  );
  return porNombre ? String(porNombre.id) : String(cita.cliente_id || '');
}

function abrirRegistrarTrabajoDesdeCita(citaId) {
  solicitarPermisoNotificacion();
  const cita = state.citas.find((c) => String(c.id) === String(citaId));
  if (!cita) return;

  const trabajoExistente = (state.trabajos || []).find(
    (t) => String(t.cita_id || '').trim() !== '' && String(t.cita_id).trim() === String(cita.id).trim()
  );
  if (trabajoExistente) {
    abrirEditarTrabajo(trabajoExistente.id);
    return;
  }

  const clienteResuelto = resolverClienteIdParaCita(cita);
  const fechaCita = normalizeDateStr(cita.fecha) || state.selectedDate || getTodayStr();
  const servicioCita = cita.tipo_trabajo || 'GDR (selección de hembras)';

  const histBox = ensureHistorialModalBox();
  if (histBox) {
    histBox.innerHTML = '';
    histBox.style.display = 'none';
  }

  document.getElementById('trabajoError').style.display = 'none';
  document.getElementById('modalTrabajoTitulo').textContent = 'Registro de trabajo (1er registro)';
  document.getElementById('trabajoEditId').value = '';
  document.getElementById('trabajoCitaId').value = String(cita.id);
  document.getElementById('trabajoClienteId').value = clienteResuelto;
  document.getElementById('trabajoFecha').value = fechaCita;
  document.getElementById('trabajoHallazgos').value = '';
  document.getElementById('trabajoHallazgos').placeholder = 'Observaciones adicionales del 1er registro (opcional)';
  document.getElementById('trabajoInsumos').value = '';
  const recInp = document.getElementById('trabajoRecordatorioFutura');
  if (recInp) recInp.value = '';

  poblarSelectClientes('trabajoClienteSelect', clienteResuelto);
  setTrabajoTipoValor(servicioCita);
  limpiarCamposDinamicos();
  document.getElementById('modalTrabajo').classList.add('open');
}

function abrirRegistrarTrabajoParaCliente(clienteId) {
  solicitarPermisoNotificacion();
  const fechaBase = state.selectedDate || getTodayStr();

  const histBox = ensureHistorialModalBox();
  if (histBox) {
    histBox.innerHTML = '';
    histBox.style.display = 'none';
  }

  document.getElementById('trabajoError').style.display = 'none';
  document.getElementById('modalTrabajoTitulo').textContent = 'Registro de trabajo (1er registro)';
  document.getElementById('trabajoEditId').value = '';
  document.getElementById('trabajoCitaId').value = '';
  document.getElementById('trabajoClienteId').value = String(clienteId);
  document.getElementById('trabajoFecha').value = fechaBase;
  document.getElementById('trabajoHallazgos').value = '';
  document.getElementById('trabajoHallazgos').placeholder = 'Observaciones adicionales del 1er registro (opcional)';
  document.getElementById('trabajoInsumos').value = '';
  const recInp = document.getElementById('trabajoRecordatorioFutura');
  if (recInp) recInp.value = '';

  poblarSelectClientes('trabajoClienteSelect', clienteId);
  setTrabajoTipoValor('GDR (selección de hembras)');
  limpiarCamposDinamicos();
  document.getElementById('modalTrabajo').classList.add('open');
}

function abrirEditarTrabajo(trabajoId) {
  solicitarPermisoNotificacion();
  const t = state.trabajos.find((item) => String(item.id) === String(trabajoId));
  if (!t) return;

  const citaAsociada = t.cita_id
    ? state.citas.find((c) => String(c.id) === String(t.cita_id))
    : null;

  const clienteResuelto =
    (t.cliente_id && state.clientes.some((cl) => String(cl.id) === String(t.cliente_id))
      ? String(t.cliente_id)
      : '') ||
    (citaAsociada ? resolverClienteIdParaCita(citaAsociada) : '') ||
    (() => {
      const clPorNombre = state.clientes.find(
        (cl) => (cl.nombre_productor_estancia || '').trim() === (t.cliente_estancia || '').trim()
      );
      return clPorNombre ? String(clPorNombre.id) : String(t.cliente_id || '');
    })();

  const fechaResuelta =
    normalizeDateStr(t.fecha) ||
    (citaAsociada ? normalizeDateStr(citaAsociada.fecha) : '') ||
    getTodayStr();

  const servicioResuelto =
    t.tipo_trabajo ||
    (citaAsociada ? citaAsociada.tipo_trabajo : '') ||
    'GDR (selección de hembras)';

  const registrosExistentes = parsearRegistrosHistorial(t.hallazgos_detalles);
  const proximoTitulo = formatRegistroTitulo(registrosExistentes.length + 1);

  const histBox = ensureHistorialModalBox();
  if (histBox) {
    if (registrosExistentes.length > 0) {
      histBox.innerHTML = `
        <div class="item-meta" style="font-weight:700; color:#334155; margin-bottom:4px;">Registros guardados:</div>
        ${renderListadoRegistrosHtml(t.hallazgos_detalles)}
      `;
      histBox.style.display = 'block';
    } else {
      histBox.innerHTML = '';
      histBox.style.display = 'none';
    }
  }

  document.getElementById('trabajoError').style.display = 'none';
  document.getElementById('modalTrabajoTitulo').textContent = `Editar trabajo — Agregar ${proximoTitulo}`;
  document.getElementById('trabajoEditId').value = String(t.id);
  document.getElementById('trabajoCitaId').value = String(t.cita_id || (citaAsociada ? citaAsociada.id : ''));
  document.getElementById('trabajoClienteId').value = clienteResuelto;
  document.getElementById('trabajoFecha').value = fechaResuelta;
  document.getElementById('trabajoHallazgos').value = '';
  document.getElementById('trabajoHallazgos').placeholder = `Detalle para ${proximoTitulo} (opcional)`;
  document.getElementById('trabajoInsumos').value = t.insumos || '';
  const recInp = document.getElementById('trabajoRecordatorioFutura');
  if (recInp) recInp.value = t.recordatorio_seguimiento || '';

  poblarSelectClientes('trabajoClienteSelect', clienteResuelto);
  setTrabajoTipoValor(servicioResuelto);
  limpiarCamposDinamicos();
  document.getElementById('modalTrabajo').classList.add('open');
}

function handleTrabajoSubmit(e) {
  e.preventDefault();
  const errBox = document.getElementById('trabajoError');
  errBox.style.display = 'none';

  const editId = document.getElementById('trabajoEditId').value;
  const citaId = document.getElementById('trabajoCitaId').value;
  const fecha = normalizeDateStr(document.getElementById('trabajoFecha').value);
  const clienteId = document.getElementById('trabajoClienteSelect').value;
  const tipo = getTrabajoTipoValor();

  if (!fecha || !clienteId || !tipo) {
    errBox.textContent = 'Completá fecha, cliente y tipo de trabajo (o escribí el tipo manual).';
    errBox.style.display = 'block';
    return;
  }

  const cl = state.clientes.find((item) => String(item.id) === String(clienteId));
  const citaIdx = citaId ? state.citas.findIndex((c) => String(c.id) === String(citaId)) : -1;
  const citaObj = citaIdx !== -1 ? state.citas[citaIdx] : null;

  const camposExtras = Array.from(document.querySelectorAll('.dyn-input'))
    .map((inp) => {
      const val = limpiarTextoLinea(inp.value);
      return val ? `${limpiarTextoLinea(inp.dataset.label)}: ${val}` : '';
    })
    .filter(Boolean);

  const generalLimpio = limpiarTextoLinea(document.getElementById('trabajoHallazgos').value);
  const camposNuevoRegistro = generalLimpio
    ? [...camposExtras, `Observaciones: ${generalLimpio}`]
    : camposExtras;

  const recEl = document.getElementById('trabajoRecordatorioFutura');
  const recordatorioSeguimiento = recEl ? recEl.value : '';
  const insumos = document.getElementById('trabajoInsumos').value.trim();

  if (editId) {
    const idx = state.trabajos.findIndex((item) => String(item.id) === String(editId));
    if (idx !== -1) {
      const previo = state.trabajos[idx];
      const registrosPrevios = parsearRegistrosHistorial(previo.hallazgos_detalles);

      if (camposNuevoRegistro.length > 0) {
        registrosPrevios.push({
          numero: registrosPrevios.length + 1,
          titulo: formatRegistroTitulo(registrosPrevios.length + 1),
          campos: camposNuevoRegistro
        });
      }

      const hallazgosActualizados = serializarRegistrosHistorial(registrosPrevios);

      state.trabajos[idx] = Object.assign({}, previo, {
        cita_id: citaId || previo.cita_id || '',
        fecha,
        cliente_id: clienteId,
        cliente_estancia: cl
          ? cl.nombre_productor_estancia
          : (citaObj ? citaObj.cliente_estancia : previo.cliente_estancia),
        dueno: cl ? cl.dueno || '' : (citaObj ? citaObj.dueno || '' : previo.dueno || ''),
        tipo_trabajo: tipo,
        hallazgos_detalles: hallazgosActualizados,
        insumos,
        recordatorio_seguimiento: recordatorioSeguimiento,
        estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
      });
    }
  } else {
    const registrosIniciales = [
      {
        numero: 1,
        titulo: formatRegistroTitulo(1),
        campos: camposNuevoRegistro.length > 0 ? camposNuevoRegistro : ['Sin observaciones']
      }
    ];

    state.trabajos.push({
      id: `trab_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      cita_id: citaId || '',
      fecha,
      cliente_id: clienteId,
      cliente_estancia: cl ? cl.nombre_productor_estancia : (citaObj ? citaObj.cliente_estancia : ''),
      dueno: cl ? cl.dueno || '' : (citaObj ? citaObj.dueno || '' : ''),
      tipo_trabajo: tipo,
      hallazgos_detalles: serializarRegistrosHistorial(registrosIniciales),
      insumos,
      recordatorio_seguimiento: recordatorioSeguimiento,
      estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
    });
  }

  state.selectedClientId = clienteId;
  document.getElementById('modalTrabajo').classList.remove('open');
  limpiarCamposDinamicos();
  document.getElementById('trabajoEditId').value = '';
  document.getElementById('trabajoCitaId').value = '';
  document.getElementById('trabajoHallazgos').value = '';
  document.getElementById('trabajoInsumos').value = '';
  if (recEl) recEl.value = '';
  document.getElementById('trabajoTipoManual').value = '';
  saveState(true);
  if (state.isOnline) sincronizarConGoogle();
}

function writeXlsx(filename, sheetsData) {
  if (typeof XLSX === 'undefined') {
    alert('No se pudo cargar la librería de exportación.');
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
    ['Fecha', 'Hora Inicio', 'Hora Fin', 'Estancia', 'Dueño/a', 'Servicio', 'Alertas (hs)', 'Alerta Personalizada', 'Notas'],
    ...state.citas.map((c) => [
      c.fecha,
      c.hora_inicio,
      c.hora_fin,
      c.cliente_estancia,
      c.dueno || '',
      c.tipo_trabajo,
      Array.isArray(c.alertas_horas) ? c.alertas_horas.join(', ') : '',
      c.alerta_personalizada || '',
      c.notas || ''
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
    ['Fecha', 'Estancia', 'Dueño/a', 'Tipo de Trabajo', 'Hallazgos / Detalles', 'Insumos', 'Recordatorio Futuro'],
    ...state.trabajos.map((t) => [
      t.fecha,
      t.cliente_estancia,
      t.dueno || '',
      t.tipo_trabajo,
      t.hallazgos_detalles || '',
      t.insumos || '',
      t.recordatorio_seguimiento || ''
    ])
  ];
  writeXlsx('Dogsultorias_EGW_Trabajos.xlsx', { Trabajos: rows });
}

function exportarClienteIndividualXlsx(clienteId) {
  const cl = state.clientes.find((item) => String(item.id) === String(clienteId));
  if (!cl) return;

  const trabajosCl = state.trabajos.filter((t) => perteneceACliente(t, cl));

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
    ['Fecha', 'Tipo de Trabajo', 'Hallazgos / Detalles', 'Insumos', 'Recordatorio Futuro'],
    ...trabajosCl.map((t) => [
      t.fecha,
      t.tipo_trabajo,
      t.hallazgos_detalles || '',
      t.insumos || '',
      t.recordatorio_seguimiento || ''
    ])
  ];

  const safeName = (cl.nombre_productor_estancia || 'Cliente').replace(/[^a-zA-Z0-9_-]/g, '_');
  writeXlsx(`Cliente_${safeName}.xlsx`, {
    Ficha: fichaRows,
    Trabajos: trabajosRows
  });
}

function exportarTrabajoIndividualXlsx(trabajoId) {
  const t = state.trabajos.find((item) => String(item.id) === String(trabajoId));
  if (!t) return;

  const rows = [
    ['Fecha', 'Estancia', 'Dueño/a', 'Tipo de Trabajo', 'Hallazgos / Detalles', 'Insumos', 'Recordatorio Futuro'],
    [
      t.fecha,
      t.cliente_estancia,
      t.dueno || '',
      t.tipo_trabajo,
      t.hallazgos_detalles || '',
      t.insumos || '',
      t.recordatorio_seguimiento || ''
    ]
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

function bindSafe(id, eventName, handler) {
  const el = document.getElementById(id);
  if (el) el.addEventListener(eventName, handler);
}

function iniciarApp() {
  try {
    loadState();
    initNavigation();
    renderCamposDinamicos();
    renderAll();
    revisarAlertasYRecordatorios();
  } catch (err) {
    console.error('Error al renderizar vista inicial:', err);
    const cont = document.getElementById('listaCitasDia');
    if (cont) {
      cont.innerHTML = '<p class="item-meta">No hay citas para esta fecha.</p>';
    }
  }

  document.querySelectorAll('.phone-only').forEach((inp) => {
    inp.addEventListener('input', () => {
      inp.value = inp.value.replace(/\D+/g, '');
    });
  });

  bindSafe('citaServicio', 'change', syncCitaServicioManual);
  bindSafe('trabajoTipo', 'change', () => {
    syncTrabajoTipoManual();
    renderCamposDinamicos();
  });
  bindSafe('trabajoTipoManual', 'input', renderCamposDinamicos);

  bindSafe('btnPrevMonth', 'click', () => {
    state.calendarMonth -= 1;
    if (state.calendarMonth < 0) {
      state.calendarMonth = 11;
      state.calendarYear -= 1;
    }
    buildExpandedCalendar();
  });

  bindSafe('btnNextMonth', 'click', () => {
    state.calendarMonth += 1;
    if (state.calendarMonth > 11) {
      state.calendarMonth = 0;
      state.calendarYear += 1;
    }
    buildExpandedCalendar();
  });

  bindSafe('btnToggleCalendar', 'click', () => {
    const box = document.getElementById('calendarExpandBox');
    if (box) box.classList.toggle('open');
  });

  bindSafe('btnIrHoy', 'click', () => {
    const hoy = getTodayStr();
    state.selectedDate = hoy;
    const dt = new Date(`${hoy}T12:00:00`);
    state.calendarYear = dt.getFullYear();
    state.calendarMonth = dt.getMonth();
    renderInicio();
  });

  bindSafe('fabNuevaCita', 'click', abrirNuevaCita);
  bindSafe('cerrarModalCita', 'click', () => {
    const m = document.getElementById('modalCita');
    if (m) m.classList.remove('open');
  });

  bindSafe('btnInlineNuevoCliente', 'click', () => {
    const box = document.getElementById('inlineNuevoClienteBox');
    if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
  });

  bindSafe('btnGuardarInlineCliente', 'click', handleGuardarInlineCliente);
  bindSafe('formCita', 'submit', handleCitaSubmit);

  bindSafe('btnAbrirNuevoCliente', 'click', abrirNuevoClienteModal);
  bindSafe('cerrarModalCliente', 'click', () => {
    const m = document.getElementById('modalCliente');
    if (m) m.classList.remove('open');
  });
  bindSafe('formCliente', 'submit', handleClienteSubmit);

  bindSafe('cerrarModalTrabajo', 'click', () => {
    const m = document.getElementById('modalTrabajo');
    if (m) m.classList.remove('open');
  });
  bindSafe('formTrabajo', 'submit', handleTrabajoSubmit);

  bindSafe('buscarClienteInput', 'input', renderClientes);
  bindSafe('btnSyncNow', 'click', sincronizarConGoogle);

  bindSafe('syncStatusBtn', 'click', () => {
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

  document.addEventListener('click', () => {
    closeAllMenus();
  });

  setInterval(() => {
    revisarAlertasYRecordatorios();
    renderLastSyncBadge();
  }, 60000);

  if (state.isOnline) sincronizarConGoogle();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', iniciarApp);
} else {const CONFIG = {
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxJVUoelKT3tz2aEtKvcRXDWXxw6tXX6fen70Dpu0UQYyVeO8vjwQ8gtIVKY9XjW4nP/exec',
  STORAGE_KEY: 'dogsultorias_egw_v23_state',
  PREVIOUS_STORAGE_KEYS: [
    'dogsultorias_egw_v22_state',
    'dogsultorias_egw_v21_state',
    'dogsultorias_egw_v20_state',
    'dogsultorias_egw_v19_state',
    'dogsultorias_egw_v18_state',
    'dogsultorias_egw_v17_state',
    'dogsultorias_egw_v16_state',
    'dogsultorias_egw_v15_state'
  ]
};

const SERVICIOS_CONOCIDOS = [
  'GDR (selección de hembras)',
  'D0 IATF',
  'D8 IATF',
  'IATF',
  'Aspiración folicular',
  'FIV',
  'TETF receptoras (Transferencia de embriones a tiempo fijo)',
  'Super ovulación de donantes',
  'Selección de donantes',
  'Selección de receptoras',
  'Selección de hembras',
  'Selección toros jóvenes',
  'Andrología',
  'Colecta para congelamiento con VA',
  'Colecta para congelamiento con vaca',
  'Exámenes andrológicos a toros',
  'Selección de toros',
  'Inseminación',
  'Ecografías',
  'Palpación',
  'Consultoría general'
];

const CAMPOS_POR_SERVICIO = {
  'GDR (selección de hembras)': ['Cantidad de hembras evaluadas', 'Categoría / Condición corporal', 'Hembras aptas / Observaciones'],
  'D0 IATF': ['Cantidad de vientres iniciados', 'Dispositivo / Tratamiento aplicado', 'Observaciones del lote'],
  'D8 IATF': ['Cantidad de vientres revisados', 'Retiro / Aplicación realizada', 'Observaciones del lote'],
  'IATF': ['Cantidad de vientres inseminados', 'Toro / Partida de semen', 'Observaciones de celo / manejo'],
  'Aspiración folicular': ['Cantidad de donantes aspiradas', 'Oocitos recuperados / Calidad', 'Observaciones del procedimiento'],
  'FIV': ['Oocitos fertilizados / Embriones producidos', 'Donante / Toro', 'Observaciones de laboratorio / envío'],
  'TETF receptoras (Transferencia de embriones a tiempo fijo)': ['Cantidad de receptoras transferidas', 'Cuerpo lúteo / Sincronización', 'Embriones transferidos / Observaciones'],
  'Super ovulación de donantes': ['Cantidad de donantes en protocolo', 'Dosis / Esfuerzo ovárico', 'Observaciones del manejo'],
  'Selección de donantes': ['Cantidad evaluada / Seleccionadas', 'Antecedentes / Mérito genético', 'Observaciones'],
  'Selección de receptoras': ['Cantidad evaluada / Seleccionadas', 'Ciclicidad / Condición corporal', 'Observaciones'],
  'Selección de hembras': ['Cantidad evaluada / Seleccionadas', 'Categoría (vaquillas, vacas)', 'Criterio fenotípico / productivo'],
  'Selección toros jóvenes': ['Cantidad evaluada / Seleccionados', 'Raza / Peso / Desarrollo', 'Observaciones'],
  'Andrología': ['Cantidad de toros evaluados', 'Circunferencia escrotal / Motilidad / Morfología', 'Aptos vs. No aptos'],
  'Colecta para congelamiento con VA': ['Cantidad de toros colectados', 'Dosis congeladas / Evaluación seminal', 'Observaciones'],
  'Colecta para congelamiento con vaca': ['Cantidad de toros colectados', 'Dosis congeladas / Evaluación seminal', 'Observaciones'],
  'Exámenes andrológicos a toros': ['Cantidad de toros evaluados', 'Circunferencia escrotal / Calidad seminal', 'Aptos vs. No aptos'],
  'Selección de toros': ['Cantidad evaluada / Seleccionados', 'Raza / Línea genética', 'Aplomos y conformación'],
  'Inseminación': ['Protocolo / Tipo (IATF o celo natural)', 'Cantidad de vientres inseminados', 'Toro / Genética utilizada'],
  'Ecografías': ['Cantidad de hembras revisadas', 'Preñadas vs. Vacías (%)', 'Días de gestación promedio'],
  'Palpación': ['Cantidad de vientres palpados', 'Estado reproductivo / Ciclicidad', 'Condición corporal promedio'],
  'Consultoría general': ['Estado de pasturas y carga animal', 'Manejo sanitario y nutricional', 'Recomendación según objetivo del cliente']
};

function normalizeDateStr(val) {
  if (!val) return '';
  if (typeof val === 'string') {
    const clean = val.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(clean)) return clean.slice(0, 10);
    const parsed = new Date(clean);
    if (!Number.isNaN(parsed.getTime())) {
      const y = parsed.getFullYear();
      const m = String(parsed.getMonth() + 1).padStart(2, '0');
      const d = String(parsed.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    return clean;
  }
  const dt = new Date(val);
  if (!Number.isNaN(dt.getTime())) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return '';
}

function getSeguimientoDateStr(recordatorioSeguimiento) {
  if (!recordatorioSeguimiento) return '';
  return normalizeDateStr(String(recordatorioSeguimiento).slice(0, 10));
}

function calcularDiasHastaSeguimiento(recordatorioSeguimiento) {
  const segFecha = getSeguimientoDateStr(recordatorioSeguimiento);
  const hoyStr = getTodayStr();
  if (!segFecha || !hoyStr) return 0;

  const [hy, hm, hd] = hoyStr.split('-').map(Number);
  const [sy, sm, sd] = segFecha.split('-').map(Number);
  const hoyUtc = Date.UTC(hy, hm - 1, hd);
  const segUtc = Date.UTC(sy, sm - 1, sd);
  const diffDias = Math.round((segUtc - hoyUtc) / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDias);
}

function formatTextoSeguimientoDias(trabajo) {
  const tipo = (trabajo && trabajo.tipo_trabajo) || 'trabajo';
  const cliente = (trabajo && trabajo.cliente_estancia) || 'cliente';
  const dias = calcularDiasHastaSeguimiento(trabajo && trabajo.recordatorio_seguimiento);
  return `Seguimiento de ${tipo} con ${cliente} en ${dias} días`;
}

function normalizeTimeStr(val) {
  if (!val) return '';
  if (typeof val === 'string') {
    const clean = val.trim();
    const match = clean.match(/^(\d{1,2}):(\d{2})/);
    if (match) {
      return `${String(match[1]).padStart(2, '0')}:${match[2]}`;
    }
    const parsed = new Date(clean);
    if (!Number.isNaN(parsed.getTime())) {
      return `${String(parsed.getHours()).padStart(2, '0')}:${String(parsed.getMinutes()).padStart(2, '0')}`;
    }
    return clean;
  }
  const dt = new Date(val);
  if (!Number.isNaN(dt.getTime())) {
    return `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
  }
  return '';
}

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatTiempoTranscurrido(timestamp) {
  if (!timestamp || typeof timestamp !== 'number' || Number.isNaN(timestamp)) {
    return 'nunca';
  }
  const diffMs = Math.max(0, Date.now() - timestamp);
  const diffHoras = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHoras < 1) {
    const diffMin = Math.floor(diffMs / (1000 * 60));
    return diffMin <= 1 ? 'hace 1 min' : `hace ${diffMin} min`;
  }

  if (diffHoras < 24) {
    return diffHoras === 1 ? 'hace 1 hora' : `hace ${diffHoras} horas`;
  }

  const diffDias = Math.floor(diffHoras / 24);
  return diffDias === 1 ? 'hace 1 día' : `hace ${diffDias} días`;
}

function formatRegistroTitulo(numeroOrden) {
  if (numeroOrden === 1) return '1er registro';
  if (numeroOrden === 2) return '2do registro';
  if (numeroOrden === 3) return '3er registro';
  return `${numeroOrden}to registro`;
}

function limpiarTextoLinea(txt) {
  return String(txt || '')
    .replace(/\r?\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parsearRegistrosHistorial(textoPrevio) {
  const raw = String(textoPrevio || '').trim();
  if (!raw) return [];

  const marcadorRegex = /(?:^|\n)(?:(\d+)(?:er|do|ter|to)\s+(?:registro|cambio))\s*:\s*/gi;
  const matches = [];
  let m;
  while ((m = marcadorRegex.exec(raw)) !== null) {
    matches.push({
      index: m.index,
      fullMatch: m[0],
      num: Number(m[1]) || matches.length + 1
    });
  }

  if (matches.length > 0) {
    return matches
      .map((item, idx) => {
        const start = item.index + item.fullMatch.length;
        const end = idx + 1 < matches.length ? matches[idx + 1].index : raw.length;
        const cuerpo = raw.slice(start, end).trim();
        const campos = cuerpo
          .split(/\s*\|\s*|\s*·\s*|\r?\n/)
          .map((c) => c.replace(/^\s*-\s*/, '').trim())
          .filter(Boolean);
        return {
          numero: idx + 1,
          titulo: formatRegistroTitulo(idx + 1),
          campos
        };
      })
      .filter((r) => r.campos.length > 0);
  }

  const bloquesLegados = raw.split(/\s+—\s+/);
  return bloquesLegados
    .map((bloque, idx) => {
      const campos = bloque
        .split(/\s*\|\s*|\s*·\s*|\r?\n/)
        .map((c) => c.replace(/^\s*-\s*/, '').trim())
        .filter(Boolean);
      return {
        numero: idx + 1,
        titulo: formatRegistroTitulo(idx + 1),
        campos
      };
    })
    .filter((r) => r.campos.length > 0);
}

function serializarRegistrosHistorial(registros) {
  return registros
    .map((reg, idx) => {
      const titulo = formatRegistroTitulo(idx + 1);
      const lineasCampos = (reg.campos || []).map((c) => `  - ${limpiarTextoLinea(c)}`);
      return `${titulo}:\n${lineasCampos.join('\n')}`;
    })
    .join('\n\n');
}

function renderListadoRegistrosHtml(textoPrevio) {
  const registros = parsearRegistrosHistorial(textoPrevio);
  if (!registros.length) {
    return '<div class="item-meta">Sin registros cargados</div>';
  }

  return registros
    .map((reg) => {
      const itemsHtml = reg.campos
        .map((campo) => `<div class="item-meta" style="padding-left:10px;">• ${escapeHtml(campo)}</div>`)
        .join('');
      return `
        <div style="margin-top:6px; padding-left:6px; border-left:2px solid #cbd5e1;">
          <div class="item-meta" style="font-weight:700; color:#0f172a;">${escapeHtml(reg.titulo)}</div>
          ${itemsHtml}
        </div>
      `;
    })
    .join('');
}

let state = {
  isOnline: navigator.onLine,
  isSyncing: false,
  lastSyncTimestamp: null,
  selectedDate: getTodayStr(),
  calendarYear: new Date().getFullYear(),
  calendarMonth: new Date().getMonth(),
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

function filtrarCitasNoEliminadas(listaCitas) {
  const borradas = new Set(
    ((state.deleted && state.deleted.citas) || []).map((id) => String(id).trim()).filter(Boolean)
  );
  return (Array.isArray(listaCitas) ? listaCitas : []).filter(
    (c) => !borradas.has(String(c.id || '').trim())
  );
}

function filtrarTrabajosNoEliminados(listaTrabajos) {
  const borrados = new Set(
    ((state.deleted && state.deleted.trabajos) || []).map((id) => String(id).trim()).filter(Boolean)
  );
  return (Array.isArray(listaTrabajos) ? listaTrabajos : []).filter(
    (t) => !borrados.has(String(t.id || '').trim())
  );
}

function normalizeRemoteCita(c) {
  let alertas = [];
  if (Array.isArray(c.alertas_horas)) {
    alertas = c.alertas_horas.map((n) => Number(n)).filter((n) => !Number.isNaN(n));
  } else if (typeof c.alertas_horas === 'string' && c.alertas_horas.trim() !== '') {
    alertas = c.alertas_horas
      .split(',')
      .map((n) => Number(n.trim()))
      .filter((n) => !Number.isNaN(n));
  }

  return Object.assign({}, c, {
    id: String(c.id || ''),
    fecha: normalizeDateStr(c.fecha),
    hora_inicio: normalizeTimeStr(c.hora_inicio),
    hora_fin: normalizeTimeStr(c.hora_fin),
    alertas_horas: alertas,
    estado_sincronizacion: 'sincronizado'
  });
}

function normalizeRemoteTrabajo(t) {
  const registros = parsearRegistrosHistorial(t.hallazgos_detalles);
  const hallazgosNormalizados = registros.length > 0
    ? serializarRegistrosHistorial(registros)
    : String(t.hallazgos_detalles || '');

  return Object.assign({}, t, {
    id: String(t.id || ''),
    cita_id: String(t.cita_id || ''),
    cliente_id: String(t.cliente_id || ''),
    fecha: normalizeDateStr(t.fecha),
    hallazgos_detalles: hallazgosNormalizados,
    estado_sincronizacion: 'sincronizado'
  });
}

function loadState() {
  try {
    let raw = localStorage.getItem(CONFIG.STORAGE_KEY);
    let migradoDesdeAnterior = false;

    if (!raw && Array.isArray(CONFIG.PREVIOUS_STORAGE_KEYS)) {
      for (const prevKey of CONFIG.PREVIOUS_STORAGE_KEYS) {
        const candidate = localStorage.getItem(prevKey);
        if (candidate) {
          raw = candidate;
          migradoDesdeAnterior = true;
          break;
        }
      }
    }

    if (raw) {
      const parsed = JSON.parse(raw);
      state.lastSyncTimestamp = typeof parsed.lastSyncTimestamp === 'number' ? parsed.lastSyncTimestamp : null;
      state.deleted = parsed.deleted || { citas: [], clientes: [], trabajos: [] };
      state.citas = filtrarCitasNoEliminadas(
        (Array.isArray(parsed.citas) ? parsed.citas : []).map(normalizeRemoteCita)
      );
      state.clientes = (Array.isArray(parsed.clientes) ? parsed.clientes : []).map((cl) =>
        Object.assign({}, cl, { id: String(cl.id || '') })
      );
      state.trabajos = filtrarTrabajosNoEliminados(
        (Array.isArray(parsed.trabajos) ? parsed.trabajos : []).map(normalizeRemoteTrabajo)
      );
      state.sentAlerts = parsed.sentAlerts || {};

      if (migradoDesdeAnterior) {
        saveState(false);
      }
    }
  } catch (err) {
    console.error('Error cargando estado local:', err);
  }
}

function saveState(shouldRender = true) {
  localStorage.setItem(
    CONFIG.STORAGE_KEY,
    JSON.stringify({
      lastSyncTimestamp: state.lastSyncTimestamp,
      citas: state.citas,
      clientes: state.clientes,
      trabajos: state.trabajos,
      deleted: state.deleted,
      sentAlerts: state.sentAlerts
    })
  );
  if (shouldRender) renderAll();
}

function renderLastSyncBadge() {
  const el = document.getElementById('lastSyncText');
  if (!el) return;
  el.textContent = `Últ. sincronización: ${formatTiempoTranscurrido(state.lastSyncTimestamp)}`;
}

function setSyncSpinner(active) {
  state.isSyncing = active;
  const sp = document.getElementById('syncSpinner');
  const btn = document.getElementById('btnSyncNow');
  if (sp) sp.classList.toggle('active', active);
  if (btn) btn.disabled = active;
}

function getPendientesCount() {
  return (
    state.citas.filter((i) => i.estado_sincronizacion !== 'sincronizado').length +
    state.clientes.filter((i) => i.estado_sincronizacion !== 'sincronizado').length +
    state.trabajos.filter((i) => i.estado_sincronizacion !== 'sincronizado').length +
    ((state.deleted && state.deleted.citas && state.deleted.citas.length) || 0) +
    ((state.deleted && state.deleted.clientes && state.deleted.clientes.length) || 0) +
    ((state.deleted && state.deleted.trabajos && state.deleted.trabajos.length) || 0)
  );
}

function updateConnectionBadge() {
  const btn = document.getElementById('syncStatusBtn');
  const text = document.getElementById('syncStatusText');
  const pend = getPendientesCount();
  renderLastSyncBadge();
  if (!btn || !text) return;

  if (state.isOnline) {
    btn.classList.remove('offline');
    text.textContent = pend > 0 ? `En línea (${pend} pend.)` : 'En línea';
  } else {
    btn.classList.add('offline');
    text.textContent = pend > 0 ? `Sin conexión (${pend} pend.)` : 'Sin conexión';
  }
}

async function sincronizarConGoogle() {
  if (!state.isOnline) return;
  if (!CONFIG.APPS_SCRIPT_URL || CONFIG.APPS_SCRIPT_URL.startsWith('TU_URL_')) return;
  if (state.isSyncing) return;

  setSyncSpinner(true);

  const pendientesCitas = state.citas.filter((i) => i.estado_sincronizacion !== 'sincronizado');
  const pendientesClientes = state.clientes.filter((i) => i.estado_sincronizacion !== 'sincronizado');
  const pendientesTrabajos = state.trabajos.filter((i) => i.estado_sincronizacion !== 'sincronizado');

  const tieneEnvios =
    pendientesCitas.length > 0 ||
    pendientesClientes.length > 0 ||
    pendientesTrabajos.length > 0 ||
    ((state.deleted && state.deleted.citas && state.deleted.citas.length) || 0) > 0 ||
    ((state.deleted && state.deleted.clientes && state.deleted.clientes.length) || 0) > 0 ||
    ((state.deleted && state.deleted.trabajos && state.deleted.trabajos.length) || 0) > 0;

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

      await new Promise((r) => setTimeout(r, 900));

      state.citas.forEach((i) => { i.estado_sincronizacion = 'sincronizado'; });
      state.clientes.forEach((i) => { i.estado_sincronizacion = 'sincronizado'; });
      state.trabajos.forEach((i) => { i.estado_sincronizacion = 'sincronizado'; });
      state.deleted = { citas: [], clientes: [], trabajos: [] };
      state.lastSyncTimestamp = Date.now();
      saveState(true);
    } else {
      const res = await fetch(CONFIG.APPS_SCRIPT_URL);
      if (res.ok) {
        const remote = await res.json();
        if (remote && remote.ok) {
          if (Array.isArray(remote.clientes) && (remote.clientes.length > 0 || state.clientes.length === 0)) {
            state.clientes = remote.clientes.map((cl) => Object.assign({}, cl, { id: String(cl.id || '') }));
          }
          if (Array.isArray(remote.citas) && (remote.citas.length > 0 || state.citas.length === 0)) {
            state.citas = filtrarCitasNoEliminadas(remote.citas.map(normalizeRemoteCita));
          }
          if (Array.isArray(remote.trabajos) && (remote.trabajos.length > 0 || state.trabajos.length === 0)) {
            state.trabajos = filtrarTrabajosNoEliminados(remote.trabajos.map(normalizeRemoteTrabajo));
          }
          state.lastSyncTimestamp = Date.now();
          saveState(true);
        }
      }
    }
  } catch (err) {
    console.warn('Error de sincronización:', err);
    saveState(true);
  } finally {
    setSyncSpinner(false);
  }
}

function syncCitaServicioManual() {
  const sel = document.getElementById('citaServicio');
  const box = document.getElementById('citaServicioManualBox');
  if (!sel || !box) return;
  box.style.display = sel.value === '__MANUAL__' ? 'block' : 'none';
}

function getCitaServicioValor() {
  const sel = document.getElementById('citaServicio');
  if (!sel) return '';
  if (sel.value === '__MANUAL__') {
    const manual = document.getElementById('citaServicioManual');
    return manual ? manual.value.trim() : '';
  }
  return sel.value;
}

function setCitaServicioValor(valor) {
  const sel = document.getElementById('citaServicio');
  const manualInp = document.getElementById('citaServicioManual');
  if (!sel || !manualInp) return;

  if (SERVICIOS_CONOCIDOS.includes(valor)) {
    sel.value = valor;
    manualInp.value = '';
  } else if (valor) {
    sel.value = '__MANUAL__';
    manualInp.value = valor;
  } else {
    sel.value = 'GDR (selección de hembras)';
    manualInp.value = '';
  }
  syncCitaServicioManual();
}

function syncTrabajoTipoManual() {
  const sel = document.getElementById('trabajoTipo');
  const box = document.getElementById('trabajoTipoManualBox');
  if (!sel || !box) return;
  box.style.display = sel.value === '__MANUAL__' ? 'block' : 'none';
}

function getTrabajoTipoValor() {
  const sel = document.getElementById('trabajoTipo');
  if (!sel) return '';
  if (sel.value === '__MANUAL__') {
    const manual = document.getElementById('trabajoTipoManual');
    return manual ? manual.value.trim() : '';
  }
  return sel.value;
}

function setTrabajoTipoValor(valor) {
  const sel = document.getElementById('trabajoTipo');
  const manualInp = document.getElementById('trabajoTipoManual');
  if (!sel || !manualInp) return;

  if (SERVICIOS_CONOCIDOS.includes(valor)) {
    sel.value = valor;
    manualInp.value = '';
  } else if (valor) {
    sel.value = '__MANUAL__';
    manualInp.value = valor;
  } else {
    sel.value = 'GDR (selección de hembras)';
    manualInp.value = '';
  }
  syncTrabajoTipoManual();
  renderCamposDinamicos();
}

async function solicitarPermisoNotificacion() {
  if ('Notification' in window && Notification.permission === 'default') {
    try {
      await Notification.requestPermission();
    } catch (_) {}
  }
}

function dispararNotificacion(key, cuerpo) {
  if (state.sentAlerts[key]) return;
  state.sentAlerts[key] = true;
  localStorage.setItem(
    CONFIG.STORAGE_KEY,
    JSON.stringify({
      lastSyncTimestamp: state.lastSyncTimestamp,
      citas: state.citas,
      clientes: state.clientes,
      trabajos: state.trabajos,
      deleted: state.deleted,
      sentAlerts: state.sentAlerts
    })
  );

  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification('Dogsultorias EGW', { body: cuerpo });
    } catch (_) {}
  }
}

function revisarAlertasYRecordatorios() {
  const ahora = new Date();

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
          `Cita en ${h}h — ${cita.cliente_estancia} (${cita.tipo_trabajo} a las ${cita.hora_inicio})`
        );
      }
    });

    if (cita.alerta_personalizada) {
      const customDt = new Date(cita.alerta_personalizada);
      if (!Number.isNaN(customDt.getTime()) && ahora >= customDt) {
        dispararNotificacion(
          `custom_${cita.id}_${cita.alerta_personalizada}`,
          `Recordatorio de cita — ${cita.cliente_estancia} (${cita.fecha} ${cita.hora_inicio})`
        );
      }
    }

    const tieneTrabajo = state.trabajos.some((t) => String(t.cita_id) === String(cita.id));
    const horasTranscurridas = (ahora.getTime() - inicioDt.getTime()) / (1000 * 60 * 60);
    if (!tieneTrabajo && horasTranscurridas >= 6) {
      dispararNotificacion(
        `post6h_${cita.id}`,
        `Actualizar trabajo — ${cita.cliente_estancia}: cargá el trabajo realizado de la cita de ${cita.tipo_trabajo}.`
      );
    }
  });

  state.trabajos.forEach((t) => {
    if (t.recordatorio_seguimiento) {
      const segDt = new Date(t.recordatorio_seguimiento);
      if (!Number.isNaN(segDt.getTime()) && ahora >= segDt) {
        dispararNotificacion(
          `seg_${t.id}_${t.recordatorio_seguimiento}`,
          formatTextoSeguimientoDias(t)
        );
      }
    }
  });
}

function citaYaInicio(cita) {
  if (!cita.fecha || !cita.hora_inicio) return false;
  const inicioDt = new Date(`${cita.fecha}T${cita.hora_inicio}:00`);
  return !Number.isNaN(inicioDt.getTime()) && new Date() >= inicioDt;
}

function getDayDotFlags(isoDate) {
  const citasDelDia = state.citas.filter((c) => c.fecha === isoDate);
  const trabajosDelDia = state.trabajos.filter((t) => t.fecha === isoDate);
  const seguimientosDelDia = state.trabajos.filter(
    (t) => t.recordatorio_seguimiento && getSeguimientoDateStr(t.recordatorio_seguimiento) === isoDate
  );

  const faltaCargarTrabajo = citasDelDia.some(
    (c) => citaYaInicio(c) && !state.trabajos.some((t) => String(t.cita_id) === String(c.id))
  );

  const tieneCitaOTrabajoRegistrado = citasDelDia.length > 0 || trabajosDelDia.length > 0;

  return {
    rojo: tieneCitaOTrabajoRegistrado,
    amarillo: faltaCargarTrabajo,
    seguimiento: seguimientosDelDia.length > 0
  };
}

function buildDayCarousel() {
  const cont = document.getElementById('dayCarousel');
  if (!cont) return;

  const base = new Date(`${getTodayStr()}T12:00:00`);
  const dias = [];
  for (let offset = -3; offset <= 30; offset++) {
    const d = new Date(base);
    d.setDate(base.getDate() + offset);
    const iso = d.toISOString().slice(0, 10);
    const dow = d.toLocaleDateString('es-PY', { weekday: 'short' }).replace('.', '');
    const dom = d.getDate();
    const flags = getDayDotFlags(iso);
    dias.push({ iso, dow, dom, ...flags });
  }

  cont.innerHTML = dias
    .map(
      (item) => `<button class="day-chip ${item.iso === state.selectedDate ? 'active' : ''}" type="button" data-date="${item.iso}">
        <span class="dow">${item.dow}</span>
        <span class="dom">${item.dom}</span>
        <span class="dots-row">
          ${item.rojo ? '<i class="dot-rojo"></i>' : ''}
          ${item.amarillo ? '<i class="dot-amarillo"></i>' : ''}
          ${item.seguimiento ? '<i class="dot-seguimiento"></i>' : ''}
        </span>
      </button>`
    )
    .join('');

  cont.querySelectorAll('.day-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedDate = btn.getAttribute('data-date');
      const dt = new Date(`${state.selectedDate}T12:00:00`);
      state.calendarYear = dt.getFullYear();
      state.calendarMonth = dt.getMonth();
      renderInicio();
    });
  });
}

function buildExpandedCalendar() {
  const grid = document.getElementById('calGrid');
  const label = document.getElementById('calMonthLabel');
  if (!grid || !label) return;

  const firstOfMonth = new Date(state.calendarYear, state.calendarMonth, 1);
  label.textContent = firstOfMonth.toLocaleDateString('es-PY', { month: 'long', year: 'numeric' });

  const dows = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const startDate = new Date(state.calendarYear, state.calendarMonth, 1 - startOffset);

  let html = dows.map((d) => `<div class="cal-dow">${d}</div>`).join('');

  for (let i = 0; i < 42; i++) {
    const curr = new Date(startDate);
    curr.setDate(startDate.getDate() + i);
    const y = curr.getFullYear();
    const m = String(curr.getMonth() + 1).padStart(2, '0');
    const d = String(curr.getDate()).padStart(2, '0');
    const iso = `${y}-${m}-${d}`;
    const inMonth = curr.getMonth() === state.calendarMonth;
    const isSelected = iso === state.selectedDate;
    const flags = getDayDotFlags(iso);

    html += `<button class="cal-day-btn ${!inMonth ? 'muted' : ''} ${isSelected ? 'selected' : ''}" type="button" data-date="${iso}">
      <span>${curr.getDate()}</span>
      <span class="dots-row">
        ${flags.rojo ? '<i class="dot-rojo"></i>' : ''}
        ${flags.amarillo ? '<i class="dot-amarillo"></i>' : ''}
        ${flags.seguimiento ? '<i class="dot-seguimiento"></i>' : ''}
      </span>
    </button>`;
  }

  grid.innerHTML = html;
  grid.querySelectorAll('.cal-day-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedDate = btn.getAttribute('data-date');
      const dt = new Date(`${state.selectedDate}T12:00:00`);
      state.calendarYear = dt.getFullYear();
      state.calendarMonth = dt.getMonth();
      renderInicio();
    });
  });
}

function eliminarNotificacionSeguimiento(trabajoId) {
  const targetId = String(trabajoId || '').trim();
  if (!targetId) return;
  const idx = (state.trabajos || []).findIndex((t) => String(t.id || '').trim() === targetId);
  if (idx === -1) return;

  const oldVal = state.trabajos[idx].recordatorio_seguimiento || '';
  state.trabajos[idx] = Object.assign({}, state.trabajos[idx], {
    recordatorio_seguimiento: '',
    estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
  });

  if (oldVal) {
    delete state.sentAlerts[`seg_${targetId}_${oldVal}`];
  }

  saveState(true);
  if (state.isOnline && typeof sincronizarConGoogle === 'function') {
    sincronizarConGoogle();
  }
}

function editarNotificacionSeguimiento(trabajoId) {
  abrirEditarTrabajo(trabajoId);
  setTimeout(() => {
    const recInp = document.getElementById('trabajoRecordatorioFutura');
    if (recInp) recInp.focus();
  }, 50);
}

function eliminarNotificacionCita(citaId) {
  const targetId = String(citaId || '').trim();
  if (!targetId) return;
  const idx = (state.citas || []).findIndex((c) => String(c.id || '').trim() === targetId);
  if (idx === -1) return;

  const cita = state.citas[idx];
  const oldCustom = cita.alerta_personalizada || '';
  const oldHoras = Array.isArray(cita.alertas_horas) ? cita.alertas_horas : [];

  state.citas[idx] = Object.assign({}, cita, {
    alerta_personalizada: '',
    alertas_horas: [],
    estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
  });

  if (oldCustom) {
    delete state.sentAlerts[`custom_${targetId}_${oldCustom}`];
  }
  oldHoras.forEach((h) => {
    delete state.sentAlerts[`pre_${targetId}_${h}`];
  });

  saveState(true);
  if (state.isOnline && typeof sincronizarConGoogle === 'function') {
    sincronizarConGoogle();
  }
}

function ensureSeguimientosDiaBox() {
  const listaCitas = document.getElementById('listaCitasDia');
  if (!listaCitas || !listaCitas.parentNode) return null;

  let box = document.getElementById('seguimientosDiaBox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'seguimientosDiaBox';
    box.style.marginTop = '12px';
    listaCitas.parentNode.insertBefore(box, listaCitas.nextSibling);
  }
  return box;
}

function renderSeguimientosDia() {
  const box = ensureSeguimientosDiaBox();
  if (!box) return;

  const seguimientosDia = (state.trabajos || []).filter(
    (t) => t.recordatorio_seguimiento && getSeguimientoDateStr(t.recordatorio_seguimiento) === state.selectedDate
  );

  if (!seguimientosDia.length) {
    box.innerHTML = '';
    box.style.display = 'none';
    return;
  }

  box.style.display = 'block';
  box.innerHTML = '<h4 class="section-title" style="font-size:0.92rem; margin-bottom:8px;">Seguimientos programados</h4>';

  seguimientosDia.forEach((t) => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.style.borderLeft = '4px solid #2563eb';

    const row = document.createElement('div');
    row.className = 'item-top-row';
    row.style.alignItems = 'center';
    row.style.gap = '8px';

    const info = document.createElement('div');
    info.innerHTML = `<div class="item-title">${escapeHtml(formatTextoSeguimientoDias(t))}</div>`;

    const actionsBox = document.createElement('div');
    actionsBox.style.display = 'flex';
    actionsBox.style.gap = '6px';
    actionsBox.style.flexWrap = 'wrap';

    const btnEditNotif = document.createElement('button');
    btnEditNotif.type = 'button';
    btnEditNotif.className = 'btn btn-outline btn-sm';
    btnEditNotif.textContent = 'Editar';
    btnEditNotif.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      editarNotificacionSeguimiento(t.id);
    });

    const btnDelNotif = document.createElement('button');
    btnDelNotif.type = 'button';
    btnDelNotif.className = 'btn btn-outline btn-sm';
    btnDelNotif.style.color = '#dc2626';
    btnDelNotif.style.borderColor = '#fca5a5';
    btnDelNotif.textContent = 'Eliminar';
    btnDelNotif.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      eliminarNotificacionSeguimiento(t.id);
    });

    actionsBox.appendChild(btnEditNotif);
    actionsBox.appendChild(btnDelNotif);

    row.appendChild(info);
    row.appendChild(actionsBox);
    item.appendChild(row);
    box.appendChild(item);
  });
}

function renderInicio() {
  buildDayCarousel();
  buildExpandedCalendar();

  const hoy = getTodayStr();
  const label = document.getElementById('selectedDateLabel');
  const titulo = document.getElementById('tituloDiaCitas');
  const esHoy = state.selectedDate === hoy;

  if (label) label.textContent = esHoy ? `Hoy · ${state.selectedDate}` : `Fecha · ${state.selectedDate}`;
  if (titulo) titulo.textContent = esHoy ? 'Citas de hoy' : `Citas del ${state.selectedDate}`;

  renderCitasDia();
  renderSeguimientosDia();
}

function closeAllMenus() {
  document.querySelectorAll('.dots-menu').forEach((m) => m.classList.remove('open'));
}

function eliminarCita(citaId) {
  const targetId = String(citaId || '').trim();
  if (!targetId) return;

  state.deleted = state.deleted || { citas: [], clientes: [], trabajos: [] };
  state.deleted.citas = Array.from(
    new Set([...(state.deleted.citas || []).map((id) => String(id).trim()), targetId])
  );

  state.citas = (state.citas || []).filter((c) => String(c.id || '').trim() !== targetId);

  state.trabajos = (state.trabajos || []).map((t) =>
    String(t.cita_id || '').trim() === targetId
      ? Object.assign({}, t, {
          cita_id: '',
          estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
        })
      : t
  );

  saveState(true);
  if (state.isOnline && typeof sincronizarConGoogle === 'function') {
    sincronizarConGoogle();
  }
}

function renderCitasDia() {
  const cont = document.getElementById('listaCitasDia');
  if (!cont) return;

  const citasDia = (state.citas || [])
    .filter((c) => c.fecha === state.selectedDate)
    .sort((a, b) => (a.hora_inicio || '').localeCompare(b.hora_inicio || ''));

  if (!citasDia.length) {
    cont.innerHTML = '<p class="item-meta">No hay citas para esta fecha.</p>';
    return;
  }

  cont.innerHTML = '';

  citasDia.forEach((c) => {
    const yaInicio = citaYaInicio(c);
    const trabajoVinculado = (state.trabajos || []).find(
      (t) => String(t.cita_id || '').trim() !== '' && String(t.cita_id).trim() === String(c.id).trim()
    );
    const servicioMostrado = (trabajoVinculado && trabajoVinculado.tipo_trabajo) || c.tipo_trabajo;
    const trabajoCargado = Boolean(trabajoVinculado);
    const alertasTxt = Array.isArray(c.alertas_horas) && c.alertas_horas.length
      ? `Alertas: ${c.alertas_horas.join('h, ')}h`
      : '';
    const tieneAlertaCita = Boolean(c.alerta_personalizada) || (Array.isArray(c.alertas_horas) && c.alertas_horas.length > 0);

    const registrosHtml = trabajoVinculado
      ? renderListadoRegistrosHtml(trabajoVinculado.hallazgos_detalles)
      : '';

    const seguimientoHtml = trabajoVinculado && trabajoVinculado.recordatorio_seguimiento
      ? `<div class="item-meta" style="margin-top:4px; color:#1d4ed8; font-weight:600;">${escapeHtml(formatTextoSeguimientoDias(trabajoVinculado))}</div>`
      : '';

    const card = document.createElement('div');
    card.className = 'list-item';
    card.style.overflow = 'visible';

    const topRow = document.createElement('div');
    topRow.className = 'item-top-row';

    const infoDiv = document.createElement('div');
    infoDiv.innerHTML = `
      <div class="item-title">${escapeHtml(c.cliente_estancia)} — ${escapeHtml(servicioMostrado)}</div>
      <div class="item-meta">${escapeHtml(c.hora_inicio)} a ${escapeHtml(c.hora_fin)} ${c.dueno ? `· Dueño/a: ${escapeHtml(c.dueno)}` : ''} ${c.notas ? `· ${escapeHtml(c.notas)}` : ''}</div>
      ${alertasTxt ? `<div class="item-meta">${escapeHtml(alertasTxt)}</div>` : ''}
      ${c.alerta_personalizada ? `<div class="item-meta">Alerta personalizada: ${escapeHtml(String(c.alerta_personalizada).replace('T', ' '))}</div>` : ''}
      ${trabajoVinculado ? registrosHtml : ''}
      ${seguimientoHtml}
    `;

    const menuWrap = document.createElement('div');
    menuWrap.className = 'menu-wrap';
    menuWrap.style.position = 'relative';
    menuWrap.style.zIndex = '20';

    const dotsBtn = document.createElement('button');
    dotsBtn.className = 'dots-btn';
    dotsBtn.type = 'button';
    dotsBtn.setAttribute('aria-label', 'Opciones');
    dotsBtn.textContent = '⋮';

    const menuDiv = document.createElement('div');
    menuDiv.className = 'dots-menu';
    menuDiv.style.zIndex = '100';

    const btnEditar = document.createElement('button');
    btnEditar.type = 'button';
    btnEditar.textContent = 'Editar cita';
    btnEditar.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      menuDiv.classList.remove('open');
      abrirEditarCita(c.id);
    });
    menuDiv.appendChild(btnEditar);

    if (trabajoVinculado) {
      const btnEditarTrab = document.createElement('button');
      btnEditarTrab.type = 'button';
      btnEditarTrab.textContent = 'Editar trabajo';
      btnEditarTrab.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        menuDiv.classList.remove('open');
        abrirEditarTrabajo(trabajoVinculado.id);
      });
      menuDiv.appendChild(btnEditarTrab);
    } else {
      const btnRegTrab = document.createElement('button');
      btnRegTrab.type = 'button';
      btnRegTrab.textContent = 'Registrar trabajo';
      btnRegTrab.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        menuDiv.classList.remove('open');
        abrirRegistrarTrabajoDesdeCita(c.id);
      });
      menuDiv.appendChild(btnRegTrab);
    }

    if (tieneAlertaCita) {
      const btnDelAlerta = document.createElement('button');
      btnDelAlerta.type = 'button';
      btnDelAlerta.textContent = 'Eliminar notificación';
      btnDelAlerta.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        menuDiv.classList.remove('open');
        eliminarNotificacionCita(c.id);
      });
      menuDiv.appendChild(btnDelAlerta);
    }

    const btnEliminar = document.createElement('button');
    btnEliminar.type = 'button';
    btnEliminar.className = 'danger';
    btnEliminar.textContent = 'Eliminar cita';
    btnEliminar.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      menuDiv.classList.remove('open');
      if (!confirm('¿Estás seguro de que querés eliminar esta cita?')) return;
      eliminarCita(c.id);
    });
    menuDiv.appendChild(btnEliminar);

    dotsBtn.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const wasOpen = menuDiv.classList.contains('open');
      closeAllMenus();
      if (!wasOpen) menuDiv.classList.add('open');
    });

    menuWrap.appendChild(dotsBtn);
    menuWrap.appendChild(menuDiv);

    topRow.appendChild(infoDiv);
    topRow.appendChild(menuWrap);
    card.appendChild(topRow);

    const badgesDiv = document.createElement('div');
    badgesDiv.className = 'item-badges';
    badgesDiv.style.alignItems = 'center';

    if (trabajoCargado) {
      const statusBadge = document.createElement('span');
      statusBadge.className = 'pill pill-sync';
      statusBadge.textContent = 'Trabajo registrado';
      badgesDiv.appendChild(statusBadge);
    } else if (yaInicio) {
      const regBtn = document.createElement('button');
      regBtn.className = 'pill pill-work';
      regBtn.style.border = 'none';
      regBtn.style.cursor = 'pointer';
      regBtn.type = 'button';
      regBtn.textContent = 'Registro de trabajo (cargar)';
      regBtn.addEventListener('click', () => abrirRegistrarTrabajoDesdeCita(c.id));
      badgesDiv.appendChild(regBtn);
    } else {
      const b1 = document.createElement('span');
      b1.className = 'pill pill-service';
      b1.textContent = 'Cita programada';
      badgesDiv.appendChild(b1);
    }

    card.appendChild(badgesDiv);
    cont.appendChild(card);
  });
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
          `<option value="${cl.id}" ${String(cl.id) === String(selectedId) ? 'selected' : ''}>${escapeHtml(cl.nombre_productor_estancia)}${
            cl.dueno ? ` (${escapeHtml(cl.dueno)})` : ''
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
  setCitaServicioValor('GDR (selección de hembras)');
  const alertaPers = document.getElementById('citaAlertaPersonalizada');
  if (alertaPers) alertaPers.value = '';
  document.getElementById('citaNotas').value = '';
  document.getElementById('citaError').style.display = 'none';
  document.getElementById('inlineNuevoClienteBox').style.display = 'none';
  document.querySelectorAll('.alerta-chk').forEach((chk) => { chk.checked = false; });
  poblarSelectClientes('citaClienteSelect', state.selectedClientId || '');
  document.getElementById('modalCita').classList.add('open');
}

function abrirEditarCita(citaId) {
  const c = state.citas.find((item) => String(item.id) === String(citaId));
  if (!c) return;
  document.getElementById('modalCitaTitulo').textContent = 'Editar cita';
  document.getElementById('citaEditId').value = c.id;
  document.getElementById('citaFecha').value = c.fecha;
  document.getElementById('citaInicio').value = c.hora_inicio;
  document.getElementById('citaFin').value = c.hora_fin;
  setCitaServicioValor(c.tipo_trabajo);
  const alertaPers = document.getElementById('citaAlertaPersonalizada');
  if (alertaPers) alertaPers.value = c.alerta_personalizada || '';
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

function handleCitaSubmit(e) {
  e.preventDefault();
  const errBox = document.getElementById('citaError');
  errBox.style.display = 'none';

  const editId = document.getElementById('citaEditId').value;
  const fecha = document.getElementById('citaFecha').value;
  const horaInicio = document.getElementById('citaInicio').value;
  const horaFin = document.getElementById('citaFin').value;
  const clienteId = document.getElementById('citaClienteSelect').value;
  const tipoTrabajo = getCitaServicioValor();
  const alertaPersEl = document.getElementById('citaAlertaPersonalizada');
  const alertaPersonalizada = alertaPersEl ? alertaPersEl.value : '';
  const notas = document.getElementById('citaNotas').value.trim();

  if (!fecha || !horaInicio || !horaFin || !clienteId || !tipoTrabajo) {
    errBox.textContent = 'Completá fecha, horario, cliente y servicio (o escribí el servicio manual).';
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
      String(c.id) !== String(editId) &&
      c.fecha === fecha &&
      overlaps(horaInicio, horaFin, c.hora_inicio, c.hora_fin)
  );

  if (conflicto) {
    errBox.textContent = `Horario ocupado por "${conflicto.cliente_estancia}" (${conflicto.hora_inicio}–${conflicto.hora_fin}).`;
    errBox.style.display = 'block';
    return;
  }

  const clienteObj = state.clientes.find((cl) => String(cl.id) === String(clienteId));
  const alertasHoras = Array.from(document.querySelectorAll('.alerta-chk:checked')).map((chk) =>
    Number(chk.value)
  );

  if (editId) {
    const idx = state.citas.findIndex((c) => String(c.id) === String(editId));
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
        alerta_personalizada: alertaPersonalizada,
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
      alerta_personalizada: alertaPersonalizada,
      estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
    });
  }

  state.selectedDate = fecha;
  const dt = new Date(`${fecha}T12:00:00`);
  state.calendarYear = dt.getFullYear();
  state.calendarMonth = dt.getMonth();
  document.getElementById('modalCita').classList.remove('open');
  saveState(true);
  if (state.isOnline) sincronizarConGoogle();
}

function crearClienteObjeto({ estancia, dueno, telefono, ubicacion, objetivo, obs }) {
  const soloNumeros = String(telefono || '').replace(/\D+/g, '');
  return {
    id: `cli_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    nombre_productor_estancia: estancia.trim(),
    dueno: (dueno || '').trim(),
    telefono_contacto: soloNumeros,
    ubicacion_campo: (ubicacion || '').trim(),
    objetivo_productivo: (objetivo || '').trim(),
    observaciones: (obs || '').trim(),
    estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
  };
}

function abrirNuevoClienteModal() {
  document.getElementById('modalClienteTitulo').textContent = 'Nuevo cliente';
  document.getElementById('clienteEditId').value = '';
  document.getElementById('formCliente').reset();
  document.getElementById('modalCliente').classList.add('open');
}

function abrirEditarCliente(clienteId) {
  const cl = state.clientes.find((i) => String(i.id) === String(clienteId));
  if (!cl) return;

  document.getElementById('modalClienteTitulo').textContent = 'Editar cliente';
  document.getElementById('clienteEditId').value = cl.id;
  document.getElementById('clienteEstancia').value = cl.nombre_productor_estancia || '';
  document.getElementById('clienteDueno').value = cl.dueno || '';
  document.getElementById('clienteTelefono').value = cl.telefono_contacto || '';
  document.getElementById('clienteUbicacion').value = cl.ubicacion_campo || '';
  document.getElementById('clienteObjetivo').value = cl.objetivo_productivo || '';
  document.getElementById('clienteObs').value = cl.observaciones || '';
  document.getElementById('modalCliente').classList.add('open');
}

function handleClienteSubmit(e) {
  e.preventDefault();
  const editId = document.getElementById('clienteEditId').value;
  const estancia = document.getElementById('clienteEstancia').value.trim();
  const dueno = document.getElementById('clienteDueno').value.trim();
  const soloNumeros = String(document.getElementById('clienteTelefono').value || '').replace(/\D+/g, '');
  const ubicacion = document.getElementById('clienteUbicacion').value.trim();
  const objetivo = document.getElementById('clienteObjetivo').value.trim();
  const obs = document.getElementById('clienteObs').value.trim();
  if (!estancia) return;

  if (editId) {
    const idx = state.clientes.findIndex((i) => String(i.id) === String(editId));
    if (idx !== -1) {
      state.clientes[idx] = Object.assign({}, state.clientes[idx], {
        nombre_productor_estancia: estancia,
        dueno,
        telefono_contacto: soloNumeros,
        ubicacion_campo: ubicacion,
        objetivo_productivo: objetivo,
        observaciones: obs,
        estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
      });
      state.selectedClientId = editId;
    }
  } else {
    const nuevo = crearClienteObjeto({ estancia, dueno, telefono: soloNumeros, ubicacion, objetivo, obs });
    state.clientes.push(nuevo);
    state.selectedClientId = nuevo.id;
  }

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

function perteneceACliente(registro, cliente) {
  if (!registro || !cliente) return false;
  const cid = String(cliente.id || '').trim();
  const nombreCl = (cliente.nombre_productor_estancia || '').trim();
  const regCid = String(registro.cliente_id || '').trim();
  const regEstancia = (registro.cliente_estancia || '').trim();
  return (cid && regCid === cid) || (nombreCl && regEstancia === nombreCl);
}

function eliminarCliente(clienteId) {
  const targetId = String(clienteId || '').trim();
  const cl = state.clientes.find((i) => String(i.id || '').trim() === targetId);
  if (!cl) return;

  const seguro = confirm(
    `¿Estás seguro de que querés eliminar al cliente "${cl.nombre_productor_estancia}"? También se eliminarán todas sus citas y trabajos registrados.`
  );
  if (!seguro) return;

  const citasEliminadas = state.citas.filter((c) => perteneceACliente(c, cl));
  const trabajosEliminados = state.trabajos.filter((t) => perteneceACliente(t, cl));

  state.deleted = state.deleted || { citas: [], clientes: [], trabajos: [] };
  state.deleted.clientes = Array.from(new Set([...(state.deleted.clientes || []), targetId]));
  state.deleted.citas = Array.from(
    new Set([
      ...(state.deleted.citas || []),
      ...citasEliminadas.map((c) => String(c.id || '').trim()).filter(Boolean)
    ])
  );
  state.deleted.trabajos = Array.from(
    new Set([
      ...(state.deleted.trabajos || []),
      ...trabajosEliminados.map((t) => String(t.id || '').trim()).filter(Boolean)
    ])
  );

  state.clientes = state.clientes.filter((i) => String(i.id || '').trim() !== targetId);
  state.citas = state.citas.filter((c) => !perteneceACliente(c, cl));
  state.trabajos = state.trabajos.filter((t) => !perteneceACliente(t, cl));

  if (String(state.selectedClientId || '').trim() === targetId) {
    state.selectedClientId = null;
  }

  saveState(true);
  if (state.isOnline) sincronizarConGoogle();
}

function renderClientes() {
  const buscarEl = document.getElementById('buscarClienteInput');
  const q = (buscarEl ? buscarEl.value : '').toLowerCase().trim();
  const cont = document.getElementById('listaClientes');
  if (!cont) return;

  const filtrados = state.clientes.filter((cl) => {
    if (!q) return true;
    const estancia = (cl.nombre_productor_estancia || '').toLowerCase();
    const dueno = (cl.dueno || '').toLowerCase();
    return estancia.includes(q) || dueno.includes(q);
  });

  cont.innerHTML = '';

  if (!filtrados.length) {
    cont.innerHTML = '<p class="item-meta">No se encontraron clientes con ese criterio.</p>';
  } else {
    filtrados.forEach((cl) => {
      const trabajosCount = state.trabajos.filter((t) => perteneceACliente(t, cl)).length;

      const pendientesCount = state.citas.filter(
        (c) =>
          perteneceACliente(c, cl) &&
          citaYaInicio(c) &&
          !state.trabajos.some((t) => String(t.cita_id) === String(c.id))
      ).length;

      const card = document.createElement('div');
      card.className = 'list-item client-card';
      card.addEventListener('click', () => seleccionarCliente(cl.id));

      const topRow = document.createElement('div');
      topRow.className = 'item-top-row';

      const infoDiv = document.createElement('div');
      infoDiv.innerHTML = `
        <div class="item-title">${escapeHtml(cl.nombre_productor_estancia)}</div>
        <div class="item-meta">Dueño/a: ${escapeHtml(cl.dueno || 'No especificado')} · ${escapeHtml(cl.ubicacion_campo || 'Sin ubicación')}</div>
      `;

      const rightBox = document.createElement('div');
      rightBox.style.display = 'flex';
      rightBox.style.alignItems = 'center';
      rightBox.style.gap = '6px';

      const btnExp = document.createElement('button');
      btnExp.className = 'btn btn-outline btn-sm';
      btnExp.type = 'button';
      btnExp.textContent = 'Exportar';
      btnExp.addEventListener('click', (ev) => {
        ev.stopPropagation();
        exportarClienteIndividualXlsx(cl.id);
      });

      const menuWrap = document.createElement('div');
      menuWrap.className = 'menu-wrap';

      const dotsBtn = document.createElement('button');
      dotsBtn.className = 'dots-btn';
      dotsBtn.type = 'button';
      dotsBtn.setAttribute('aria-label', 'Opciones');
      dotsBtn.textContent = '⋮';

      const menuDiv = document.createElement('div');
      menuDiv.className = 'dots-menu';

      const btnEdit = document.createElement('button');
      btnEdit.type = 'button';
      btnEdit.textContent = 'Editar cliente';
      btnEdit.addEventListener('click', (ev) => {
        ev.stopPropagation();
        closeAllMenus();
        abrirEditarCliente(cl.id);
      });

      const btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.className = 'danger';
      btnDel.textContent = 'Eliminar cliente';
      btnDel.addEventListener('click', (ev) => {
        ev.stopPropagation();
        closeAllMenus();
        eliminarCliente(cl.id);
      });

      menuDiv.appendChild(btnEdit);
      menuDiv.appendChild(btnDel);

      dotsBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const wasOpen = menuDiv.classList.contains('open');
        closeAllMenus();
        if (!wasOpen) menuDiv.classList.add('open');
      });

      menuWrap.appendChild(dotsBtn);
      menuWrap.appendChild(menuDiv);

      rightBox.appendChild(btnExp);
      rightBox.appendChild(menuWrap);

      topRow.appendChild(infoDiv);
      topRow.appendChild(rightBox);
      card.appendChild(topRow);

      const badges = document.createElement('div');
      badges.className = 'item-badges';
      badges.innerHTML = `
        <span class="pill pill-service">${trabajosCount} trabajo(s)</span>
        ${pendientesCount > 0 ? `<span class="pill pill-work">${pendientesCount} carga de trabajo pendiente</span>` : ''}
      `;
      card.appendChild(badges);

      cont.appendChild(card);
    });
  }

  renderPerfilCliente();
}

function seleccionarCliente(clienteId) {
  state.selectedClientId = clienteId;
  renderPerfilCliente();
  const perfil = document.getElementById('perfilClienteCard');
  if (perfil) perfil.scrollIntoView({ behavior: 'smooth' });
}

function eliminarTrabajo(trabajoId) {
  if (!confirm('¿Estás seguro de que querés eliminar este trabajo registrado?')) return;
  state.trabajos = state.trabajos.filter((t) => String(t.id) !== String(trabajoId));
  state.deleted.trabajos = state.deleted.trabajos || [];
  state.deleted.trabajos.push(String(trabajoId));
  saveState(true);
  if (state.isOnline) sincronizarConGoogle();
}

function renderPerfilCliente() {
  const card = document.getElementById('perfilClienteCard');
  if (!card) return;

  const cl = state.clientes.find((item) => String(item.id) === String(state.selectedClientId));
  if (!cl) {
    card.style.display = 'none';
    return;
  }

  card.style.display = 'block';
  card.innerHTML = '';

  const trabajosCliente = state.trabajos.filter((t) => perteneceACliente(t, cl));

  const citasPendientesTrabajo = state.citas.filter(
    (c) =>
      perteneceACliente(c, cl) &&
      citaYaInicio(c) &&
      !state.trabajos.some((t) => String(t.cita_id) === String(c.id))
  );

  const header = document.createElement('div');
  header.className = 'section-header';
  header.innerHTML = `
    <div>
      <h3 class="section-title">${escapeHtml(cl.nombre_productor_estancia)}</h3>
      <div class="item-meta">Dueño/a: ${escapeHtml(cl.dueno || 'No especificado')} · Tel: ${escapeHtml(cl.telefono_contacto || 'N/D')} · Campo: ${escapeHtml(cl.ubicacion_campo || 'N/D')}</div>
    </div>
  `;

  const actions = document.createElement('div');
  actions.style.display = 'flex';
  actions.style.gap = '6px';
  actions.style.flexWrap = 'wrap';

  const btnReg = document.createElement('button');
  btnReg.className = 'btn btn-coral btn-sm';
  btnReg.type = 'button';
  btnReg.textContent = '+ Registrar trabajo';
  btnReg.addEventListener('click', () => abrirRegistrarTrabajoParaCliente(cl.id));

  const btnExpCl = document.createElement('button');
  btnExpCl.className = 'btn btn-outline btn-sm';
  btnExpCl.type = 'button';
  btnExpCl.textContent = 'Exportar';
  btnExpCl.addEventListener('click', () => exportarClienteIndividualXlsx(cl.id));

  actions.appendChild(btnReg);
  actions.appendChild(btnExpCl);
  header.appendChild(actions);
  card.appendChild(header);

  if (citasPendientesTrabajo.length) {
    const pendBox = document.createElement('div');
    pendBox.className = 'alert-box';
    pendBox.style.display = 'block';
    pendBox.innerHTML = '<strong>Carga de trabajo pendiente:</strong>';

    citasPendientesTrabajo.forEach((cp) => {
      const row = document.createElement('div');
      row.style.marginTop = '6px';
      row.style.display = 'flex';
      row.style.justifyContent = 'space-between';
      row.style.alignItems = 'center';
      row.style.gap = '8px';
      row.style.flexWrap = 'wrap';

      const txt = document.createElement('span');
      txt.textContent = `${cp.fecha} (${cp.hora_inicio}) — ${cp.tipo_trabajo}`;

      const btnLoad = document.createElement('button');
      btnLoad.className = 'pill pill-work';
      btnLoad.style.border = 'none';
      btnLoad.style.cursor = 'pointer';
      btnLoad.type = 'button';
      btnLoad.textContent = 'Registro de trabajo (cargar)';
      btnLoad.addEventListener('click', () => abrirRegistrarTrabajoDesdeCita(cp.id));

      row.appendChild(txt);
      row.appendChild(btnLoad);
      pendBox.appendChild(row);
    });

    card.appendChild(pendBox);
  }

  const seguimientosCliente = trabajosCliente.filter((t) => Boolean(t.recordatorio_seguimiento));
  if (seguimientosCliente.length) {
    const segBox = document.createElement('div');
    segBox.style.marginTop = '8px';
    segBox.style.marginBottom = '8px';
    segBox.innerHTML = '<h4 class="section-title" style="font-size:0.92rem; margin-bottom:6px;">Seguimientos programados</h4>';

    seguimientosCliente.forEach((t) => {
      const item = document.createElement('div');
      item.className = 'list-item';
      item.style.borderLeft = '4px solid #2563eb';

      const row = document.createElement('div');
      row.className = 'item-top-row';
      row.style.alignItems = 'center';
      row.style.gap = '8px';

      const info = document.createElement('div');
      info.innerHTML = `<div class="item-title">${escapeHtml(formatTextoSeguimientoDias(t))}</div>`;

      const actionsBox = document.createElement('div');
      actionsBox.style.display = 'flex';
      actionsBox.style.gap = '6px';

      const btnEditSeg = document.createElement('button');
      btnEditSeg.type = 'button';
      btnEditSeg.className = 'btn btn-outline btn-sm';
      btnEditSeg.textContent = 'Editar';
      btnEditSeg.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        editarNotificacionSeguimiento(t.id);
      });

      const btnDelSeg = document.createElement('button');
      btnDelSeg.type = 'button';
      btnDelSeg.className = 'btn btn-outline btn-sm';
      btnDelSeg.style.color = '#dc2626';
      btnDelSeg.style.borderColor = '#fca5a5';
      btnDelSeg.textContent = 'Eliminar';
      btnDelSeg.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        eliminarNotificacionSeguimiento(t.id);
      });

      actionsBox.appendChild(btnEditSeg);
      actionsBox.appendChild(btnDelSeg);

      row.appendChild(info);
      row.appendChild(actionsBox);
      item.appendChild(row);
      segBox.appendChild(item);
    });

    card.appendChild(segBox);
  }

  const subTitle = document.createElement('h4');
  subTitle.className = 'section-title';
  subTitle.style.fontSize = '0.92rem';
  subTitle.style.marginTop = '8px';
  subTitle.style.marginBottom = '8px';
  subTitle.textContent = 'Trabajos realizados';
  card.appendChild(subTitle);

  if (!trabajosCliente.length) {
    const empty = document.createElement('p');
    empty.className = 'item-meta';
    empty.textContent = 'Todavía no hay trabajos registrados para este cliente.';
    card.appendChild(empty);
  } else {
    trabajosCliente.forEach((t) => {
      const item = document.createElement('div');
      item.className = 'list-item';

      const top = document.createElement('div');
      top.className = 'item-top-row';

      const info = document.createElement('div');
      info.innerHTML = `
        <div class="item-title">${escapeHtml(t.tipo_trabajo)} — ${escapeHtml(t.fecha)}</div>
        ${renderListadoRegistrosHtml(t.hallazgos_detalles)}
        ${t.insumos ? `<div class="item-meta" style="margin-top:4px;">Insumos: ${escapeHtml(t.insumos)}</div>` : ''}
        ${t.recordatorio_seguimiento ? `<div class="item-meta" style="color:#1d4ed8; font-weight:600;">${escapeHtml(formatTextoSeguimientoDias(t))}</div>` : ''}
      `;

      const rightControls = document.createElement('div');
      rightControls.style.display = 'flex';
      rightControls.style.alignItems = 'center';
      rightControls.style.gap = '6px';

      const btnExpT = document.createElement('button');
      btnExpT.className = 'btn btn-outline btn-sm';
      btnExpT.type = 'button';
      btnExpT.textContent = 'Exportar';
      btnExpT.addEventListener('click', (ev) => {
        ev.stopPropagation();
        exportarTrabajoIndividualXlsx(t.id);
      });

      const menuWrap = document.createElement('div');
      menuWrap.className = 'menu-wrap';

      const dotsBtn = document.createElement('button');
      dotsBtn.className = 'dots-btn';
      dotsBtn.type = 'button';
      dotsBtn.setAttribute('aria-label', 'Opciones');
      dotsBtn.textContent = '⋮';

      const menuDiv = document.createElement('div');
      menuDiv.className = 'dots-menu';

      const btnEditT = document.createElement('button');
      btnEditT.type = 'button';
      btnEditT.textContent = 'Editar trabajo';
      btnEditT.addEventListener('click', (ev) => {
        ev.stopPropagation();
        closeAllMenus();
        abrirEditarTrabajo(t.id);
      });

      const btnDelT = document.createElement('button');
      btnDelT.type = 'button';
      btnDelT.className = 'danger';
      btnDelT.textContent = 'Eliminar trabajo';
      btnDelT.addEventListener('click', (ev) => {
        ev.stopPropagation();
        closeAllMenus();
        eliminarTrabajo(t.id);
      });

      menuDiv.appendChild(btnEditT);
      menuDiv.appendChild(btnDelT);

      dotsBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const wasOpen = menuDiv.classList.contains('open');
        closeAllMenus();
        if (!wasOpen) menuDiv.classList.add('open');
      });

      menuWrap.appendChild(dotsBtn);
      menuWrap.appendChild(menuDiv);

      rightControls.appendChild(btnExpT);
      rightControls.appendChild(menuWrap);

      top.appendChild(info);
      top.appendChild(rightControls);
      item.appendChild(top);
      card.appendChild(item);
    });
  }
}

function ensureHistorialModalBox() {
  const hallazgosInp = document.getElementById('trabajoHallazgos');
  if (!hallazgosInp || !hallazgosInp.parentNode) return null;

  let box = document.getElementById('trabajoHistorialPreviewBox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'trabajoHistorialPreviewBox';
    box.style.marginBottom = '8px';
    box.style.padding = '8px 10px';
    box.style.borderRadius = '8px';
    box.style.background = '#f8fafc';
    box.style.border = '1px solid #e2e8f0';
    box.style.display = 'none';
    hallazgosInp.parentNode.insertBefore(box, hallazgosInp);
  }
  return box;
}

function renderCamposDinamicos() {
  const tipo = getTrabajoTipoValor() || 'Trabajo';
  const box = document.getElementById('camposDinamicosTrabajo');
  if (!box) return;
  const campos = CAMPOS_POR_SERVICIO[tipo] || ['Detalle del trabajo realizado', 'Cantidad / Animales involucrados', 'Observaciones / Resultados'];
  box.innerHTML = `
    <div class="dynamic-title">Detalle específico: ${escapeHtml(tipo)}</div>
    <div class="form-row">
      ${campos
        .map(
          (lbl, idx) => `<div class="field" style="margin-bottom:4px;">
            <label for="dyn_${idx}">${escapeHtml(lbl)}</label>
            <input id="dyn_${idx}" class="input dyn-input" data-label="${escapeHtml(lbl)}" type="text" value="" />
          </div>`
        )
        .join('')}
    </div>
  `;
}

function limpiarCamposDinamicos() {
  document.querySelectorAll('.dyn-input').forEach((inp) => {
    inp.value = '';
  });
}

function resolverClienteIdParaCita(cita) {
  if (cita.cliente_id && state.clientes.some((cl) => String(cl.id) === String(cita.cliente_id))) {
    return String(cita.cliente_id);
  }
  const porNombre = state.clientes.find(
    (cl) => (cl.nombre_productor_estancia || '').trim() === (cita.cliente_estancia || '').trim()
  );
  return porNombre ? String(porNombre.id) : String(cita.cliente_id || '');
}

function abrirRegistrarTrabajoDesdeCita(citaId) {
  solicitarPermisoNotificacion();
  const cita = state.citas.find((c) => String(c.id) === String(citaId));
  if (!cita) return;

  const trabajoExistente = (state.trabajos || []).find(
    (t) => String(t.cita_id || '').trim() !== '' && String(t.cita_id).trim() === String(cita.id).trim()
  );
  if (trabajoExistente) {
    abrirEditarTrabajo(trabajoExistente.id);
    return;
  }

  const clienteResuelto = resolverClienteIdParaCita(cita);
  const fechaCita = normalizeDateStr(cita.fecha) || state.selectedDate || getTodayStr();
  const servicioCita = cita.tipo_trabajo || 'GDR (selección de hembras)';

  const histBox = ensureHistorialModalBox();
  if (histBox) {
    histBox.innerHTML = '';
    histBox.style.display = 'none';
  }

  document.getElementById('trabajoError').style.display = 'none';
  document.getElementById('modalTrabajoTitulo').textContent = 'Registro de trabajo (1er registro)';
  document.getElementById('trabajoEditId').value = '';
  document.getElementById('trabajoCitaId').value = String(cita.id);
  document.getElementById('trabajoClienteId').value = clienteResuelto;
  document.getElementById('trabajoFecha').value = fechaCita;
  document.getElementById('trabajoHallazgos').value = '';
  document.getElementById('trabajoHallazgos').placeholder = 'Observaciones adicionales del 1er registro (opcional)';
  document.getElementById('trabajoInsumos').value = '';
  const recInp = document.getElementById('trabajoRecordatorioFutura');
  if (recInp) recInp.value = '';

  poblarSelectClientes('trabajoClienteSelect', clienteResuelto);
  setTrabajoTipoValor(servicioCita);
  limpiarCamposDinamicos();
  document.getElementById('modalTrabajo').classList.add('open');
}

function abrirRegistrarTrabajoParaCliente(clienteId) {
  solicitarPermisoNotificacion();
  const fechaBase = state.selectedDate || getTodayStr();

  const histBox = ensureHistorialModalBox();
  if (histBox) {
    histBox.innerHTML = '';
    histBox.style.display = 'none';
  }

  document.getElementById('trabajoError').style.display = 'none';
  document.getElementById('modalTrabajoTitulo').textContent = 'Registro de trabajo (1er registro)';
  document.getElementById('trabajoEditId').value = '';
  document.getElementById('trabajoCitaId').value = '';
  document.getElementById('trabajoClienteId').value = String(clienteId);
  document.getElementById('trabajoFecha').value = fechaBase;
  document.getElementById('trabajoHallazgos').value = '';
  document.getElementById('trabajoHallazgos').placeholder = 'Observaciones adicionales del 1er registro (opcional)';
  document.getElementById('trabajoInsumos').value = '';
  const recInp = document.getElementById('trabajoRecordatorioFutura');
  if (recInp) recInp.value = '';

  poblarSelectClientes('trabajoClienteSelect', clienteId);
  setTrabajoTipoValor('GDR (selección de hembras)');
  limpiarCamposDinamicos();
  document.getElementById('modalTrabajo').classList.add('open');
}

function abrirEditarTrabajo(trabajoId) {
  solicitarPermisoNotificacion();
  const t = state.trabajos.find((item) => String(item.id) === String(trabajoId));
  if (!t) return;

  const citaAsociada = t.cita_id
    ? state.citas.find((c) => String(c.id) === String(t.cita_id))
    : null;

  const clienteResuelto =
    (t.cliente_id && state.clientes.some((cl) => String(cl.id) === String(t.cliente_id))
      ? String(t.cliente_id)
      : '') ||
    (citaAsociada ? resolverClienteIdParaCita(citaAsociada) : '') ||
    (() => {
      const clPorNombre = state.clientes.find(
        (cl) => (cl.nombre_productor_estancia || '').trim() === (t.cliente_estancia || '').trim()
      );
      return clPorNombre ? String(clPorNombre.id) : String(t.cliente_id || '');
    })();

  const fechaResuelta =
    normalizeDateStr(t.fecha) ||
    (citaAsociada ? normalizeDateStr(citaAsociada.fecha) : '') ||
    getTodayStr();

  const servicioResuelto =
    t.tipo_trabajo ||
    (citaAsociada ? citaAsociada.tipo_trabajo : '') ||
    'GDR (selección de hembras)';

  const registrosExistentes = parsearRegistrosHistorial(t.hallazgos_detalles);
  const proximoTitulo = formatRegistroTitulo(registrosExistentes.length + 1);

  const histBox = ensureHistorialModalBox();
  if (histBox) {
    if (registrosExistentes.length > 0) {
      histBox.innerHTML = `
        <div class="item-meta" style="font-weight:700; color:#334155; margin-bottom:4px;">Registros guardados:</div>
        ${renderListadoRegistrosHtml(t.hallazgos_detalles)}
      `;
      histBox.style.display = 'block';
    } else {
      histBox.innerHTML = '';
      histBox.style.display = 'none';
    }
  }

  document.getElementById('trabajoError').style.display = 'none';
  document.getElementById('modalTrabajoTitulo').textContent = `Editar trabajo — Agregar ${proximoTitulo}`;
  document.getElementById('trabajoEditId').value = String(t.id);
  document.getElementById('trabajoCitaId').value = String(t.cita_id || (citaAsociada ? citaAsociada.id : ''));
  document.getElementById('trabajoClienteId').value = clienteResuelto;
  document.getElementById('trabajoFecha').value = fechaResuelta;
  document.getElementById('trabajoHallazgos').value = '';
  document.getElementById('trabajoHallazgos').placeholder = `Detalle para ${proximoTitulo} (opcional)`;
  document.getElementById('trabajoInsumos').value = t.insumos || '';
  const recInp = document.getElementById('trabajoRecordatorioFutura');
  if (recInp) recInp.value = t.recordatorio_seguimiento || '';

  poblarSelectClientes('trabajoClienteSelect', clienteResuelto);
  setTrabajoTipoValor(servicioResuelto);
  limpiarCamposDinamicos();
  document.getElementById('modalTrabajo').classList.add('open');
}

function handleTrabajoSubmit(e) {
  e.preventDefault();
  const errBox = document.getElementById('trabajoError');
  errBox.style.display = 'none';

  const editId = document.getElementById('trabajoEditId').value;
  const citaId = document.getElementById('trabajoCitaId').value;
  const fecha = normalizeDateStr(document.getElementById('trabajoFecha').value);
  const clienteId = document.getElementById('trabajoClienteSelect').value;
  const tipo = getTrabajoTipoValor();

  if (!fecha || !clienteId || !tipo) {
    errBox.textContent = 'Completá fecha, cliente y tipo de trabajo (o escribí el tipo manual).';
    errBox.style.display = 'block';
    return;
  }

  const cl = state.clientes.find((item) => String(item.id) === String(clienteId));
  const citaIdx = citaId ? state.citas.findIndex((c) => String(c.id) === String(citaId)) : -1;
  const citaObj = citaIdx !== -1 ? state.citas[citaIdx] : null;

  const camposExtras = Array.from(document.querySelectorAll('.dyn-input'))
    .map((inp) => {
      const val = limpiarTextoLinea(inp.value);
      return val ? `${limpiarTextoLinea(inp.dataset.label)}: ${val}` : '';
    })
    .filter(Boolean);

  const generalLimpio = limpiarTextoLinea(document.getElementById('trabajoHallazgos').value);
  const camposNuevoRegistro = generalLimpio
    ? [...camposExtras, `Observaciones: ${generalLimpio}`]
    : camposExtras;

  const recEl = document.getElementById('trabajoRecordatorioFutura');
  const recordatorioSeguimiento = recEl ? recEl.value : '';
  const insumos = document.getElementById('trabajoInsumos').value.trim();

  if (editId) {
    const idx = state.trabajos.findIndex((item) => String(item.id) === String(editId));
    if (idx !== -1) {
      const previo = state.trabajos[idx];
      const registrosPrevios = parsearRegistrosHistorial(previo.hallazgos_detalles);

      if (camposNuevoRegistro.length > 0) {
        registrosPrevios.push({
          numero: registrosPrevios.length + 1,
          titulo: formatRegistroTitulo(registrosPrevios.length + 1),
          campos: camposNuevoRegistro
        });
      }

      const hallazgosActualizados = serializarRegistrosHistorial(registrosPrevios);

      state.trabajos[idx] = Object.assign({}, previo, {
        cita_id: citaId || previo.cita_id || '',
        fecha,
        cliente_id: clienteId,
        cliente_estancia: cl
          ? cl.nombre_productor_estancia
          : (citaObj ? citaObj.cliente_estancia : previo.cliente_estancia),
        dueno: cl ? cl.dueno || '' : (citaObj ? citaObj.dueno || '' : previo.dueno || ''),
        tipo_trabajo: tipo,
        hallazgos_detalles: hallazgosActualizados,
        insumos,
        recordatorio_seguimiento: recordatorioSeguimiento,
        estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
      });
    }
  } else {
    const registrosIniciales = [
      {
        numero: 1,
        titulo: formatRegistroTitulo(1),
        campos: camposNuevoRegistro.length > 0 ? camposNuevoRegistro : ['Sin observaciones']
      }
    ];

    state.trabajos.push({
      id: `trab_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      cita_id: citaId || '',
      fecha,
      cliente_id: clienteId,
      cliente_estancia: cl ? cl.nombre_productor_estancia : (citaObj ? citaObj.cliente_estancia : ''),
      dueno: cl ? cl.dueno || '' : (citaObj ? citaObj.dueno || '' : ''),
      tipo_trabajo: tipo,
      hallazgos_detalles: serializarRegistrosHistorial(registrosIniciales),
      insumos,
      recordatorio_seguimiento: recordatorioSeguimiento,
      estado_sincronizacion: state.isOnline ? 'pendiente' : 'offline_pendiente'
    });
  }

  state.selectedClientId = clienteId;
  document.getElementById('modalTrabajo').classList.remove('open');
  limpiarCamposDinamicos();
  document.getElementById('trabajoEditId').value = '';
  document.getElementById('trabajoCitaId').value = '';
  document.getElementById('trabajoHallazgos').value = '';
  document.getElementById('trabajoInsumos').value = '';
  if (recEl) recEl.value = '';
  document.getElementById('trabajoTipoManual').value = '';
  saveState(true);
  if (state.isOnline) sincronizarConGoogle();
}

function writeXlsx(filename, sheetsData) {
  if (typeof XLSX === 'undefined') {
    alert('No se pudo cargar la librería de exportación.');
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
    ['Fecha', 'Hora Inicio', 'Hora Fin', 'Estancia', 'Dueño/a', 'Servicio', 'Alertas (hs)', 'Alerta Personalizada', 'Notas'],
    ...state.citas.map((c) => [
      c.fecha,
      c.hora_inicio,
      c.hora_fin,
      c.cliente_estancia,
      c.dueno || '',
      c.tipo_trabajo,
      Array.isArray(c.alertas_horas) ? c.alertas_horas.join(', ') : '',
      c.alerta_personalizada || '',
      c.notas || ''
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
    ['Fecha', 'Estancia', 'Dueño/a', 'Tipo de Trabajo', 'Hallazgos / Detalles', 'Insumos', 'Recordatorio Futuro'],
    ...state.trabajos.map((t) => [
      t.fecha,
      t.cliente_estancia,
      t.dueno || '',
      t.tipo_trabajo,
      t.hallazgos_detalles || '',
      t.insumos || '',
      t.recordatorio_seguimiento || ''
    ])
  ];
  writeXlsx('Dogsultorias_EGW_Trabajos.xlsx', { Trabajos: rows });
}

function exportarClienteIndividualXlsx(clienteId) {
  const cl = state.clientes.find((item) => String(item.id) === String(clienteId));
  if (!cl) return;

  const trabajosCl = state.trabajos.filter((t) => perteneceACliente(t, cl));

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
    ['Fecha', 'Tipo de Trabajo', 'Hallazgos / Detalles', 'Insumos', 'Recordatorio Futuro'],
    ...trabajosCl.map((t) => [
      t.fecha,
      t.tipo_trabajo,
      t.hallazgos_detalles || '',
      t.insumos || '',
      t.recordatorio_seguimiento || ''
    ])
  ];

  const safeName = (cl.nombre_productor_estancia || 'Cliente').replace(/[^a-zA-Z0-9_-]/g, '_');
  writeXlsx(`Cliente_${safeName}.xlsx`, {
    Ficha: fichaRows,
    Trabajos: trabajosRows
  });
}

function exportarTrabajoIndividualXlsx(trabajoId) {
  const t = state.trabajos.find((item) => String(item.id) === String(trabajoId));
  if (!t) return;

  const rows = [
    ['Fecha', 'Estancia', 'Dueño/a', 'Tipo de Trabajo', 'Hallazgos / Detalles', 'Insumos', 'Recordatorio Futuro'],
    [
      t.fecha,
      t.cliente_estancia,
      t.dueno || '',
      t.tipo_trabajo,
      t.hallazgos_detalles || '',
      t.insumos || '',
      t.recordatorio_seguimiento || ''
    ]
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

function bindSafe(id, eventName, handler) {
  const el = document.getElementById(id);
  if (el) el.addEventListener(eventName, handler);
}

function iniciarApp() {
  try {
    loadState();
    initNavigation();
    renderCamposDinamicos();
    renderAll();
    revisarAlertasYRecordatorios();
  } catch (err) {
    console.error('Error al renderizar vista inicial:', err);
    const cont = document.getElementById('listaCitasDia');
    if (cont) {
      cont.innerHTML = '<p class="item-meta">No hay citas para esta fecha.</p>';
    }
  }

  document.querySelectorAll('.phone-only').forEach((inp) => {
    inp.addEventListener('input', () => {
      inp.value = inp.value.replace(/\D+/g, '');
    });
  });

  bindSafe('citaServicio', 'change', syncCitaServicioManual);
  bindSafe('trabajoTipo', 'change', () => {
    syncTrabajoTipoManual();
    renderCamposDinamicos();
  });
  bindSafe('trabajoTipoManual', 'input', renderCamposDinamicos);

  bindSafe('btnPrevMonth', 'click', () => {
    state.calendarMonth -= 1;
    if (state.calendarMonth < 0) {
      state.calendarMonth = 11;
      state.calendarYear -= 1;
    }
    buildExpandedCalendar();
  });

  bindSafe('btnNextMonth', 'click', () => {
    state.calendarMonth += 1;
    if (state.calendarMonth > 11) {
      state.calendarMonth = 0;
      state.calendarYear += 1;
    }
    buildExpandedCalendar();
  });

  bindSafe('btnToggleCalendar', 'click', () => {
    const box = document.getElementById('calendarExpandBox');
    if (box) box.classList.toggle('open');
  });

  bindSafe('btnIrHoy', 'click', () => {
    const hoy = getTodayStr();
    state.selectedDate = hoy;
    const dt = new Date(`${hoy}T12:00:00`);
    state.calendarYear = dt.getFullYear();
    state.calendarMonth = dt.getMonth();
    renderInicio();
  });

  bindSafe('fabNuevaCita', 'click', abrirNuevaCita);
  bindSafe('cerrarModalCita', 'click', () => {
    const m = document.getElementById('modalCita');
    if (m) m.classList.remove('open');
  });

  bindSafe('btnInlineNuevoCliente', 'click', () => {
    const box = document.getElementById('inlineNuevoClienteBox');
    if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
  });

  bindSafe('btnGuardarInlineCliente', 'click', handleGuardarInlineCliente);
  bindSafe('formCita', 'submit', handleCitaSubmit);

  bindSafe('btnAbrirNuevoCliente', 'click', abrirNuevoClienteModal);
  bindSafe('cerrarModalCliente', 'click', () => {
    const m = document.getElementById('modalCliente');
    if (m) m.classList.remove('open');
  });
  bindSafe('formCliente', 'submit', handleClienteSubmit);

  bindSafe('cerrarModalTrabajo', 'click', () => {
    const m = document.getElementById('modalTrabajo');
    if (m) m.classList.remove('open');
  });
  bindSafe('formTrabajo', 'submit', handleTrabajoSubmit);

  bindSafe('buscarClienteInput', 'input', renderClientes);
  bindSafe('btnSyncNow', 'click', sincronizarConGoogle);

  bindSafe('syncStatusBtn', 'click', () => {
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

  document.addEventListener('click', () => {
    closeAllMenus();
  });

  setInterval(() => {
    revisarAlertasYRecordatorios();
    renderLastSyncBadge();
  }, 60000);

  if (state.isOnline) sincronizarConGoogle();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', iniciarApp);
} else {
  iniciarApp();
}
  iniciarApp();
}
