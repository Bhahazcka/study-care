/* =========================================================
   STUDY CARE - MY ACADEMIC UNIVERSE v3
   TechRep SRL (2027) - Doodle Manhwa Chibis, Voice & 8h Grid
   ========================================================= */

const STORAGE_KEY = 'study_care_universe_v3';

const DEFAULT_HABITS = new Array(
  'Anoté todas mis tareas del día',
  'Comencé sin esperar al último momento',
  'Completé al menos 1 bloque de 25 min',
  'Preparé mi mochila y uniforme',
  'Respeté mi hora de Beauty Sleep'
);

const PROJECT_STAGES = new Array(
  '1. Investigar el tema',
  '2. Buscar ideas e imágenes',
  '3. Conseguir materiales',
  '4. Diseñar / estructurar',
  '5. Armar detalles finales',
  '6. Repasar y dejar listo'
);

const VOICE_LINES = {
  tsundere: new Array(
    '¡Hmpf! No te distraigas con el celular, termina tu bloque.',
    '¡Oye! ¿Ya anotaste las tareas de hoy o qué?',
    'No es que me preocupe, pero deberías tomar agüita.',
    '¡Deja de arrastrarme y ponte a estudiar, boba!'
  ),
  cute: new Array(
    '¡Wiii! ¡Lo estás haciendo súper bien hoy!',
    '¡Tómate un descansito de 5 minutos, te lo mereces!',
    '¡Qué bonito te está quedando tu horario!',
    '¡Recuerda dormir temprano para tu Beauty Sleep!'
  ),
  wise: new Array(
    'Recuerda: 25 minutos de enfoque valen más que 3 horas distraída.',
    'Divide tus maquetas en pasos pequeños para evitar el estrés.',
    'Deja lista tu mochila esta noche para despertar tranquila.',
    'La constancia diaria es el secreto de las mejores notas.'
  )
};

function defaultChibis() {
  return new Array(
    { hair: 'black-spiky', expr: 'tsundere', pose: 'wave', voice: 'tsundere', customImg: '' },
    { hair: 'blonde-wavy', expr: 'waah', pose: 'think', voice: 'cute', customImg: '' }
  );
}

let state = {
  profile: null,
  soundEnabled: true,
  points: 0,
  routineChecks: {},
  routineDate: '',
  timetable: {},
  tasks: new Array(),
  projects: new Array(),
  photos: new Array(),
  habits: {},
  chibiCount: 2,
  chibis: defaultChibis()
};

let currentTaskFilter = 'all';
let timerInterval = null;
let timerSeconds = 25 * 60;
let isTimerRunning = false;

/* ================= VOZ HABLADA + EFECTOS DE SONIDO ================= */
function speakChibi(text, personality) {
  if (!state.soundEnabled) return;
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'es-ES';
      if (personality === 'cute') {
        utter.pitch = 1.45;
        utter.rate = 1.12;
      } else if (personality === 'tsundere') {
        utter.pitch = 1.25;
        utter.rate = 1.18;
      } else {
        utter.pitch = 1.05;
        utter.rate = 1.02;
      }
      window.speechSynthesis.speak(utter);
    }
  } catch (e) {}
}

function playSound(type) {
  if (!state.soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;

    if (type === 'pop') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(820, now + 0.08);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === 'sparkle') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      osc.frequency.setValueAtTime(1174, now + 0.16);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === 'bell') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.6);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.start(now);
      osc.stop(now + 0.65);
    }
  } catch (e) {}
}

