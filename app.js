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

function normalizarId(val) {
  return String(val ?? '').trim();
}

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function normalizeDateStr(val) {
  if (!val) return '';
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s.slice(0, 10);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function normalizeTimeStr(val) {
  if (!val) return '';
  const s = String(val).trim();
  const match = s.match(/(\d{1,2}):(\d{2})/);
  if (!match) return s;
  return `${String(match[1]).padStart(2, '0')}:${match[2]}`;
}

function normalizeDateTimeLocalStr(val) {
  if (!val) return '';
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s)) return s;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day}T${hh}:${mm}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function limpiarTextoLinea(str) {
  return String(str ?? '').replace(/\r?\n+/g, ' ').replace(/\s+/g, ' ').trim();
}

function ordinalEs(n) {
  const num = Number(n) || 1;
  const especiales = {
    1: '1er',
    2: '2do',
    3: '3er',
    4: '4to',
    5: '5to',
    6: '6to',
    7: '7mo',
    8: '8vo',
    9: '9no',
    10: '10mo'
  };
  return especiales[num] || `${num}°`;
}

function formatRegistroTitulo(n) {
  const num = Number(n) || 1;
  return num === 1 ? '1er registro' : `${ordinalEs(num)} registro`;
}

function parsearRegistrosHistorial(texto) {
  const raw = String(texto ?? '').trim();
  if (!raw) return [];

  const lineas = raw.split(/\r?\n/);
  const grupos = [];
  let actual = null;

  lineas.forEach((linea) => {
    const trimmed = linea.trim();
    if (!trimmed) return;

    const matchHeader = trimmed.match(/^(?:(\d+)(?:er|do|to|mo|vo|no|°)?\s*(?:registro|cambio)|registro\s*#?\s*(\d+))\s*:?\s*(.*)$/i);
    if (matchHeader) {
      if (actual && actual.campos.length > 0) grupos.push(actual);
      actual = { campos: [] };
      const resto = (matchHeader[3] || '').trim();
      if (resto) {
        resto.split(/\s+\|\s+|\s+—\s+/).forEach((parte) => {
          const limp = parte.replace(/^\s*-\s*/, '').trim();
          if (limp) actual.campos.push(limp);
        });
      }
      return;
    }

    if (!actual) actual = { campos: [] };
    trimmed.split(/\s+\|\s+|\s+—\s+/).forEach((parte) => {
      const limp = parte.replace(/^\s*-\s*/, '').trim();
      if (limp) actual.campos.push(limp);
    });
  });

  if (actual && actual.campos.length > 0) grupos.push(actual);

  if (grupos.length > 0) {
    return grupos.map((g, idx) => ({
      numero: idx + 1,
      titulo: formatRegistroTitulo(idx + 1),
      campos: g.campos
    }));
  }

  return raw
    .split(/\s+—\s+/)
    .map((bloque, idx) => ({
      numero: idx + 1,
      titulo: formatRegistroTitulo(idx + 1),
      campos: bloque
        .split(/\s+\|\s+|\r?\n/)
        .map((c) => c.replace(/^\s*-\s*/, '').trim())
        .filter(Boolean)
    }))
    .filter((r) => r.campos.length > 0);
}

function serializarRegistrosHistorial(registros) {
  return (Array.isArray(registros) ? registros : [])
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
      return `<div style="margin-top:6px; padding-left:6px; border-left:2px solid #cbd5e1;">
        <div class="item-meta" style="font-weight:700; color:#0f172a;">${escapeHtml(reg.titulo)}</div>
        ${itemsHtml}
      </div>`;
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

function normalizarDeleted(rawDeleted) {
  const d = rawDeleted && typeof rawDeleted === 'object' ? rawDeleted : {};
  return {
    citas: Array.from(new Set((Array.isArray(d.citas) ? d.citas : []).map(normalizarId).filter(Boolean))),
    clientes: Array.from(new Set((Array.isArray(d.clientes) ? d.clientes : []).map(normalizarId).filter(Boolean))),
    trabajos: Array.from(new Set((Array.isArray(d.trabajos) ? d.trabajos : []).map(normalizarId).filter(Boolean)))
  };
}

function filtrarCitasNoEliminadas(listaCitas) {
  const borradas = new Set((state.deleted?.citas || []).map(normalizarId).filter(Boolean));
  return (Array.isArray(listaCitas) ? listaCitas : []).filter(
    (c) => !borradas.has(normalizarId(c?.id))
  );
}

function filtrarClientesNoEliminados(listaClientes) {
  const borrados = new Set((state.deleted?.clientes || []).map(normalizarId).filter(Boolean));
  return (Array.isArray(listaClientes) ? listaClientes : []).filter(
    (cl) => !borrados.has(normalizarId(cl?.id))
  );
}

function filtrarTrabajosNoEliminados(listaTrabajos) {
  const borrados = new Set((state.deleted?.trabajos || []).map(normalizarId).filter(Boolean));
  return (Array.isArray(listaTrabajos) ? listaTrabajos : []).filter(
    (t) => !borrados.has(normalizarId(t?.id))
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
    id: normalizarId(c.id),
    cliente_id: normalizarId(c.cliente_id),
    fecha: normalizeDateStr(c.fecha),
    hora_inicio: normalizeTimeStr(c.hora_inicio),
    hora_fin: normalizeTimeStr(c.hora_fin),
    alertas_horas: alertas,
    estado_sincronizacion: 'sincronizado'
  });
}

function normalizeRemoteTrabajo(t) {
  const registros = parsearRegistrosHistorial(t.hallazgos_detalles);
  const hallazgosNormalizados =
    registros.length > 0 ? serializarRegistrosHistorial(registros) : String(t.hallazgos_detalles || '');

  return Object.assign({}, t, {
    id: normalizarId(t.id),
    cita_id: normalizarId(t.cita_id),
    cliente_id: normalizarId(t.cliente_id),
    fecha: normalizeDateStr(t.fecha),
    recordatorio_seguimiento: normalizeDateTimeLocalStr(t.recordatorio_seguimiento),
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
      state.deleted = normalizarDeleted(parsed.deleted);
      state.clientes = filtrarClientesNoEliminados(
        (Array.isArray(parsed.clientes) ? parsed.clientes : []).map((cl) =>
          Object.assign({}, cl, { id: normalizarId(cl.id) })
        )
      );
      state.citas = filtrarCitasNoEliminadas(
        (Array.isArray(parsed.citas) ? parsed.citas : []).map(normalizeRemoteCita)
      );
      state.trabajos = filtrarTrabajosNoEliminados(
        (Array.isArray(parsed.trabajos) ? parsed.trabajos : []).map(normalizeRemoteTrabajo)
      );
      state.sentAlerts = parsed.sentAlerts && typeof parsed.sentAlerts === 'object' ? parsed.sentAlerts : {};

      if (migradoDesdeAnterior) {
        saveState(false);
      }
    }
  } catch (err) {
    console.error('Error cargando estado local:', err);
  }
}

function saveState(shouldRender = true) {
  state.deleted = normalizarDeleted(state.deleted);
  state.clientes = filtrarClientesNoEliminados(state.clientes);
  state.citas = filtrarCitasNoEliminadas(state.citas);
  state.trabajos = filtrarTrabajosNoEliminados(state.trabajos);

  try {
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
  } catch (err) {
    console.error('Error guardando estado local:', err);
  }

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

function setSyncingState(syncing) {
  state.isSyncing = syncing;
  const spinner = document.getElementById('syncSpinner');
  const btn = document.getElementById('btnSyncNow');
  if (spinner) spinner.classList.toggle('active', syncing);
  if (btn) btn.disabled = syncing;
}

function renderLastSyncBadge() {
  const el = document.getElementById('lastSyncLabel');
  if (!el) return;
  if (!state.lastSyncTimestamp) {
    el.textContent = 'Última sync: aún no realizada';
    return;
  }
  const d = new Date(state.lastSyncTimestamp);
  const hora = d.toLocaleTimeString('es-PY', { hour: '2-digit', minute: '2-digit' });
  const fecha = d.toLocaleDateString('es-PY', { day: '2-digit', month: '2-digit' });
  el.textContent = `Última sync: ${fecha} ${hora}`;
}

function mergeByIdWithDeleted(localList, remoteList, deletedIdsSet, normalizer) {
  const map = new Map();

  (Array.isArray(remoteList) ? remoteList : []).forEach((item) => {
    const norm = normalizer ? normalizer(item) : item;
    const id = normalizarId(norm?.id);
    if (!id || deletedIdsSet.has(id)) return;
    map.set(id, norm);
  });

  (Array.isArray(localList) ? localList : []).forEach((item) => {
    const norm = normalizer ? normalizer(item) : item;
    const id = normalizarId(norm?.id);
    if (!id || deletedIdsSet.has(id)) return;
    if (norm.estado_sincronizacion !== 'sincronizado') {
      map.set(id, norm);
    } else if (!map.has(id)) {
      map.set(id, norm);
    }
  });

  return Array.from(map.values());
}

async function sincronizarConGoogle() {
  if (!state.isOnline || state.isSyncing) return;
  if (!CONFIG.APPS_SCRIPT_URL || CONFIG.APPS_SCRIPT_URL.startsWith('TU_URL_')) return;

  setSyncingState(true);

  const deletedSnapshot = normalizarDeleted(state.deleted);
  const pendientesCitas = state.citas.filter((i) => i.estado_sincronizacion !== 'sincronizado');
  const pendientesClientes = state.clientes.filter((i) => i.estado_sincronizacion !== 'sincronizado');
  const pendientesTrabajos = state.trabajos.filter((i) => i.estado_sincronizacion !== 'sincronizado');

  const tieneEnvios =
    pendientesCitas.length > 0 ||
    pendientesClientes.length > 0 ||
    pendientesTrabajos.length > 0 ||
    deletedSnapshot.citas.length > 0 ||
    deletedSnapshot.clientes.length > 0 ||
    deletedSnapshot.trabajos.length > 0;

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
          deleted: deletedSnapshot
        })
      });

      state.citas.forEach((i) => {
        i.estado_sincronizacion = 'sincronizado';
      });
      state.clientes.forEach((i) => {
        i.estado_sincronizacion = 'sincronizado';
      });
      state.trabajos.forEach((i) => {
        i.estado_sincronizacion = 'sincronizado';
      });

      state.deleted.citas = (state.deleted.citas || []).filter(
        (id) => !deletedSnapshot.citas.includes(normalizarId(id))
      );
      state.deleted.clientes = (state.deleted.clientes || []).filter(
        (id) => !deletedSnapshot.clientes.includes(normalizarId(id))
      );
      state.deleted.trabajos = (state.deleted.trabajos || []).filter(
        (id) => !deletedSnapshot.trabajos.includes(normalizarId(id))
      );
    }

    const res = await fetch(CONFIG.APPS_SCRIPT_URL);
    if (res.ok) {
      const remote = await res.json();
      if (remote && remote.ok) {
        const delCitasSet = new Set((state.deleted.citas || []).map(normalizarId));
        const delClientesSet = new Set((state.deleted.clientes || []).map(normalizarId));
        const delTrabajosSet = new Set((state.deleted.trabajos || []).map(normalizarId));

        if (Array.isArray(remote.clientes)) {
          state.clientes = mergeByIdWithDeleted(
            state.clientes,
            remote.clientes,
            delClientesSet,
            (cl) => Object.assign({}, cl, { id: normalizarId(cl.id) })
          );
        }
        if (Array.isArray(remote.citas)) {
          state.citas = mergeByIdWithDeleted(state.citas, remote.citas, delCitasSet, normalizeRemoteCita);
        }
        if (Array.isArray(remote.trabajos)) {
          state.trabajos = mergeByIdWithDeleted(
            state.trabajos,
            remote.trabajos,
            delTrabajosSet,
            normalizeRemoteTrabajo
          );
        }
      }
    }

    state.lastSyncTimestamp = Date.now();
    saveState(true);
  } catch (err) {
    console.warn('Sincronización en espera:', err);
    saveState(true);
  } finally {
    setSyncingState(false);
  }
}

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

