const cookieRead = (key, fallback = null) => {
  const match = document.cookie.split('; ').find(entry => entry.startsWith(`${encodeURIComponent(key)}=`));
  if (!match) return fallback;
  try { return decodeURIComponent(match.slice(match.indexOf('=') + 1)); } catch { return fallback; }
};

const cookieWrite = (key, value) => {
  try {
    document.cookie = `${encodeURIComponent(key)}=${encodeURIComponent(value)}; path=/; max-age=31536000; SameSite=Lax`;
    return true;
  } catch { return false; }
};

const storageRead = (key, fallback = null) => {
  try { const value = localStorage.getItem(key); if (value !== null) return value; } catch {}
  try { const value = sessionStorage.getItem(key); if (value !== null) return value; } catch {}
  try {
    const cache = JSON.parse(window.name || '{}');
    if (Object.prototype.hasOwnProperty.call(cache, key)) return cache[key];
  } catch {}
  return cookieRead(key, fallback);
};

const storageWrite = (key, value) => {
  let saved = false;
  try { localStorage.setItem(key, value); saved = true; } catch {}
  try { sessionStorage.setItem(key, value); saved = true; } catch {}
  try {
    const cache = JSON.parse(window.name || '{}');
    cache[key] = value;
    window.name = JSON.stringify(cache);
    saved = true;
  } catch {}
  if (key === 'solarUser') cookieWrite(key, value);
  return saved || Boolean(cookieRead(key));
};

const storageRemove = (key) => {
  try { localStorage.removeItem(key); } catch {}
  try { sessionStorage.removeItem(key); } catch {}
};

const storageParse = (key, fallback = null) => {
  try {
    const value = storageRead(key);
    return value ? JSON.parse(value) : fallback;
  } catch { return fallback; }
};

const user = storageParse('solarUser');
if (!user) location.href = 'auth.html?mode=login';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const storageKey = 'solarDashboardState';

const seedHistory = [
  { type: 'alert', title: 'Índice UV muy alto', meta: 'Hoy · 12:05 PM · Exposición directa', risk: 'Riesgo', action: 'Busca sombra y detén la actividad si persiste.' },
  { type: 'alert', title: 'Recuerda hidratarte', meta: 'Ayer · 10:30 AM · Jornada exigente', risk: 'Precaución', action: 'Toma agua antes de continuar.' },
  { type: 'alert', title: 'Condiciones favorables', meta: 'Lun · 8:10 AM · Riesgo bajo', risk: 'Normal', action: 'Puedes continuar con protección.' },
  { type: 'alert', title: 'Riesgo de calor alto', meta: 'Dom · 2:18 PM · Temperatura elevada', risk: 'Riesgo', action: 'Reduce el esfuerzo y busca un lugar fresco.' }
];

const savedValue = storageParse(storageKey);
const saved = savedValue && typeof savedValue === 'object' && !Array.isArray(savedValue) ? savedValue : {};

const state = {
  user: { name: 'Usuario Solar', email: 'demo@solar.app', segment: 'Usuario general' },
  connected: true,
  running: false,
  paused: false,
  seconds: 0,
  measuredSeconds: 0,
  pauses: 0,
  uv: 7,
  lastMeasurement: Date.now(),
  environment: { temp: 31, humidity: 66 },
  physiology: { heart: 88, body: 36.9 },
  history: seedHistory,
  sessions: [],
  recommendations: [],
  ...saved
};

state.user = {
  name: 'Usuario Solar',
  email: 'demo@solar.app',
  segment: 'Usuario general',
  ...(user || {}),
  ...(state.user || {})
};
state.environment = { temp: 31, humidity: 66, ...(state.environment || {}) };
state.physiology = { heart: 88, body: 36.9, ...(state.physiology || {}) };
state.history = Array.isArray(state.history) ? state.history : [];
state.sessions = Array.isArray(state.sessions) ? state.sessions : [];
state.recommendations = Array.isArray(state.recommendations) ? state.recommendations : [];
state.sessionSamples = Array.isArray(state.sessionSamples) ? state.sessionSamples : [];
state.sessionNoReadSeconds = Number(state.sessionNoReadSeconds || 0);
state.sessionAlertStart = Number(state.sessionAlertStart || 0);

const refs = {
  userName: $('[data-user-name]'),
  userFirst: $('[data-user-first]'),
  initials: $('[data-user-initials]'),
  pageTitle: $('[data-page-title]'),
  session: $('[data-session-time]'),
  sessionLarge: $('[data-session-time-large]'),
  measured: $('[data-measured-time]'),
  pauses: $('[data-pauses]'),
  status: $('[data-training-status]'),
  progress: $('[data-exposure-progress]'),
  note: $('[data-session-note]'),
  end: $('[data-end-training]'),
  pause: $('[data-pause-training]'),
  connectionToggle: $('[data-connection-toggle]'),
  connectionTitle: $('[data-connection-title]'),
  connectionCopy: $('[data-connection-copy]'),
  lastMeasurement: $('[data-last-measurement]'),
  uv: $('[data-uv-value]'),
  risk: $('[data-risk-label]'),
  gauge: $('[data-gauge]'),
  live: $('[data-live-status]'),
  actionTitle: $('[data-action-title]'),
  actionCopy: $('[data-action-copy]'),
  priority: $('[data-action-priority]'),
  historyList: $('[data-history-list]'),
  alertCount: $('[data-alert-count]'),
  toastStack: $('[data-toast-stack]'),
  modal: $('[data-modal]'),
  modalTitle: $('[data-modal-title]'),
  modalCopy: $('[data-modal-copy]'),
  modalConfirm: $('[data-modal-confirm]')
};

const syncUserUI = () => {
  const name = state.user?.name || 'Usuario Solar';
  if (refs.userName) refs.userName.textContent = name;
  if (refs.userFirst) refs.userFirst.textContent = name.split(' ')[0];
  if (refs.initials) refs.initials.textContent = name.split(' ').map(word => word[0]).join('').slice(0, 2).toUpperCase();
};
syncUserUI();