/* ================= GUARDADO LOCAL ================= */
function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      state = { ...state, ...parsed };
      if (!state.chibis || state.chibis.length < 2) {
        state.chibis = defaultChibis();
      }
    } catch (e) {}
  }
  const todayStr = new Date().toISOString().split('T')[0];
  if (state.routineDate !== todayStr) {
    state.routineDate = todayStr;
    state.routineChecks = {};
    saveState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    alert('Memoria llena: borra alguna foto antigua para seguir guardando.');
  }
  updatePointsUI();
}
/* ================= GENERADOR SVG DOODLE / MANHWA CHIBI ================= */
function buildDoodleChibiSVG(cfg) {
  if (cfg.customImg) {
    return '<img src="' + cfg.customImg + '" class="custom-sticker-img" alt="Chibi Sticker" />';
  }

  // 1. Poses del cuerpito blanco minimalista (estilo sketch/marshmallow)
  let bodySvg = '';
  if (cfg.pose === 'wave') {
    bodySvg =
      '<path d="M44,86 C40,86 38,112 43,115 L52,115 L52,126 C52,130 58,130 58,126 L58,115 L62,115 L62,126 C62,130 68,130 68,126 L68,115 L77,115 C82,112 80,86 76,86 Z" fill="#ffffff" stroke="#221b1e" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M40,94 C26,86 24,72 32,68 C37,66 42,76 44,86" fill="#ffffff" stroke="#221b1e" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M80,94 C92,98 94,108 86,110 C80,111 78,102 77,95" fill="#ffffff" stroke="#221b1e" stroke-width="3.2" stroke-linecap="round"/>';
  } else if (cfg.pose === 'think') {
    bodySvg =
      '<path d="M44,86 C40,86 39,114 44,116 L52,116 L52,126 C52,130 58,130 58,126 L58,116 L62,116 L62,126 C62,130 68,130 68,126 L68,116 L76,116 C81,114 80,86 76,86 Z" fill="#ffffff" stroke="#221b1e" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M42,95 C32,100 32,110 40,110" fill="#ffffff" stroke="#221b1e" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M78,94 C88,92 84,78 72,80" fill="#ffffff" stroke="#221b1e" stroke-width="3.2" stroke-linecap="round"/>';
  } else if (cfg.pose === 'run') {
    bodySvg =
      '<path d="M43,86 C38,90 38,112 44,114 L50,114 L44,125 C42,129 48,131 50,127 L57,114 L64,114 L74,124 C77,127 81,123 78,119 L70,112 C76,110 78,90 74,86 Z" fill="#ffffff" stroke="#221b1e" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M41,92 C28,94 26,104 34,105" fill="#ffffff" stroke="#221b1e" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M76,90 C90,84 94,94 86,98" fill="#ffffff" stroke="#221b1e" stroke-width="3.2" stroke-linecap="round"/>';
  } else {
    bodySvg =
      '<path d="M45,86 C41,88 40,114 45,116 L53,116 L53,126 C53,130 58,130 58,126 L58,116 L62,116 L62,126 C62,130 67,130 67,126 L67,116 L75,116 C80,114 79,88 75,86 Z" fill="#ffffff" stroke="#221b1e" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M43,92 C35,102 45,108 54,104" fill="#ffffff" stroke="#221b1e" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M77,92 C85,102 75,108 66,104" fill="#ffffff" stroke="#221b1e" stroke-width="3.2" stroke-linecap="round"/>';
  }

  // 2. Expresiones faciales estilo meme / doodle exagerado
  let faceSvg = '';
  if (cfg.expr === 'waah') {
    faceSvg =
      '<path d="M40,48 Q46,43 52,48" fill="none" stroke="#221b1e" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M68,48 Q74,43 80,48" fill="none" stroke="#221b1e" stroke-width="2.8" stroke-linecap="round"/>' +
      '<ellipse cx="60" cy="67" rx="16" ry="13" fill="#ff9eb5" stroke="#221b1e" stroke-width="2.8"/>' +
      '<path d="M48,72 Q60,64 72,72" fill="#ffccd5" stroke="none"/>';
  } else if (cfg.expr === 'smug') {
    faceSvg =
      '<circle cx="44" cy="52" r="3.5" fill="#221b1e"/>' +
      '<circle cx="76" cy="52" r="3.5" fill="#221b1e"/>' +
      '<ellipse cx="38" cy="60" rx="5.5" ry="3" fill="#ffb3c6"/>' +
      '<ellipse cx="82" cy="60" rx="5.5" ry="3" fill="#ffb3c6"/>' +
      '<path d="M51,61 Q55.5,66 60,61 Q64.5,66 69,61" fill="none" stroke="#221b1e" stroke-width="2.8" stroke-linecap="round"/>';
  } else if (cfg.expr === 'cry') {
    faceSvg =
      '<path d="M39,47 L51,52 L39,56" fill="none" stroke="#221b1e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M81,47 L69,52 L81,56" fill="none" stroke="#221b1e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M43,57 L43,76 M77,57 L77,76" stroke="#7dd3fc" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M52,68 Q60,60 68,68" fill="none" stroke="#221b1e" stroke-width="2.8" stroke-linecap="round"/>';
  } else if (cfg.expr === 'sparkle') {
    faceSvg =
      '<circle cx="45" cy="52" r="6" fill="#221b1e"/><circle cx="43" cy="50" r="2.2" fill="#ffffff"/>' +
      '<circle cx="75" cy="52" r="6" fill="#221b1e"/><circle cx="73" cy="50" r="2.2" fill="#ffffff"/>' +
      '<ellipse cx="37" cy="61" rx="5.5" ry="3" fill="#ffb3c6"/>' +
      '<ellipse cx="83" cy="61" rx="5.5" ry="3" fill="#ffb3c6"/>' +
      '<path d="M54,63 Q60,70 66,63" fill="none" stroke="#221b1e" stroke-width="2.8" stroke-linecap="round"/>';
  } else {
    // tsundere / serio sonrojado
    faceSvg =
      '<path d="M38,44 L51,48" stroke="#221b1e" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M82,44 L69,48" stroke="#221b1e" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="40" y="50" width="10" height="4.5" rx="2" fill="#221b1e"/>' +
      '<rect x="70" y="50" width="10" height="4.5" rx="2" fill="#221b1e"/>' +
      '<ellipse cx="39" cy="60" rx="6" ry="3.2" fill="#ff8fa3"/>' +
      '<ellipse cx="81" cy="60" rx="6" ry="3.2" fill="#ff8fa3"/>' +
      '<path d="M52,65 Q60,61 68,65" fill="none" stroke="#221b1e" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M84,26 L88,30 M88,26 L84,30" stroke="#ef4444" stroke-width="2.2" stroke-linecap="round"/>';
  }

  // 3. Peinados estilo Manhwa (Pelinegro despeinado, Rubio ondulado, Peliplata, Coletas)
  let hairSvg = '';
  if (cfg.hair === 'blonde-wavy') {
    hairSvg =
      '<path d="M24,52 C20,24 42,10 60,10 C78,10 100,24 96,52 C98,66 90,74 86,66 C88,46 80,34 60,36 C40,34 32,46 34,66 C30,74 22,66 24,52 Z" fill="#fde047" stroke="#221b1e" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M44,14 C48,4 58,6 56,14" fill="#fde047" stroke="#221b1e" stroke-width="2.8" stroke-linecap="round"/>';
  } else if (cfg.hair === 'silver-soft') {
    hairSvg =
      '<path d="M25,50 C24,22 42,11 60,11 C78,11 96,22 95,50 C92,40 84,34 74,40 C66,32 54,32 46,40 C36,34 28,40 25,50 Z" fill="#e2e8f0" stroke="#221b1e" stroke-width="3.2" stroke-linejoin="round"/>';
  } else if (cfg.hair === 'brown-buns') {
    hairSvg =
      '<circle cx="28" cy="24" r="11" fill="#a16207" stroke="#221b1e" stroke-width="3"/>' +
      '<circle cx="92" cy="24" r="11" fill="#a16207" stroke="#221b1e" stroke-width="3"/>' +
      '<path d="M26,50 C25,22 42,12 60,12 C78,12 95,22 94,50 C88,36 74,34 60,36 C46,34 32,36 26,50 Z" fill="#a16207" stroke="#221b1e" stroke-width="3.2" stroke-linejoin="round"/>';
  } else {
    // black-spiky (pelinegro despeinado estilo manhwa)
    hairSvg =
      '<path d="M22,52 L28,36 L20,30 L34,22 L32,12 L48,18 L60,8 L72,18 L88,12 L86,22 L100,30 L92,36 L98,52 C88,38 76,34 60,38 C44,34 32,38 22,52 Z" fill="#27272a" stroke="#221b1e" stroke-width="3.2" stroke-linejoin="round"/>';
  }

  return (
    '<svg viewBox="0 0 120 136" xmlns="http://w3.org">' +
      bodySvg +
      '<ellipse cx="60" cy="54" rx="33" ry="30" fill="#ffffff" stroke="#221b1e" stroke-width="3.2"/>' +
      faceSvg +
      hairSvg +
    '</svg>'
  );
}