function formatTextoSeguimientoDias(trabajo) {
  const servicio = trabajo.tipo_trabajo || 'Trabajo';
  const cliente = trabajo.cliente_estancia || 'Cliente';
  const dtStr = normalizeDateTimeLocalStr(trabajo.recordatorio_seguimiento);
  if (!dtStr) return `Seguimiento de ${servicio} con ${cliente}`;

  const target = new Date(dtStr);
  if (Number.isNaN(target.getTime())) return `Seguimiento de ${servicio} con ${cliente}`;

  const hoyInicio = new Date(`${getTodayStr()}T00:00:00`);
  const objInicio = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const diffDias = Math.round((objInicio.getTime() - hoyInicio.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDias <= 0) {
    return `Seguimiento de ${servicio} con ${cliente} hoy`;
  }
  return `Seguimiento de ${servicio} con ${cliente} en ${diffDias} ${diffDias === 1 ? 'día' : 'días'}`;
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

    if (cita.alerta_personalizada) {
      const customDt = new Date(cita.alerta_personalizada);
      if (!Number.isNaN(customDt.getTime()) && ahora >= customDt) {
        dispararNotificacion(
          `custom_${cita.id}_${cita.alerta_personalizada}`,
          `Recordatorio de cita — ${cita.cliente_estancia}`,
          `${cita.tipo_trabajo} (${cita.fecha} ${cita.hora_inicio})`
        );
      }
    }

    const tieneTrabajo = state.trabajos.some((t) => normalizarId(t.cita_id) === normalizarId(cita.id));
    const horasTranscurridas = (ahora.getTime() - inicioDt.getTime()) / (1000 * 60 * 60);
    if (!tieneTrabajo && horasTranscurridas >= 6) {
      dispararNotificacion(
        `post6h_${cita.id}`,
        `Actualizar trabajo — ${cita.cliente_estancia}`,
        `Pasaron 6 horas desde la cita de ${cita.tipo_trabajo}. Cargá el trabajo realizado.`
      );
    }
  });

  state.trabajos.forEach((t) => {
    const recStr = normalizeDateTimeLocalStr(t.recordatorio_seguimiento);
    if (!recStr) return;
    const recDt = new Date(recStr);
    if (!Number.isNaN(recDt.getTime()) && ahora >= recDt) {
      dispararNotificacion(
        `seg_${t.id}_${recStr}`,
        formatTextoSeguimientoDias(t),
        `Fecha programada: ${recStr.replace('T', ' ')}`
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

function buildDayCarousel() {
  const cont = document.getElementById('dayCarousel');
  if (!cont) return;

  const base = new Date(`${getTodayStr()}T12:00:00`);
  const dias = [];
  for (let offset = -3; offset <= 14; offset++) {
    const d = new Date(base);
    d.setDate(base.getDate() + offset);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const iso = `${y}-${m}-${day}`;
    const dow = d.toLocaleDateString('es-PY', { weekday: 'short' }).replace('.', '');
    const dom = d.getDate();
    dias.push({ iso, dow, dom });
  }

  cont.innerHTML = dias
    .map(
      (item) => `<button class="day-chip ${item.iso === state.selectedDate ? 'active' : ''}" type="button" data-date="${item.iso}">
        <span class="dow">${escapeHtml(item.dow)}</span>
        <span class="dom">${item.dom}</span>
      </button>`
    )
    .join('');

  cont.querySelectorAll('.day-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const picked = btn.getAttribute('data-date');
      if (!picked) return;
      state.selectedDate = picked;
      const dt = new Date(`${picked}T12:00:00`);
      state.calendarYear = dt.getFullYear();
      state.calendarMonth = dt.getMonth();
      renderInicio();
    });
  });
}

function getDayIndicator(isoDate) {
  const citasDia = state.citas.filter((c) => c.fecha === isoDate);
  const tieneTrabajoEnFecha = state.trabajos.some((t) => t.fecha === isoDate);
  const tieneSeguimientoEnFecha = state.trabajos.some(
    (t) => normalizeDateTimeLocalStr(t.recordatorio_seguimiento).slice(0, 10) === isoDate
  );

  const tieneFaltaCargar = citasDia.some(
    (c) => citaYaInicio(c) && !state.trabajos.some((t) => normalizarId(t.cita_id) === normalizarId(c.id))
  );

  if (tieneFaltaCargar) return 'yellow';
  if (citasDia.length > 0 || tieneTrabajoEnFecha || tieneSeguimientoEnFecha) return 'red';
  return null;
}

function renderFullCalendarGrid() {
  const labelEl = document.getElementById('calMonthLabel');
  const gridEl = document.getElementById('calGrid');
  if (!labelEl || !gridEl) return;

  const year = state.calendarYear;
  const month = state.calendarMonth;
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const monthName = firstDay.toLocaleDateString('es-PY', { month: 'long', year: 'numeric' });
  labelEl.textContent = monthName.charAt(0).toUpperCase() + monthName.slice(1);

  const dowLabels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const headersHtml = dowLabels.map((d) => `<div class="cal-dow">${d}</div>`).join('');

  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells = [];

  for (let i = 0; i < startOffset; i++) {
    cells.push('<div class="cal-day empty"></div>');
  }

  const hoyStr = getTodayStr();
  for (let day = 1; day <= lastDay.getDate(); day++) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    const iso = `${year}-${mm}-${dd}`;
    const indicator = getDayIndicator(iso);

    const classes = ['cal-day'];
    if (iso === state.selectedDate) classes.push('selected');
    if (iso === hoyStr) classes.push('today');
    if (indicator === 'red') classes.push('has-red');
    if (indicator === 'yellow') classes.push('has-yellow');

    cells.push(`<button type="button" class="${classes.join(' ')}" data-date="${iso}">${day}</button>`);
  }

  gridEl.innerHTML = headersHtml + cells.join('');

  gridEl.querySelectorAll('.cal-day[data-date]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const picked = btn.getAttribute('data-date');
      if (!picked) return;
      state.selectedDate = picked;
      renderInicio();
    });
  });
}