const save = () => storageWrite(storageKey, JSON.stringify({ ...state }));
const formatTime = seconds => [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
const riskFor = uv => uv >= 8 ? 'Riesgo' : uv >= 4 ? 'Precaución' : 'Normal';

const showToast = (title, copy, icon = '☀', action) => {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<strong>${icon}</strong><span><b>${title}</b><small>${copy}</small>${action ? `<button class="toast-action">${action.label}</button>` : ''}</span>`;
  if (action) {
    $('.toast-action', toast).addEventListener('click', () => {
      action.run();
      toast.remove();
    });
  }
  refs.toastStack?.append(toast);
  setTimeout(() => toast.remove(), 6200);
};

const isFresh = () => state.connected && Date.now() - state.lastMeasurement < 90000;

const updateTimer = () => {
  const formatted = formatTime(state.seconds);
  const measured = formatTime(state.measuredSeconds);
  $$('[data-session-time]').forEach(el => el.textContent = formatted);
  $$('[data-session-time-large]').forEach(el => el.textContent = formatted);
  $$('[data-measured-time]').forEach(el => el.textContent = measured);
  $$('[data-pauses]').forEach(el => el.textContent = state.pauses);
  $$('[data-exposure-progress]').forEach(el => el.style.width = `${Math.min(94, 12 + state.measuredSeconds / 18)}%`);
};

const renderRisk = () => {
  if (!isFresh()) {
    refs.uv.textContent = '--';
    refs.risk.textContent = 'Estado no disponible';
    refs.live.innerHTML = '<i></i> Sin datos';
    refs.actionTitle.textContent = 'Conecta tu Solar Watch';
    refs.actionCopy.textContent = 'No atribuiremos una recomendación a un riesgo sin mediciones vigentes.';
    refs.priority.textContent = 'Prioridad: datos insuficientes';
    refs.gauge.style.background = 'conic-gradient(#dfe3df 0 100%)';
    return;
  }
  const risk = riskFor(state.uv);
  refs.uv.textContent = state.uv;
  refs.risk.textContent = risk;
  refs.live.innerHTML = '<i></i> En vivo';
  refs.gauge.style.background = `conic-gradient(${risk === 'Riesgo' ? '#e87855' : risk === 'Precaución' ? '#ffc247' : '#78bd78'} 0 ${Math.min(92, state.uv * 9)}%,#f0eee9 ${Math.min(92, state.uv * 9)}% 100%)`;
  const copy = {
    Normal: ['Continúa con protección', 'Mantén tu protección solar y disfruta el recorrido.', 'Prioridad: baja'],
    Precaución: ['Reduce el ritmo y busca sombra', 'La exposición está aumentando. Haz una pausa preventiva.', 'Prioridad: preventiva'],
    Riesgo: ['Detén la actividad y busca un lugar seguro', 'El riesgo es alto. Detén el esfuerzo, hidrátate y avisa si estás solo.', 'Prioridad: urgente']
  }[risk];
  refs.actionTitle.textContent = copy[0];
  refs.actionCopy.textContent = copy[1];
  refs.priority.textContent = copy[2];
};

const updateMetrics = () => {
  const available = isFresh();
  $('[data-ambient-temp]').textContent = available ? `${state.environment.temp} °C` : '--';
  $('[data-ambient-status]').textContent = available ? `Soleado · Sensación ${Math.round(state.environment.temp + 2)}°` : 'Estado no disponible';
  $('[data-humidity]').textContent = available ? `${state.environment.humidity}%` : '--';
  $('[data-heart-rate]').innerHTML = available ? `${state.physiology.heart} <small>BPM</small>` : '-- <small>BPM</small>';
  $('[data-body-temp]').textContent = available ? `${state.physiology.body.toFixed(1)} °C` : '--';
  $('[data-heart-status]').textContent = available ? 'Dentro de tu rango habitual' : 'Sin mediciones recientes';
  $('[data-body-status]').textContent = available ? 'Medición reciente' : 'Estado no disponible';
  refs.lastMeasurement.textContent = available
    ? `Última medición: ${new Date(state.lastMeasurement).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}`
    : 'Última medición: no disponible';
  renderRisk();
};

const renderBars = () => {
  const bars = $('[data-bars]');
  if (!bars) return;
  if (!state.history.length) {
    bars.innerHTML = '<div class="empty-state"><strong>Sin picos todavía</strong><span>Inicia un entrenamiento para generar datos.</span></div>';
    return;
  }
  const values = [48, 62, 88, 54, 72, 40, 78].map((v, i) => Math.min(96, v + (state.sessions.length * 3) + (i === 0 && state.uv >= 8 ? 12 : 0)));
  bars.innerHTML = values.map((height, index) => `<div class="bar-wrap"><div class="bar ${height > 80 ? 'critical' : ''}" style="--height:${height}%"></div><small>${['L', 'M', 'X', 'J', 'V', 'S', 'D'][index]}</small></div>`).join('');
};

const openHistory = index => {
  const item = state.history[index];
  if (!item) return;
  refs.modalTitle.textContent = item.title;
  refs.modalCopy.textContent = `${item.risk}. ${item.action || 'No hay recomendación registrada.'} ${item.meta}.`;
  refs.modalConfirm.textContent = 'Cerrar detalle';
  refs.modalConfirm.onclick = () => refs.modal.hidden = true;
  refs.modal.hidden = false;
};

const renderHistory = () => {
  refs.historyList.innerHTML = state.history.length
    ? state.history.map((item, index) => `<button class="history-item" data-history-index="${index}"><span><strong>${item.title}</strong><small>${item.meta}</small></span><span class="risk ${item.risk === 'Precaución' ? 'warn' : item.risk === 'Normal' ? 'normal' : ''}">${item.risk}</span></button>`).join('')
    : '<div class="empty-state"><strong>No hay eventos registrados</strong><span>Cuando Solar detecte una alerta o finalices una sesión aparecerá aquí.</span></div>';
  refs.alertCount.textContent = `${state.history.length} registros`;
  renderBars();
  $$('[data-history-index]').forEach(item => item.addEventListener('click', () => openHistory(Number(item.dataset.historyIndex))));
};

const updateTrainingUI = () => {
  refs.status.textContent = !state.running ? 'En espera' : state.paused ? 'En pausa' : 'En curso';
  refs.status.style.color = state.paused ? '#9b6a21' : state.running ? '#56855a' : '';
  refs.note.textContent = !state.running
    ? (state.seconds ? `Sesión de ${formatTime(state.seconds)} guardada.` : 'Inicia un entrenamiento para comenzar.')
    : state.paused
      ? 'Pausa preventiva activa. Reanuda cuando estés en un lugar seguro.'
      : 'Monitoreo activo en esta jornada.';
  $$('[data-end-training]').forEach(button => button.disabled = !state.running);
  $$('[data-pause-training]').forEach(button => {
    button.disabled = !state.running;
    button.textContent = state.paused ? 'Reanudar' : 'Pausar';
  });
};

const renderRecommendations = () => {
  const list = $('[data-recommendations-history]');
  const count = $('[data-recommendation-count]');
  if (!list) return;
  const items = state.recommendations || [];
  if (count) count.textContent = `${items.length} registro${items.length === 1 ? '' : 's'}`;
  list.innerHTML = items.length
    ? items.slice(0, 12).map((item, index) => `<button class="history-item recommendation-history-item" type="button" data-recommendation-index="${index}"><span><strong>${item.title}</strong><small>${item.meta} · ${item.status}</small></span><span class="risk ${item.status === 'Confirmada' ? 'normal' : 'warn'}">${item.status}</span></button>`).join('')
    : '<div class="empty-state"><strong>Aún no hay recomendaciones guardadas</strong><span>Solar guardará aquí las pausas, avisos de sombra y acciones que genere durante el seguimiento.</span></div>';
};

const saveRecommendation = (title, status = 'Pendiente', action = '') => {
  const item = {
    type: 'recommendation',
    title,
    meta: `Hoy · ${new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })} · Índice UV ${state.uv}`,
    status,
    action: action || 'Revisa la recomendación y actúa según tu entorno.',
    risk: riskFor(state.uv)
  };
  state.recommendations = Array.isArray(state.recommendations) ? state.recommendations : [];
  const duplicate = state.recommendations[0];
  if (!duplicate || duplicate.title !== item.title || duplicate.status !== item.status) {
    state.recommendations.unshift(item);
    save();
    renderRecommendations();
  }
};

const openPause = () => {
  const title = state.uv >= 8 ? 'Detén la actividad y busca sombra.' : 'Reduce el ritmo y busca sombra';
  const action = state.uv >= 8
    ? 'Detén el esfuerzo, busca un lugar seguro y bebe agua.'
    : 'Haz una pausa preventiva, hidrátate y evita la exposición directa.';
  saveRecommendation(title, 'Pendiente', action);
  refs.modalTitle.textContent = state.uv >= 8 ? 'Detén la actividad.' : 'Haz una pausa preventiva.';
  refs.modalCopy.textContent = state.uv >= 8
    ? 'El nivel es Riesgo. Detén el esfuerzo y busca un lugar seguro antes de continuar.'
    : 'Busca sombra, modera el ritmo e hidrátate antes de continuar.';
  refs.modalConfirm.textContent = 'Confirmar pausa';
  refs.modalConfirm.onclick = () => {
    state.paused = true;
    state.pauses++;
    saveRecommendation(title, 'Confirmada', action);
    save();
    updateTimer();
    refs.modal.hidden = true;
    updateTrainingUI();
    showToast('Pausa confirmada', 'El tiempo medido queda separado del tiempo total de sesión.', '✓');
  };
  refs.modal.hidden = false;
};

const startTraining = () => {
  if (state.running && !state.paused) return;
  state.running = true;
  state.paused = false;
  state.lastMeasurement = Date.now();
  save();
  updateTrainingUI();
  updateMetrics();
  showToast('Entrenamiento iniciado', 'Solar registrará exposición, ambiente y pausas.', '▶');
};

const renderPeaks = () => {
  const list = $('[data-dashboard-sessions]');
  const count = $('[data-session-count]');
  const bars = $('[data-bars-peaks]');
  if (!list) return;
  const sessions = state.sessions || [];
  if (count) count.textContent = `${sessions.length} sesión${sessions.length === 1 ? '' : 'es'}`;
  list.innerHTML = sessions.length
    ? sessions.map((session, index) => `<div class="history-item" data-session-index="${index}"><span><strong>${session.title || 'Sesión finalizada'}</strong><small>${session.meta || 'Sin detalle de duración'}</small></span><span class="risk ${session.risk === 'Precaución' ? 'warn' : session.risk === 'Normal' ? 'normal' : ''}">${session.risk || 'Normal'}</span></div>`).join('')
    : '<div class="empty-state"><strong>Aún no hay picos registrados</strong><span>Finaliza una sesión para guardar su exposición y consultar el resumen aquí.</span></div>';
  if (bars) {
    const values = [0, 0, 0, 0, 0, 0, 0];
    sessions.slice(0, 7).forEach((session, index) => {
      values[6 - index] = Math.min(96, 24 + Number(session.peakUv || state.uv || 1) * 7);
    });
    bars.innerHTML = values.map((height, index) => `<div class="bar-wrap"><div class="bar ${height >= 80 ? 'critical' : ''}" style="height:${Math.max(10, (height || 4) * 2)}px"></div><small>${['L', 'M', 'X', 'J', 'V', 'S', 'D'][index]}</small></div>`).join('');
  }
};

const endTraining = () => {
  if (!state.running) return;
  const session = {
    type: 'session',
    title: 'Sesión de campo finalizada',
    meta: `Hoy · ${formatTime(state.seconds)} · ${state.measuredSeconds} s medidos`,
    risk: riskFor(state.uv),
    peakUv: state.uv,
    action: `Duración total ${formatTime(state.seconds)} con ${state.pauses} pausa(s).`
  };
  state.sessions.unshift(session);
  state.history.unshift(session);
  state.running = false;
  state.paused = false;
  state.seconds = 0;
  state.measuredSeconds = 0;
  state.pauses = 0;
  state.lastMeasurement = Date.now();
  save();
  updateTimer();
  updateTrainingUI();
  renderHistory();
  renderPeaks();
  showToast('Seguimiento finalizado', 'La sesión quedó guardada en el historial y el contador se reinició.', '✓');
};

const dashboardAlerts = () => Array.isArray(state.history) ? state.history.filter(item => item && item.type === 'alert') : [];

const renderDashboardAlerts = () => {
  const list = $('[data-dashboard-alerts]');
  if (!list) return;
  const alerts = dashboardAlerts();
  list.innerHTML = alerts.length
    ? alerts.slice(0, 12).map((item, index) => `<button class="history-item" type="button" data-dashboard-alert-index="${index}" aria-label="Abrir alerta: ${item.title}"><span><strong>${item.title}</strong><small>${item.meta || 'Ahora · Exposición monitorizada'}</small></span><span class="risk ${item.risk === 'Precaución' ? 'warn' : item.risk === 'Normal' ? 'normal' : ''}">${item.risk || 'Normal'}</span></button>`).join('')
    : '<div class="empty-state"><strong>No hay alertas recientes</strong><span>Las nuevas alertas aparecerán aquí.</span></div>';
  $$('[data-alert-count]').forEach(el => el.textContent = `${alerts.length} alerta${alerts.length === 1 ? '' : 's'}`);
  decorateAlertDays();
};

const saveDashboardAlert = (alert, notify = true) => {
  state.history.unshift({ ...alert, type: 'alert' });
  save();
  renderDashboardAlerts();
  renderHistory();
  if (notify) showToast('Alerta guardada', 'La alerta quedó registrada en Alertas y avisos.', '⚠');
};

const addDashboardAlert = () => {
  const risk = riskFor(state.uv);
  saveDashboardAlert({
    title: risk === 'Riesgo' ? 'Riesgo de exposición elevado' : 'Aviso preventivo de exposición',
    meta: `Ahora · Índice UV ${state.uv}`,
    risk,
    action: risk === 'Riesgo' ? 'Detén la actividad y busca sombra.' : 'Hidrátate y toma una pausa preventiva.'
  });
};

let lastAutomaticAlertRisk = null;
const recordAutomaticAlert = () => {
  const risk = riskFor(state.uv);
  if (risk === 'Normal' || risk === lastAutomaticAlertRisk) return;
  lastAutomaticAlertRisk = risk;
  saveDashboardAlert({
    title: risk === 'Riesgo' ? 'Riesgo de exposición elevado' : 'Aviso preventivo de exposición',
    meta: `Ahora · Índice UV ${state.uv}`,
    risk,
    action: risk === 'Riesgo' ? 'Detén la actividad y busca un lugar seguro.' : 'Hidrátate y toma una pausa preventiva.'
  }, false);
};

const renderMonitor = () => {
  const { temp, humidity } = state.environment;
  const { heart, body } = state.physiology;
  const score = (temp - 24) * 3 + (humidity - 50) * 0.4 + (heart - 75) * 0.45 + (body - 36.6) * 25;
  const level = temp >= 34 || heart >= 140 || score >= 58 ? 'Riesgo' : temp >= 29 || heart >= 110 || score >= 28 ? 'Preventivo' : 'Normal';
  const action = {
    Riesgo: 'Detén la actividad, busca sombra fresca y bebe agua.',
    Preventivo: 'Hidrátate, modera el ritmo y busca sombra periódicamente.',
    Normal: 'Condiciones estables. Mantén tu hidratación habitual.'
  }[level];
  const set = (s, v) => { const e = $(s); if (e) e.textContent = v; };
  set('[data-monitor-temp]', `${temp} °C`);
  set('[data-monitor-humidity]', `${humidity}%`);
  set('[data-monitor-heart]', `${heart} lpm`);
  set('[data-monitor-body]', `${body.toFixed(1)} °C`);
  set('[data-monitor-risk]', level);
  set('[data-monitor-result]', level);
  set('[data-monitor-action]', action);
  set('[data-monitor-reason]', state.connected ? 'Evaluación disponible con datos vigentes.' : 'Conecta tu Solar Watch para recuperar lecturas.');
  const riskEl = $('[data-monitor-risk]');
  if (riskEl) riskEl.className = `risk ${level === 'Preventivo' ? 'warn' : level === 'Normal' ? 'normal' : ''}`;
  $$('[data-monitor-slider]').forEach(input => {
    const key = input.dataset.monitorSlider;
    input.value = key === 'temp' ? temp : key === 'humidity' ? humidity : key === 'heart' ? heart : body;
    input.oninput = () => {
      const value = Number(input.value);
      if (key === 'temp') state.environment.temp = value;
      if (key === 'humidity') state.environment.humidity = value;
      if (key === 'heart') state.physiology.heart = value;
      if (key === 'body') state.physiology.body = value;
      save();
      renderMonitor();
    };
  });
};

const tick = () => {
  if (state.running && !state.paused) {
    state.seconds++;
    if (state.connected) {
      state.measuredSeconds++;
      state.lastMeasurement = Date.now();
    }
    updateTimer();
    if ($('[data-view="monitor"]')?.classList.contains('is-active')) renderMonitor();

    if (state.seconds === 18 && storageRead('solarHydrationEnabled') !== 'false') {
      saveRecommendation(
        'Hidratación recomendada',
        'Pendiente',
        'Llevas un buen ritmo. Toma agua antes de continuar.'
      );
      showToast(
        'Hidratación recomendada',
        'Llevas un buen ritmo. Toma agua antes de continuar.',
        '💧',
        {
          label: 'Confirmar',
          run: () => {
            saveRecommendation('Hidratación recomendada', 'Confirmada', 'Toma agua antes de continuar.');
            showToast('Hidratación registrada', 'No repetiremos este aviso de inmediato.', '✓');
          }
        }
      );
    }

    if (state.seconds % 15 === 0 && state.connected) {
      state.uv = Math.max(1, Math.min(10, state.uv + (Math.random() > 0.55 ? 1 : -1)));
      state.environment.temp = Math.round((25.5 + state.uv * 0.65 + (Math.random() - 0.5) * 0.8) * 10) / 10;
      state.environment.humidity = Math.max(35, Math.min(85, Math.round(66 - state.uv * 1.8 + (Math.random() - 0.5) * 4)));
      state.physiology.heart = Math.max(70, Math.min(155, Math.round(78 + state.seconds / 10 + state.uv * 2 + (Math.random() - 0.5) * 8)));
      state.physiology.body = Math.round((36.5 + state.uv * 0.025 + (Math.random() - 0.5) * 0.04) * 10) / 10;
      updateMetrics();
      if ($('[data-view="monitor"]')?.classList.contains('is-active')) renderMonitor();
      if (state.uv >= 8) showToast('Riesgo crítico', 'Detén la actividad y busca un lugar seguro.', '⚠');
      recordAutomaticAlert();
    }
  }
  save();
};
setInterval(tick, 1000);

const setView = view => {
  $$('.dashboard-view').forEach(section => section.classList.toggle('is-active', section.dataset.view === view));
  $$('[data-view-target]').forEach(button => button.classList.toggle('is-active', button.dataset.viewTarget === view));
  const titles = {
    overview: 'Tu día bajo control.',
    monitor: 'Monitoreo Solar.',
    alerts: 'Alertas y avisos.',
    recommendations: 'Recomendaciones Solar.',
    peaks: 'Historial y picos.',
    wearable: 'Solar Watch.',
    sessions: 'Sesiones activas.',
    contacts: 'Contactos y ayuda.',
    profile: 'Perfil y ajustes.',
    history: 'Tu historial de exposición.',
    health: 'Entiende cómo responde tu cuerpo.',
    settings: 'Configura quién te acompaña.'
  };
  if (refs.pageTitle) refs.pageTitle.textContent = titles[view] || titles.overview;
  if (view === 'monitor') renderMonitor();
  if (view === 'peaks') renderPeaks();
  if (view === 'recommendations') renderRecommendations();
  $('.dashboard-sidebar')?.classList.remove('is-open');
};

$$('[data-view-target]').forEach(button => button.addEventListener('click', () => setView(button.dataset.viewTarget)));
$('[data-monitor-sync]')?.addEventListener('click', () => {
  state.connected = true;
  state.lastMeasurement = Date.now();
  save();
  syncConnectionUI();
  renderMonitor();
  showToast('Lecturas sincronizadas', 'El Solar Watch volvió a enviar datos vigentes.', '↻');
});
$('[data-sidebar-toggle]')?.addEventListener('click', () => $('.dashboard-sidebar')?.classList.toggle('is-open'));
$('[data-logout]')?.addEventListener('click', () => {
  storageRemove('solarUser');
  location.href = 'index.html';
});

const syncConnectionUI = () => {
  if (refs.connectionToggle) {
    refs.connectionToggle.classList.toggle('is-online', state.connected);
    refs.connectionToggle.innerHTML = `<span></span> ${state.connected ? 'En línea' : 'Desconectado'}`;
  }
  if (refs.connectionTitle) {
    refs.connectionTitle.textContent = state.connected ? 'Conectado y sincronizado' : 'Estado no disponible';
  }
  if (refs.connectionCopy) {
    refs.connectionCopy.textContent = state.connected
      ? 'Datos recientes disponibles desde tu Solar Watch.'
      : 'No ingresan nuevas lecturas. Conecta tu Solar Watch para reanudar.';
  }
  $$('[data-device-toggle]').forEach(button => {
    button.textContent = state.connected ? 'Desconectar dispositivo' : 'Conectar dispositivo';
  });
};

const toggleConnection = () => {
  state.connected = !state.connected;
  if (state.connected) state.lastMeasurement = Date.now();
  save();
  updateMetrics();
  syncConnectionUI();
  renderWearable();
  showToast(
    state.connected ? 'Dispositivo conectado' : 'Wearable desconectado',
    state.connected
      ? 'Las mediciones recientes vuelven a estar disponibles.'
      : 'El estado queda como no disponible hasta recuperar conexión.',
    '⌚'
  );
};

$$('[data-connection-toggle],[data-device-toggle]').forEach(button => button.addEventListener('click', toggleConnection));

$('[data-refresh]')?.addEventListener('click', () => {
  if (!state.connected) {
    showToast('Estado no disponible', 'Conecta tu Solar Watch para obtener nuevas mediciones.', '⌚');
    return;
  }
  state.lastMeasurement = Date.now();
  state.uv = Math.max(1, Math.min(10, state.uv + (Math.random() > 0.55 ? 1 : -1)));
  save();
  updateMetrics();
  showToast('Datos actualizados', 'El Solar Watch sincronizó una nueva lectura.', '↻');
});

$('[data-confirm-pause]')?.addEventListener('click', openPause);
$$('[data-pause-training]').forEach(button => button.addEventListener('click', () => {
  if (state.paused) {
    state.paused = false;
    save();
    updateTrainingUI();
    showToast('Seguimiento reanudado', 'La medición continúa desde este momento.', '▶');
  } else {
    openPause();
  }
}));
$$('[data-end-training]').forEach(button => button.addEventListener('click', endTraining));
$$('[data-start-training]').forEach(button => button.addEventListener('click', startTraining));
$('[data-modal-close]')?.addEventListener('click', () => refs.modal.hidden = true);
refs.modal?.addEventListener('click', event => { if (event.target === refs.modal) refs.modal.hidden = true; });

$$('[data-permission-toggle],[data-hydration-toggle]').forEach(toggle => toggle.addEventListener('click', () => {
  const isPermission = toggle.matches('[data-permission-toggle]');
  const enabled = !toggle.classList.contains('is-on');
  const selector = isPermission ? '[data-permission-toggle]' : '[data-hydration-toggle]';
  $$(selector).forEach(el => {
    el.classList.toggle('is-on', enabled);
    el.setAttribute('aria-pressed', String(enabled));
  });
  storageWrite(isPermission ? 'solarEscalationEnabled' : 'solarHydrationEnabled', String(enabled));
  showToast(
    enabled ? 'Permiso activado' : 'Permiso retirado',
    isPermission
      ? (enabled ? 'Solar podrá avisar al contacto autorizado.' : 'Solar no escalará avisos a terceros.')
      : (enabled ? 'Recibirás recordatorios de hidratación.' : 'No recibirás recordatorios automáticos.'),
    '⚙'
  );
}));

$$('[data-trusted-form]').forEach(formEl => {
  formEl.addEventListener('submit', event => {
    event.preventDefault();
    const feedback = $('[data-trusted-feedback]', formEl);
    const contact = Object.fromEntries(new FormData(formEl));
    if (!contact.trustedName || contact.trustedName.trim().length < 2) {
      if (feedback) feedback.textContent = 'Escribe un nombre válido.';
      return;
    }
    if (!/^\+?[0-9 ()-]{7,}$/.test(contact.trustedPhone)) {
      if (feedback) feedback.textContent = 'Revisa el teléfono del contacto.';
      return;
    }
    storageWrite('solarTrustedContact', JSON.stringify({
      ...contact,
      authorized: $('[data-permission-toggle]')?.classList.contains('is-on')
    }));
    $$('[data-trusted-form]').forEach(otherForm => {
      otherForm.elements.trustedName.value = contact.trustedName;
      otherForm.elements.trustedPhone.value = contact.trustedPhone;
    });
    if (feedback) feedback.textContent = 'Contacto validado y guardado correctamente.';
    showToast('Contacto actualizado', 'Se guardará información solo con autorización activa.', '✓');
  });
});

$('[data-measurements]')?.addEventListener('click', () => {
  const panel = $('[data-measurements-panel]');
  if (panel) panel.hidden = !panel.hidden;
});

$('[data-clear-history]')?.addEventListener('click', () => {
  state.history = [];
  state.sessions = [];
  save();
  renderHistory();
  renderDashboardAlerts();
  renderPeaks();
  showToast('Historial vacío', 'No hay eventos visibles. Los nuevos registros aparecerán aquí.', '◷');
});

const savedContact = storageParse('solarTrustedContact');
if (savedContact) {
  $$('[data-trusted-form]').forEach(formEl => {
    formEl.elements.trustedName.value = savedContact.trustedName || '';
    formEl.elements.trustedPhone.value = savedContact.trustedPhone || '';
  });
}

if (storageRead('solarEscalationEnabled') === 'false') {
  $$('[data-permission-toggle]').forEach(el => {
    el.classList.remove('is-on');
    el.setAttribute('aria-pressed', 'false');
  });
}
if (storageRead('solarHydrationEnabled') === 'false') {
  $$('[data-hydration-toggle]').forEach(el => {
    el.classList.remove('is-on');
    el.setAttribute('aria-pressed', 'false');
  });
}

$('[data-confirm-hydration]')?.addEventListener('click', () => {
  saveRecommendation('Hidrátate antes de continuar', 'Confirmada', 'Toma agua en pequeños sorbos antes de retomar la exposición.');
  showToast('Hidratación registrada', 'La recomendación quedó guardada en Recomendaciones.', '✓');
});

$('[data-simulate-dashboard-alert]')?.addEventListener('click', addDashboardAlert);

document.addEventListener('click', event => {
  const alertTrigger = event.target.closest('[data-dashboard-alert-index]');
  if (alertTrigger) {
    const alert = dashboardAlerts()[Number(alertTrigger.dataset.dashboardAlertIndex)];
    if (!alert) return;
    refs.modalTitle.textContent = alert.title;
    refs.modalCopy.textContent = `Nivel: ${alert.risk || 'Normal'}. ${alert.action || 'No hay recomendación registrada.'} ${alert.meta || ''}`.trim();
    refs.modalConfirm.textContent = 'Cerrar detalle';
    refs.modalConfirm.onclick = () => refs.modal.hidden = true;
    refs.modal.hidden = false;
    return;
  }

  const recTrigger = event.target.closest('[data-recommendation-index]');
  if (recTrigger) {
    const item = (state.recommendations || [])[Number(recTrigger.dataset.recommendationIndex)];
    if (!item) return;
    refs.modalTitle.textContent = item.title;
    refs.modalCopy.textContent = `${item.status}. ${item.action} ${item.meta}`;
    refs.modalConfirm.textContent = 'Cerrar detalle';
    refs.modalConfirm.onclick = () => refs.modal.hidden = true;
    refs.modal.hidden = false;
    return;
  }

  const sessionRow = event.target.closest('[data-session-index]');
  if (sessionRow) {
    const session = (state.sessions || [])[Number(sessionRow.dataset.sessionIndex)];
    if (!session) return;
    const samples = session.samples || [];
    const timeline = samples.length
      ? `
        <div class="session-timeline-box">
          <div class="session-timeline-head">
            <strong>Evolución del Índice UV</strong>
            <small>Muestras cada 5 s</small>
          </div>
          <div class="session-timeline">
            ${samples.map(sample => `
              <div class="session-bar-col" title="${sample.time} · UV ${sample.uv}">
                <span class="session-bar-uv">UV ${sample.uv}</span>
                <i class="${Number(sample.uv) >= 8 ? 'is-high' : ''}" style="height:${Math.max(16, Number(sample.uv || 1) * 9)}px"></i>
                <small>${sample.time.slice(3)}</small>
              </div>
            `).join('')}
          </div>
        </div>
      `
      : '<p style="margin-top:12px;">No hubo muestras suficientes para dibujar la evolución UV.</p>';
    refs.modalTitle.textContent = session.title || 'Detalle de sesión';
    refs.modalCopy.innerHTML = `<strong>Nivel:</strong> ${session.risk || 'Normal'}<br><strong>Alertas:</strong> ${session.alertCount || 0}<br><strong>Tiempo sin medición:</strong> ${session.noReadSeconds || 0} s<br><strong>Recomendación:</strong> ${session.action || 'Sin recomendación registrada.'}${timeline}`;
    refs.modalConfirm.textContent = 'Cerrar detalle';
    refs.modalConfirm.onclick = () => refs.modal.hidden = true;
    refs.modal.hidden = false;
  }
});

$$('[data-recommendation-action]').forEach(button => button.addEventListener('click', () => {
  const status = button.dataset.recommendationAction === 'confirmada' ? 'Confirmada' : 'Pospuesta';
  const title = $('[data-dashboard-recommendation]')?.textContent?.trim() || 'Recomendación Solar';
  const action = status === 'Confirmada' ? 'Acción aceptada por el usuario.' : 'Se recordará para revisarla después.';
  saveRecommendation(title, status, action);
  showToast(
    status === 'Confirmada' ? 'Recomendación registrada' : 'Recomendación guardada',
    'Puedes consultarla posteriormente en este apartado.',
    '✓'
  );
}));

const renderWearable = () => {
  const fresh = isFresh();
  const connected = state.connected;
  const updated = fresh ? new Date(state.lastMeasurement).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }) : 'Sin datos vigentes';
  const set = (selector, value) => $$(`[data-${selector}]`).forEach(el => el.textContent = value);
  set('dashboard-watch-status', connected ? (fresh ? 'Conectado y sincronizado' : 'Lecturas desactualizadas') : 'Desconectado');
  set('dashboard-watch-copy', connected ? (fresh ? 'Tu Solar Watch está enviando lecturas en tiempo real.' : 'La última medición dejó de ser fiable. Sincroniza el dispositivo para actualizarla.') : 'Conecta tu Solar Watch para recibir nuevas lecturas.');
  set('dashboard-watch-updated', `Última medición: ${updated}`);
  set('dashboard-watch-badge', connected ? (fresh ? 'En línea' : 'Revisar lectura') : 'Desconectado');
  set('wearable-connection', connected ? (fresh ? 'Conectado' : 'Desactualizado') : 'Desconectado');
  set('wearable-reading', updated);
  set('wearable-reading-copy', fresh ? 'Datos vigentes' : 'Actualiza para recuperar datos');
  set('wearable-sync-status', connected ? (fresh ? 'Activa' : 'Requiere sincronización') : 'Pausada');
  $$('[data-wearable-dot]').forEach(el => el.style.background = connected && fresh ? '#68bd68' : '#e39a39');
};