function renderAllChibis() {
  const c1El = document.getElementById('chibi-1');
  const c2El = document.getElementById('chibi-2');

  if (!state.profile) {
    c1El.classList.add('hidden');
    c2El.classList.add('hidden');
    return;
  }

  c1El.classList.remove('hidden');
  document.getElementById('chibi-render-0').innerHTML = buildDoodleChibiSVG(state.chibis.at(0));

  if (Number(state.chibiCount) === 2) {
    c2El.classList.remove('hidden');
    document.getElementById('chibi-render-1').innerHTML = buildDoodleChibiSVG(state.chibis.at(1));
  } else {
    c2El.classList.add('hidden');
  }
}
/* ================= ARRANQUE E INTRO ANIMADA ================= */
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  setupOnboardingListeners();
  setupAppListeners();
  setupChibiDrag(0);
  setupChibiDrag(1);

  const splash = document.getElementById('intro-splash');
  if (splash) {
    setTimeout(() => {
      splash.classList.add('fade-out');
      setTimeout(() => splash.remove(), 750);
    }, 3200);
  }

  if (!state.profile) {
    document.getElementById('welcome-screen').classList.remove('hidden');
  } else {
    launchApp();
  }
});

function setupOnboardingListeners() {
  let selectedTheme = 'pink';

  document.querySelectorAll('[data-set-theme]').forEach(dot => {
    dot.addEventListener('click', () => {
      document.querySelectorAll('[data-set-theme]').forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
      selectedTheme = dot.dataset.setTheme;
      document.documentElement.setAttribute('data-theme', selectedTheme);
      playSound('pop');
    });
  });

  document.getElementById('onboarding-form').addEventListener('submit', (e) => {
    e.preventDefault();
    state.chibiCount = Number(document.getElementById('ob-chibi-count').value);
    state.profile = {
      name: document.getElementById('input-name').value.trim(),
      grade: document.getElementById('input-grade').value.trim(),
      shift: document.getElementById('input-shift').value,
      theme: selectedTheme
    };
    saveState();
    playSound('sparkle');
    document.getElementById('welcome-screen').classList.add('hidden');
    launchApp();
    speakChibi('¡Bienvenida a tu universo, ' + state.profile.name + '!', 'cute');
  });
}

