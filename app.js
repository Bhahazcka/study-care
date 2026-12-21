/* =========================================================
   STUDY CARE - MY ACADEMIC UNIVERSE v2
   TechRep SRL (2027) - Chibi Drag, Photos & 8-Period Timetable
   ========================================================= */

const STORAGE_KEY = 'study_care_universe_v2';

const DEFAULT_HABITS = [
  'Anoté todas mis tareas del día',
  'Comencé sin esperar al último momento',
  'Completé al menos 1 bloque de 25 min',
  'Preparé mi mochila y uniforme',
  'Respeté mi hora de Beauty Sleep'
];

const PROJECT_STAGES = [
  '1. Investigar el tema',
  '2. Buscar ideas e imágenes',
  '3. Conseguir materiales',
  '4. Diseñar / estructurar',
  '5. Armar detalles finales',
  '6. Repasar y dejar listo'
];

const CHIBI_REACTIONS = [
  '¡Yuju! ¡Tú puedes con todo hoy! ✨',
  '¡No olvides tomar agüita mientras estudias! 💧',
  '¡Qué bonito te está quedando tu horario! 🌸',
  '¡Un bloque de 25 min y brillamos! 💖',
  '¡Wiii! ¡Me encanta pasear por tu pantalla! 🎀',
  '¡Recuerda tu Beauty Sleep hoy! 🌙'
];

let state = {
  profile: null,
  soundEnabled: true,
  points: 0,
  routineChecks: {},
  routineDate: '',
  timetable: {},
  tasks: [],
  projects: [],
  photos: [],
  habits: {}
};

let currentTaskFilter = 'all';
let timerInterval = null;
let timerSeconds = 25 * 60;
let isTimerRunning = false;

/* ================= SONIDOS KAWAII ================= */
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
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === 'sparkle') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      osc.frequency.setValueAtTime(1174, now + 0.16);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === 'chibi') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(700, now);
      osc.frequency.exponentialRampToValueAtTime(1050, now + 0.12);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'bell') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.6);
      gain.gain.setValueAtTime(0.2, now);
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
      state = { ...state, ...JSON.parse(saved) };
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
/* ================= ARRANQUE E INTRO ANIMADA ================= */
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  setupOnboardingListeners();
  setupAppListeners();
  initDraggableChibi();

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
    state.profile = {
      name: document.getElementById('input-name').value.trim(),
      grade: document.getElementById('input-grade').value.trim(),
      shift: document.getElementById('input-shift').value,
      theme: selectedTheme,
      chibiFace: document.getElementById('ob-chibi-face').value,
      chibiAcc: document.getElementById('ob-chibi-acc').value,
      chibiOutfit: document.getElementById('ob-chibi-outfit').value
    };
    saveState();
    playSound('sparkle');
    document.getElementById('welcome-screen').classList.add('hidden');
    launchApp();
  });
}