$('[data-dashboard-sync]')?.addEventListener('click', () => {
  if (!state.connected) {
    showToast('Dispositivo desconectado', 'Conecta tu Solar Watch antes de sincronizar.', '⌚');
    renderWearable();
    return;
  }
  state.lastMeasurement = Date.now();
  save();
  updateMetrics();
  renderWearable();
  showToast('Dispositivo sincronizado', 'La última medición ya está vigente.', '↻');
});

const renderFullProfileView = () => {
  const section = $('.dashboard-view[data-view="profile"]');
  if (!section) return;
  const heading = section.querySelector('.view-heading');
  section.innerHTML = '';
  if (heading) {
    heading.querySelector('[data-view-target="profile"]')?.remove();
    section.append(heading);
  }
  section.insertAdjacentHTML('beforeend', `
    <div class="profile-layout">
      <form class="glass-card profile-form-card" data-full-profile-form>
        <div class="card-top">
          <div><span class="eyebrow"><i></i> DATOS PERSONALES</span><h3>Tu perfil Solar</h3></div>
          <span class="count-pill">Guardado local</span>
        </div>
        <div class="profile-form-grid">
          <label>Nombre completo<input name="name" required></label>
          <label>Correo electrónico<input name="email" type="email" required></label>
          <label>Tipo de usuario
            <select name="segment" data-full-segment>
              <option>Deportista al aire libre</option>
              <option>Trabajador expuesto</option>
              <option>Estudiante universitario</option>
              <option>Usuario general</option>
            </select>
          </label>
          <label>Edad<input name="age" type="number" min="13" max="100" placeholder="28"></label>
          <label>Peso (kg)<input name="weight" type="number" min="30" max="250" placeholder="70"></label>
        </div>
        <div class="full-sport-fields" data-full-sport-fields>
          <div class="sport-fields-heading"><span class="eyebrow">PERFIL DEPORTIVO</span><p>Usaremos estos datos para ajustar hidratación, ritmo y alertas.</p></div>
          <div class="profile-form-grid">
            <label>Actividad principal<select name="sportType"><option value="running">Running / trail</option><option value="cycling">Ciclismo</option><option value="hiking">Trekking / senderismo</option><option value="football">Fútbol</option><option value="other">Otra actividad</option></select></label>
            <label>Días por semana<input name="sportDays" type="number" min="1" max="7" placeholder="3"></label>
            <label>Duración habitual<select name="sportDuration"><option value="30">Menos de 30 min</option><option value="60">30–60 min</option><option value="90">60–90 min</option><option value="120">Más de 90 min</option></select></label>
            <label>Intensidad habitual<select name="sportIntensity"><option value="low">Suave</option><option value="medium">Moderada</option><option value="high">Alta</option></select></label>
            <label>Entorno frecuente<select name="sportEnvironment"><option value="urban">Ciudad / asfalto</option><option value="nature">Naturaleza / trail</option><option value="indoor">Interior</option><option value="mixed">Variable</option></select></label>
            <label>Objetivo<select name="sportGoal"><option value="health">Salud y constancia</option><option value="performance">Mejorar rendimiento</option><option value="endurance">Resistencia</option><option value="competition">Preparar competencia</option></select></label>
          </div>
        </div>
        <div class="profile-form-footer">
          <button class="primary-button" type="submit">Guardar cambios</button>
          <p class="form-feedback" data-full-profile-feedback></p>
        </div>
      </form>
      <article class="glass-card profile-help-card">
        <span class="eyebrow"><i></i> PERSONALIZACIÓN</span>
        <h3>Recomendaciones más útiles.</h3>
        <p class="muted">Tu tipo de usuario y rutina ayudan a Solar a priorizar pausas, hidratación y alertas según tu contexto.</p>
        <div class="profile-help-list">
          <span>✓ Datos editables en cualquier momento</span>
          <span>✓ Guardado local en este dispositivo</span>
          <span>✓ Sin envío a un servidor</span>
        </div>
      </article>
    </div>
  `);
  const form = $('[data-full-profile-form]');
  const sportFields = $('[data-full-sport-fields]');
  const segment = form.elements.segment;
  const sport = state.user.sportProfile || {};
  const values = { ...state.user, ...sport };
  Object.entries(values).forEach(([key, value]) => {
    if (form.elements[key] && value !== undefined) form.elements[key].value = value;
  });
  segment.value = state.user.segment || 'Usuario general';
  const toggle = () => sportFields.hidden = segment.value !== 'Deportista al aire libre';
  segment.onchange = toggle;
  toggle();
  form.onsubmit = e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const { sportType, sportDays, sportDuration, sportIntensity, sportEnvironment, sportGoal, ...profile } = data;
    state.user = {
      ...state.user,
      ...profile,
      segment: data.segment,
      sportProfile: data.segment === 'Deportista al aire libre' ? { sportType, sportDays, sportDuration, sportIntensity, sportEnvironment, sportGoal } : null
    };
    storageWrite('solarUser', JSON.stringify(state.user));
    save();
    syncUserUI();
    $('[data-full-profile-feedback]').textContent = 'Cambios guardados correctamente.';
    showToast('Perfil actualizado', 'Solar usará tus preferencias para personalizar recomendaciones.', '✓');
  };
};