function launchApp() {
  const { name, grade, shift, theme } = state.profile;
  document.documentElement.setAttribute('data-theme', theme || 'pink');

  document.getElementById('app-container').classList.remove('hidden');
  document.getElementById('header-greeting').textContent = '¡Hola, ' + name + '! ✨';
  document.getElementById('header-meta').textContent = grade + ' • ' + (shift === 'tarde' ? 'Turno Tarde' : 'Turno Mañana');
  document.getElementById('sound-toggle').textContent = state.soundEnabled ? '🔊' : '🔇';

  syncSettingsUI();
  renderAllChibis();

  const options = { weekday: 'long', day: 'numeric', month: 'short' };
  document.getElementById('today-date-label').textContent = new Date().toLocaleDateString('es-ES', options);

  restoreRoutineChecks();
  renderTimetable();
  renderTasks();
  renderProjects();
  renderPhotos();
  renderHabits();
  updatePointsUI();
}

function syncSettingsUI() {
  document.getElementById('set-chibi-count').value = String(state.chibiCount || 2);
  document.getElementById('editor-chibi-2').classList.toggle('hidden', Number(state.chibiCount) !== 2);

  const c0 = state.chibis.at(0);
  const c1 = state.chibis.at(1);

  document.getElementById('c0-hair').value = c0.hair;
  document.getElementById('c0-expr').value = c0.expr;
  document.getElementById('c0-pose').value = c0.pose;
  document.getElementById('c0-voice').value = c0.voice;

  document.getElementById('c1-hair').value = c1.hair;
  document.getElementById('c1-expr').value = c1.expr;
  document.getElementById('c1-pose').value = c1.pose;
  document.getElementById('c1-voice').value = c1.voice;
}