function renderSeguimientosDia() {
  const cont = document.getElementById('listaSeguimientosDia');
  if (!cont) return;

  const seguimientos = state.trabajos.filter((t) => {
    const rec = normalizeDateTimeLocalStr(t.recordatorio_seguimiento);
    return rec && rec.slice(0, 10) === state.selectedDate;
  });

  if (!seguimientos.length) {
    cont.innerHTML = '';
    return;
  }

  cont.innerHTML = `
    <div style="margin-top:14px; padding-top:12px; border-top:1px solid #e2e8f0;">
      <div class="item-title" style="margin-bottom:8px;">Seguimientos programados</div>
      ${seguimientos
        .map((t) => {
          const recHora = normalizeDateTimeLocalStr(t.recordatorio_seguimiento).slice(11, 16);
          return `<div class="list-item" style="border-left:3px solid #E44332;">
            <div class="item-top-row">
              <div>
                <div class="item-title">${escapeHtml(formatTextoSeguimientoDias(t))}</div>
                <div class="item-meta">Hora: ${escapeHtml(recHora || '--:--')}</div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn btn-outline btn-sm" type="button" onclick="editarFechaSeguimientoTrabajo('${escapeHtml(t.id)}')">Editar</button>
                <button class="btn btn-outline btn-sm" style="color:#b91c1c;border-color:#fecaca;" type="button" onclick="eliminarFechaSeguimientoTrabajo('${escapeHtml(t.id)}')">Eliminar</button>
              </div>
            </div>
          </div>`;
        })
        .join('')}
    </div>
  `;
}