const renderHealth = () => {
  const fresh = isFresh();
  const bpm = $('[data-health-bpm]');
  const body = $('[data-health-body]');
  const badge = $('[data-health-updated]');
  if (bpm) bpm.textContent = fresh ? state.physiology.heart : '--';
  if (body) body.textContent = fresh ? `${state.physiology.body.toFixed(1)} °C` : '--';
  if (badge) badge.textContent = fresh ? 'Lecturas vigentes' : 'Lecturas desactualizadas';
};

const healthHours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
const healthChartLabeled = $('[data-health-chart]');
if (healthChartLabeled) {
  healthChartLabeled.innerHTML = [58, 72, 64, 88, 76, 92, 80, 68, 84, 74, 90, 78]
    .map((height, index) => `<div class="health-bar-wrap"><i style="--height:${height}%"></i><small>${healthHours[index]}</small></div>`)
    .join('');
}
const bodyTrend = $('.mini-trend');
if (bodyTrend) {
  bodyTrend.innerHTML = [40, 55, 48, 72, 60, 78]
    .map((height, index) => `<span style="height:${height}%"><small>${['14:00', '15:00', '16:00', '17:00', '18:00', '19:00'][index]}</small></span>`)
    .join('');
}

const liveRecommendation = () => {
  const thermal = state.environment.temp >= 34 || state.physiology.heart >= 140 ? 'Riesgo' : state.environment.temp >= 29 || state.physiology.heart >= 110 ? 'Preventivo' : 'Normal';
  if (state.uv >= 8 || thermal === 'Riesgo') return { key: 'riesgo', title: 'Detén la actividad y busca sombra.', action: 'Detén el esfuerzo, busca un lugar fresco e hidrátate antes de continuar.' };
  if (state.uv >= 4 || thermal === 'Preventivo') return { key: 'pausa', title: 'Haz una pausa preventiva.', action: 'Reduce el ritmo, busca sombra periódicamente y toma agua.' };
  return { key: 'proteccion', title: 'Mantén tu protección solar.', action: 'Continúa con protección y revisa tu exposición con frecuencia.' };
};