/* ================= ARRASTRE Y VOZ HABLADA PARA CADA CHIBI ================= */
function setupChibiDrag(idx) {
  const el = document.getElementById(idx === 0 ? 'chibi-1' : 'chibi-2');
  const speech = document.getElementById('chibi-speech-' + idx);
  let isDragging = false;
  let offsetX = 0;
  let offsetY = 0;
  let speechTimer = null;

  function reactAndSpeak() {
    el.classList.remove('bounce-react');
    void el.offsetWidth;
    el.classList.add('bounce-react');

    const cfg = state.chibis.at(idx);
    const pool = VOICE_LINES[cfg.voice] || VOICE_LINES.cute;
    const phrase = pool.at(Math.floor(Math.random() * pool.length));

    speech.textContent = phrase;
    speech.classList.remove('hidden');
    speakChibi(phrase, cfg.voice);

    clearTimeout(speechTimer);
    speechTimer = setTimeout(() => {
      speech.classList.add('hidden');
    }, 3400);
  }

  function onStart(clientX, clientY) {
    isDragging = true;
    const rect = el.getBoundingClientRect();
    offsetX = clientX - rect.left;
    offsetY = clientY - rect.top;
  }

  function onMove(clientX, clientY) {
    if (!isDragging) return;
    let newLeft = clientX - offsetX;
    let newTop = clientY - offsetY;

    const maxX = window.innerWidth - el.offsetWidth - 4;
    const maxY = window.innerHeight - el.offsetHeight - 4;
    newLeft = Math.max(4, Math.min(newLeft, maxX));
    newTop = Math.max(4, Math.min(newTop, maxY));

    el.style.left = newLeft + 'px';
    el.style.top = newTop + 'px';
    el.style.right = 'auto';
    el.style.bottom = 'auto';
  }

  function onEnd() {
    if (!isDragging) return;
    isDragging = false;

    const rect = el.getBoundingClientRect();
    const midX = rect.left + rect.width / 2;
    if (midX < window.innerWidth / 2) {
      el.style.left = '8px';
      el.style.right = 'auto';
    } else {
      el.style.left = 'auto';
      el.style.right = '8px';
    }
    reactAndSpeak();
  }

  el.addEventListener('touchstart', (e) => {
    const t = e.touches.item(0);
    onStart(t.clientX, t.clientY);
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    const t = e.touches.item(0);
    onMove(t.clientX, t.clientY);
  }, { passive: true });

  window.addEventListener('touchend', onEnd);

  el.addEventListener('mousedown', (e) => onStart(e.clientX, e.clientY));
  window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
  window.addEventListener('mouseup', onEnd);
}