function renderInicio() {
  buildDayCarousel();
  renderFullCalendarGrid();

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
  renderSeguimientosDia();
}

function renderCitasDia() {
  const cont = document.getElementById('listaCitasDia');
  if (!cont) return;

  const citasVisibles = filtrarCitasNoEliminadas(state.citas);
  const citasDia = citasVisibles
    .filter((c) => c.fecha === state.selectedDate)
    .sort((a, b) => (a.hora_inicio || '').localeCompare(b.hora_inicio || ''));

  if (!citasDia.length) {
    cont.innerHTML = '<p class="item-meta">No hay citas para esta fecha.</p>';
    return;
  }

  cont.innerHTML = citasDia
    .map((c) => {
      const citaIdClean = normalizarId(c.id);
      const yaInicio = citaYaInicio(c);
      const trabajoVinculado = state.trabajos.find((t) => normalizarId(t.cita_id) === citaIdClean);
      const trabajoCargado = Boolean(trabajoVinculado);
      const syncOk = c.estado_sincronizacion === 'sincronizado';
      const alertasTxt =
        Array.isArray(c.alertas_horas) && c.alertas_horas.length
          ? `Alertas: ${c.alertas_horas.join('h, ')}h`
          : '';

      const trabajoDetalleHtml = trabajoVinculado
        ? `<div style="margin-top:8px; padding:8px 10px; background:#f8fafc; border-radius:8px; border:1px solid #e2e8f0;">
            <div class="item-meta" style="font-weight:700; color:#0f172a;">Trabajo registrado (${escapeHtml(trabajoVinculado.tipo_trabajo || '')})</div>
            ${renderListadoRegistrosHtml(trabajoVinculado.hallazgos_detalles)}
            ${
              trabajoVinculado.insumos
                ? `<div class="item-meta" style="margin-top:4px;">Insumos: ${escapeHtml(trabajoVinculado.insumos)}</div>`
                : ''
            }
            ${
              trabajoVinculado.recordatorio_seguimiento
                ? `<div class="item-meta" style="margin-top:4px; display:flex; align