const refreshLiveRecommendation = () => {
  const current = liveRecommendation();
  const target = $('[data-dashboard-recommendation]');
  if (target) target.textContent = current.title;
  if (state.running && state.lastRecommendationKey !== current.key) {
    state.lastRecommendationKey = current.key;
    saveRecommendation(current.title, 'Pendiente', current.action);
  }
};

let trackerWasRunning = state.running;
const trackSessionDetails = () => {
  if (state.running && !trackerWasRunning) {
    state.sessionSamples = [];
    state.sessionNoReadSeconds = 0;
    state.sessionAlertStart = dashboardAlerts().length;
  }
  if (state.running) {
    if (state.connected) {
      if (state.seconds % 5 === 0) {
        state.sessionSamples.push({ time: formatTime(state.seconds), uv: state.uv, temp: state.environment.temp, heart: state.physiology.heart, body: state.physiology.body });
      }
    } else {
      state.sessionNoReadSeconds++;
    }
  }
  if (!state.running && trackerWasRunning) {
    const session = state.sessions?.[0];
    if (session) {
      session.samples = [...state.sessionSamples];
      session.noReadSeconds = state.sessionNoReadSeconds;
      session.alertCount = Math.max(0, dashboardAlerts().length - state.sessionAlertStart);
      session.peakUv = session.samples.reduce((max, sample) => Math.max(max, Number(sample.uv) || 0), state.uv);
      session.meta = `Hoy · ${session.meta?.split(' · ').slice(1).join(' · ') || 'Sesión finalizada'} · ${session.alertCount} alerta(s) · ${session.noReadSeconds}s sin medición`;
      save();
      renderPeaks();
    }
  }
  trackerWasRunning = state.running;
};