/* ================= HORARIO EN BLANCO EDITABLE (8 PERIODOS L-S) ================= */
function renderTimetable() {
  const tbody = document.getElementById('timetable-tbody');
  const days = new Array('lun', 'mar', 'mie', 'jue', 'vie', 'sab');
  const rows = new Array(
    { id: 1, label: '1° Periodo' },
    { id: 2, label: '2° Periodo' },
    { id: 3, label: '3° Periodo' },
    { id: 4, label: '🍓 RECESO', isRecess: true },
    { id: 5, label: '4° Periodo' },
    { id: 6, label: '5° Periodo' },
    { id: 7, label: '6° Periodo' },
    { id: 8, label: '7° Periodo' }
  );

  tbody.innerHTML = rows.map(row => {
    const timeKey = 'time-' + row.id;
    const timeVal = state.timetable[timeKey] || '';
    const rowClass = row.isRecess ? 'receso-row' : '';

    const dayCells = days.map(day => {
      const cellKey = day + '-' + row.id;
      const val = state.timetable[cellKey] || '';
      const ph = row.isRecess ? 'Descanso / Merienda' : 'Materia...';
      return '<td><input type="text" class="cell-input" data-cell="' + cellKey + '" value="' + val + '" placeholder="' + ph + '" /></td>';
    }).join('');

    return '<tr class="' + rowClass + '">' +
      '<td><input type="text" class="cell-input time-col" data-cell="' + timeKey + '" value="' + timeVal + '" placeholder="' + row.label + '" /></td>' +
      dayCells +
    '</tr>';
  }).join('');

  tbody.querySelectorAll('.cell-input').forEach(inp => {
    inp.addEventListener('input', (e) => {
      state.timetable[e.target.dataset.cell] = e.target.value;
      saveState();
    });
  });
}
/* ================= LISTENERS DE LA APP ================= */
function setupAppListeners() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
      playSound('pop');
    });
  });

  document.getElementById('sound-toggle').addEventListener('click', (e) => {
    state.soundEnabled = !state.soundEnabled;
    e.target.textContent = state.soundEnabled ? '🔊' : '🔇';
    if (!state.soundEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (state.soundEnabled) playSound('pop');
    saveState();
  });

  document.getElementById('open-task-modal').addEventListener('click', () => openModal('modal-task'));
  document.getElementById('open-project-modal').addEventListener('click', () => openModal('modal-project'));
  document.getElementById('settings-btn').addEventListener('click', () => openModal('modal-settings'));

  document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.close).classList.add('hidden');
      playSound('pop');
    });
  });

  document.getElementById('clear-schedule-btn').addEventListener('click', () => {
    if (confirm('¿Quieres dejar todo el horario en blanco otra vez?')) {
      state.timetable = {};
      saveState();
      renderTimetable();
      playSound('pop');
    }
  });

  document.getElementById('photo-upload-input').addEventListener('change', (e) => {
    const file = e.target.files.item(0);
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(event) {
      const img = new Image();
      img.onload = function() {
        const canvas = document.createElement('canvas');
        const maxW = 600;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const compressedData = canvas.toDataURL('image/jpeg', 0.72);
        const today = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });

        state.photos.unshift({ id: Date.now(), data: compressedData, date: today });
        addPoints(1);
        saveState();
        renderPhotos();
        playSound('sparkle');
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  document.querySelectorAll('.step-check').forEach(chk => {
    chk.addEventListener('change', (e) => {
      const id = e.target.dataset.stepId;
      const card = e.target.closest('.step-card');
      state.routineChecks[id] = e.target.checked;
      if (e.target.checked) {
        card.classList.add('completed');
        addPoints(1);
        playSound('sparkle');
      } else {
        card.classList.remove('completed');
        addPoints(-1);
      }
      saveState();
    });
  });

  document.getElementById('timer-start').addEventListener('click', () => {
    isTimerRunning ? pauseTimer() : startTimer();
  });

  document.getElementById('timer-break').addEventListener('click', () => {
    pauseTimer();
    timerSeconds = 5 * 60;
    updateTimerDisplay();
    playSound('pop');
  });

  document.getElementById('timer-reset').addEventListener('click', () => {
    pauseTimer();
    timerSeconds = 25 * 60;
    updateTimerDisplay();
    playSound('pop');
  });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTaskFilter = btn.dataset.filter;
      renderTasks();
      playSound('pop');
    });
  });

  document.getElementById('form-task').addEventListener('submit', (e) => {
    e.preventDefault();
    state.tasks.unshift({
      id: Date.now(),
      subject: document.getElementById('task-subject').value.trim(),
      title: document.getElementById('task-title').value.trim(),
      date: document.getElementById('task-date').value,
      priority: document.getElementById('task-priority').value,
      done: false
    });
    addPoints(1);
    saveState();
    renderTasks();
    e.target.reset();
    document.getElementById('modal-task').classList.add('hidden');
    playSound('sparkle');
  });

  document.getElementById('form-project').addEventListener('submit', (e) => {
    e.preventDefault();
    state.projects.unshift({
      id: Date.now(),
      title: document.getElementById('project-title').value.trim(),
      subject: document.getElementById('project-subject').value.trim(),
      date: document.getElementById('project-date').value,
      completedStages: new Array()
    });
    addPoints(2);
    saveState();
    renderProjects();
    e.target.reset();
    document.getElementById('modal-project').classList.add('hidden');
    playSound('sparkle');
  });

  document.getElementById('reset-habits-btn').addEventListener('click', () => {
    state.habits = {};
    saveState();
    renderHabits();
    playSound('pop');
  });

  document.querySelectorAll('[data-change-theme]').forEach(dot => {
    dot.addEventListener('click', () => {
      const theme = dot.dataset.changeTheme;
      state.profile.theme = theme;
      document.documentElement.setAttribute('data-theme', theme);
      saveState();
      playSound('pop');
    });
  });

  document.getElementById('set-chibi-count').addEventListener('change', (e) => {
    state.chibiCount = Number(e.target.value);
    document.getElementById('editor-chibi-2').classList.toggle('hidden', state.chibiCount !== 2);
    saveState();
    renderAllChibis();
    playSound('pop');
  });

  bindChibiControls(0);
  bindChibiControls(1);

  document.getElementById('reset-all-data').addEventListener('click', () => {
    if (confirm('¿Segura que quieres reiniciar tu perfil para crear uno nuevo?')) {
      localStorage.removeItem(STORAGE_KEY);
      location.reload();
    }
  });
}