function launchApp() {
  const { name, grade, shift, theme, chibiFace, chibiAcc, chibiOutfit } = state.profile;
  document.documentElement.setAttribute('data-theme', theme || 'pink');

  document.getElementById('app-container').classList.remove('hidden');
  document.getElementById('floating-chibi').classList.remove('hidden');

  document.getElementById('header-avatar').textContent = chibiFace || '👧🏻';
  document.getElementById('header-greeting').textContent = '¡Hola, ' + name + '! ✨';
  document.getElementById('header-meta').textContent = grade + ' • ' + (shift === 'tarde' ? 'Turno Tarde' : 'Turno Mañana');
  document.getElementById('sound-toggle').textContent = state.soundEnabled ? '🔊' : '🔇';

  updateChibiVisuals();

  // Sincronizar selectores de ajustes
  document.getElementById('set-chibi-face').value = chibiFace || '👧🏻';
  document.getElementById('set-chibi-acc').value = chibiAcc || '🎀';
  document.getElementById('set-chibi-outfit').value = chibiOutfit || '👗';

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

function updateChibiVisuals() {
  if (!state.profile) return;
  document.getElementById('chibi-face-display').textContent = state.profile.chibiFace || '👧🏻';
  document.getElementById('chibi-acc-display').textContent = state.profile.chibiAcc || '🎀';
  document.getElementById('chibi-outfit-display').textContent = state.profile.chibiOutfit || '👗';
  document.getElementById('header-avatar').textContent = state.profile.chibiFace || '👧🏻';
}

/* ================= AVATAR CHIBI FLOTANTE MOVIBLE ================= */
function initDraggableChibi() {
  const chibi = document.getElementById('floating-chibi');
  const speech = document.getElementById('chibi-speech');
  let isDragging = false;
  let hasMoved = false;
  let offsetX = 0;
  let offsetY = 0;
  let speechTimeout = null;

  function triggerChibiReaction() {
    chibi.classList.remove('bounce-react');
    void chibi.offsetWidth;
    chibi.classList.add('bounce-react');
    playSound('chibi');

    const msg = CHIBI_REACTIONS[Math.floor(Math.random() * CHIBI_REACTIONS.length)];
    speech.textContent = msg;
    speech.classList.remove('hidden');

    clearTimeout(speechTimeout);
    speechTimeout = setTimeout(() => {
      speech.classList.add('hidden');
    }, 2800);
  }

  function onStart(clientX, clientY) {
    isDragging = true;
    hasMoved = false;
    const rect = chibi.getBoundingClientRect();
    offsetX = clientX - rect.left;
    offsetY = clientY - rect.top;
  }

  function onMove(clientX, clientY) {
    if (!isDragging) return;
    hasMoved = true;
    let newLeft = clientX - offsetX;
    let newTop = clientY - offsetY;

    const maxX = window.innerWidth - chibi.offsetWidth - 6;
    const maxY = window.innerHeight - chibi.offsetHeight - 6;
    newLeft = Math.max(6, Math.min(newLeft, maxX));
    newTop = Math.max(6, Math.min(newTop, maxY));

    chibi.style.left = newLeft + 'px';
    chibi.style.top = newTop + 'px';
    chibi.style.right = 'auto';
    chibi.style.bottom = 'auto';
  }

  function onEnd() {
    if (!isDragging) return;
    isDragging = false;

    // Acoplar suavemente al borde izquierdo o derecho del celular
    const rect = chibi.getBoundingClientRect();
    const midX = rect.left + rect.width / 2;
    if (midX < window.innerWidth / 2) {
      chibi.style.left = '10px';
      chibi.style.right = 'auto';
    } else {
      chibi.style.left = 'auto';
      chibi.style.right = '10px';
    }
    triggerChibiReaction();
  }

  // Touch (Android / iOS)
  chibi.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    onStart(t.clientX, t.clientY);
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    const t = e.touches[0];
    onMove(t.clientX, t.clientY);
  }, { passive: true });

  window.addEventListener('touchend', onEnd);

  // Mouse (PC)
  chibi.addEventListener('mousedown', (e) => {
    onStart(e.clientX, e.clientY);
  });
  window.addEventListener('mousemove', (e) => {
    onMove(e.clientX, e.clientY);
  });
  window.addEventListener('mouseup', onEnd);
}

/* ================= HORARIO EN BLANCO EDITABLE (8 PERIODOS L-S) ================= */
function renderTimetable() {
  const tbody = document.getElementById('timetable-tbody');
  const days = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab'];
  const rows = [
    { id: 1, label: '1° Periodo' },
    { id: 2, label: '2° Periodo' },
    { id: 3, label: '3° Periodo' },
    { id: 4, label: '🍓 RECESO', isRecess: true },
    { id: 5, label: '4° Periodo' },
    { id: 6, label: '5° Periodo' },
    { id: 7, label: '6° Periodo' },
    { id: 8, label: '7° Periodo' }
  ];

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
    const file = e.target.files[0];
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

        state.photos.unshift({
          id: Date.now(),
          data: compressedData,
          date: today
        });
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
      completedStages: []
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

  const chibiSelects = new Array('set-chibi-face', 'set-chibi-acc', 'set-chibi-outfit');
  chibiSelects.forEach(selId => {
    document.getElementById(selId).addEventListener('change', () => {
      state.profile.chibiFace = document.getElementById('set-chibi-face').value;
      state.profile.chibiAcc = document.getElementById('set-chibi-acc').value;
      state.profile.chibiOutfit = document.getElementById('set-chibi-outfit').value;
      updateChibiVisuals();
      saveState();
      playSound('sparkle');
    });
  });

  document.getElementById('reset-all-data').addEventListener('click', () => {
    if (confirm('¿Segura que quieres reiniciar tu perfil para crear uno nuevo?')) {
      localStorage.removeItem(STORAGE_KEY);
      location.reload();
    }
  });
}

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
      alert('🎉 ¡Bloque terminado! Ganaste +2 puntos Study Care.');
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