const renderMonitorDetails = () => {
  const panel = $('.monitor-result .measurements-panel');
  if (!panel) return;
  panel.innerHTML = `<span>Datos usados en esta evaluación</span><span>Temperatura: <b>${state.environment.temp.toFixed(1)} °C</b> · Humedad: <b>${state.environment.humidity}%</b></span><span>Frecuencia cardíaca: <b>${state.physiology.heart} lpm</b> · Temperatura corporal: <b>${state.physiology.body.toFixed(1)} °C</b></span><small>${state.connected ? 'Evaluación disponible con datos vigentes.' : 'Evaluación incompleta: no ingresan nuevas lecturas.'}</small>`;
};

let previousLiveRisk = riskFor(state.uv);
const refreshRiskNotice = () => {
  const risk = riskFor(state.uv);
  if (state.running && risk !== previousLiveRisk && risk !== 'Normal') {
    showToast(
      risk === 'Riesgo' ? 'Riesgo crítico' : 'Pausa preventiva recomendada',
      risk === 'Riesgo' ? 'Detén la actividad y busca un lugar seguro.' : 'Reduce el ritmo, busca sombra e hidrátate.',
      '⚠'
    );
  }
  previousLiveRisk = risk;
};

const decorateAlertDays = () => {
  const list = $('[data-dashboard-alerts]');
  if (!list) return;
  list.querySelectorAll('[data-alert-day]').forEach(node => node.remove());
  const buttons = $$('[data-dashboard-alert-index]', list);
  const alerts = dashboardAlerts();
  let previous = '';
  buttons.forEach(button => {
    const day = (alerts[Number(button.dataset.dashboardAlertIndex)]?.meta || 'Ahora').split(' · ')[0];
    if (day !== previous) {
      const heading = document.createElement('div');
      heading.className = 'alert-day-heading';
      heading.dataset.alertDay = 'true';
      heading.textContent = day;
      list.insertBefore(heading, button);
      previous = day;
    }
  });
};

// Inicialización
updateTimer();
updateTrainingUI();
syncConnectionUI();
updateMetrics();
renderHistory();
renderDashboardAlerts();
renderPeaks();
renderWearable();
renderRecommendations();
renderFullProfileView();
renderHealth();
refreshLiveRecommendation();
renderMonitorDetails();

const initialView = location.hash.slice(1);
if (initialView && $(`[data-view="${initialView}"]`)) setView(initialView);

setInterval(renderWearable, 700);
setInterval(renderHealth, 700);
setInterval(refreshLiveRecommendation, 700);
setInterval(renderMonitorDetails, 700);
setInterval(refreshRiskNotice, 700);
setInterval(trackSessionDetails, 1000);