function bindChibiControls(idx) {
  const prefix = 'c' + idx + '-';
  const fields = new Array('hair', 'expr', 'pose', 'voice');
  fields.forEach(field => {
    document.getElementById(prefix + field).addEventListener('change', (e) => {
      state.chibis.at(idx)[field] = e.target.value;
      saveState();
      renderAllChibis();
      playSound('sparkle');
    });
  });

  document.getElementById(prefix + 'sticker-input').addEventListener('change', (e) => {
    const file = e.target.files.item(0);
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(ev) {
      const img = new Image();
      img.onload = function() {
        const canvas = document.createElement('canvas');
        const maxW = 240;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        state.chibis.at(idx).customImg = canvas.toDataURL('image/png', 0.85);
        saveState();
        renderAllChibis();
        playSound('sparkle');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });
}

window.clearCustomSticker = function(idx) {
  state.chibis.at(idx).customImg = '';
  saveState();
  renderAllChibis();
  playSound('pop');
};
function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
  playSound('pop');
}

function startTimer() {
  isTimerRunning = true;
  document.getElementById('timer-start').textContent = '⏸️ Pausar';
  playSound('pop');
  timerInterval = setInterval(() => {
    if (timerSeconds > 0) {
      timerSeconds--;
      updateTimerDisplay();
    } else {
      pauseTimer();
      addPoints(2);
      saveState();
      playSound('bell');
      speakChibi('¡Felicidades! Terminaste tu bloque de estudio.', 'cute');
      timerSeconds = 25 * 60;
      updateTimerDisplay();
    }
  }, 1000);
}

function pauseTimer() {
  isTimerRunning = false;
  clearInterval(timerInterval);
  document.getElementById('timer-start').textContent = '▶️ 25m';
}

function updateTimerDisplay() {
  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const secs = String(timerSeconds % 60).padStart(2, '0');
  document.getElementById('timer-display').textContent = mins + ':' + secs;
}

function restoreRoutineChecks() {
  document.querySelectorAll('.step-check').forEach(chk => {
    const id = chk.dataset.stepId;
    const isChecked = !!state.routineChecks[id];
    chk.checked = isChecked;
    chk.closest('.step-card').classList.toggle('completed', isChecked);
  });
}

/* ================= GALERÍA DE FOTOS ================= */
function renderPhotos() {
  const grid = document.getElementById('photos-gallery');
  if (!state.photos || state.photos.length === 0) {
    grid.innerHTML = '<div class="item-card" style="grid-column:1/-1;"><p class="small-note">📸 Toca "+ Subir Foto" para guardar imágenes desde la galería de tu celular.</p></div>';
    return;
  }

  grid.innerHTML = state.photos.map(p => {
    return '<div class="photo-card">' +
      '<img src="' + p.data + '" alt="Foto Study Care" />' +
      '<div class="photo-meta">' +
        '<span>📅 ' + p.date + '</span>' +
        '<button class="delete-btn" onclick="deletePhoto(' + p.id + ')">Borrar</button>' +
      '</div>' +
    '</div>';
  }).join('');
}

window.deletePhoto = function(id) {
  state.photos = state.photos.filter(p => p.id !== id);
  saveState();
  renderPhotos();
  playSound('pop');
};

/* ================= TAREAS ================= */
function renderTasks() {
  const list = document.getElementById('tasks-list');
  const filtered = state.tasks.filter(t => currentTaskFilter === 'all' || t.priority === currentTaskFilter);

  if (filtered.length === 0) {
    list.innerHTML = '<div class="item-card"><p class="small-note">✨ No hay tareas aquí. ¡Anota tus pendientes apenas los dejen!</p></div>';
    return;
  }

  const prioLabels = { urgente: '🔴 Urgente', proximo: '🟠 Próximo', anticipado: '🟢 Anticipado' };

  list.innerHTML = filtered.map(task => {
    const cardStyle = task.done ? 'opacity:0.65;' : '';
    const titleStyle = task.done ? 'text-decoration:line-through;' : '';
    const checkedAttr = task.done ? 'checked' : '';
    const labelTxt = task.done ? '¡Lista!' : 'Completar (+2 pts)';
    return '<div class="item-card" style="' + cardStyle + '">' +
      '<div class="item-top">' +
        '<div><span class="subject-tag">' + task.subject + '</span><h4 style="' + titleStyle + '">' + task.title + '</h4></div>' +
        '<span class="priority-badge prio-' + task.priority + '">' + prioLabels[task.priority] + '</span>' +
      '</div>' +
      '<div class="item-actions">' +
        '<label style="cursor:pointer; display:flex; align-items:center; gap:6px;"><input type="checkbox" ' + checkedAttr + ' onchange="toggleTask(' + task.id + ')" /> ' + labelTxt + '</label>' +
        '<span>📅 ' + task.date + ' • <button class="delete-btn" onclick="deleteTask(' + task.id + ')">Eliminar</button></span>' +
      '</div>' +
    '</div>';
  }).join('');
}

window.toggleTask = function(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  task.done = !task.done;
  addPoints(task.done ? 2 : -2);
  playSound(task.done ? 'sparkle' : 'pop');
  if (task.done) speakChibi('¡Súper! Una tarea menos.', 'cute');
  saveState();
  renderTasks();
};

window.deleteTask = function(id) {
  state.tasks = state.tasks.filter(t => t.id !== id);
  saveState();
  renderTasks();
  playSound('pop');
};

/* ================= PROYECTOS ================= */
function renderProjects() {
  const list = document.getElementById('projects-list');
  if (state.projects.length === 0) {
    list.innerHTML = '<div class="item-card"><p class="small-note">🎨 Crea un proyecto para dividir tus maquetas o exposiciones en 6 etapas.</p></div>';
    return;
  }

  list.innerHTML = state.projects.map(proj => {
    const pct = Math.round((proj.completedStages.length / PROJECT_STAGES.length) * 100);
    const stagesHtml = PROJECT_STAGES.map((stage, idx) => {
      const checkedAttr = proj.completedStages.includes(idx) ? 'checked' : '';
      return '<label class="stage-item"><input type="checkbox" ' + checkedAttr + ' onchange="toggleProjectStage(' + proj.id + ', ' + idx + ')" /> <span>' + stage + '</span></label>';
    }).join('');

    return '<div class="item-card">' +
      '<div class="item-top">' +
        '<div><span class="subject-tag">' + proj.subject + '</span><h4>' + proj.title + '</h4></div>' +
        '<span class="badge-soft">' + pct + '%</span>' +
      '</div>' +
      '<div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="stages-checklist">' + stagesHtml + '</div>' +
      '<div class="item-actions"><span>📅 ' + proj.date + '</span><button class="delete-btn" onclick="deleteProject(' + proj.id + ')">Eliminar</button></div>' +
    '</div>';
  }).join('');
}

window.toggleProjectStage = function(projId, stageIdx) {
  const proj = state.projects.find(p => p.id === projId);
  if (!proj) return;
  const idx = proj.completedStages.indexOf(stageIdx);
  if (idx > -1) {
    proj.completedStages.splice(idx, 1);
    addPoints(-1);
    playSound('pop');
  } else {
    proj.completedStages.push(stageIdx);
    addPoints(1);
    playSound('sparkle');
  }
  saveState();
  renderProjects();
};

window.deleteProject = function(id) {
  state.projects = state.projects.filter(p => p.id !== id);
  saveState();
  renderProjects();
  playSound('pop');
};

/* ================= HÁBITOS Y PUNTOS ================= */
function renderHabits() {
  const tbody = document.getElementById('habit-tbody');
  const days = Array.from({ length: 7 }, (_, i) => i);
  tbody.innerHTML = DEFAULT_HABITS.map((habit, hIdx) => {
    const cells = days.map(dIdx => {
      const key = hIdx + '-' + dIdx;
      const checkedAttr = state.habits[key] ? 'checked' : '';
      return '<td><input type="checkbox" class="habit-check" ' + checkedAttr + ' onchange="toggleHabit(\'' + key + '\')" /></td>';
    }).join('');
    return '<tr><td>' + habit + '</td>' + cells + '</tr>';
  }).join('');
}

window.toggleHabit = function(key) {
  state.habits[key] = !state.habits[key];
  addPoints(state.habits[key] ? 1 : -1);
  playSound(state.habits[key] ? 'sparkle' : 'pop');
  saveState();
};

function addPoints(amount) {
  state.points = Math.max(0, state.points + amount);
}

function updatePointsUI() {
  document.getElementById('total-points').textContent = state.points;
  document.querySelectorAll('.reward-item').forEach(item => {
    const req = parseInt(item.dataset.req, 10);
    const status = item.querySelector('.status-label');
    if (state.points >= req) {
      item.classList.add('unlocked');
      status.textContent = '✨ ¡Desbloqueado!';
    } else {
      item.classList.remove('unlocked');
      status.textContent = 'Faltan ' + (req - state.points) + ' pts';
    }
  });
}
