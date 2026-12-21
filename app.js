/* =========================================================
   STUDY CARE - MY ACADEMIC UNIVERSE
   TechRep SRL (2027) - Core Application Logic
   ========================================================= */

const STORAGE_KEY = 'study_care_universe_v1';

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

const MASCOT_TIPS = [
  '🌸 Regla de oro: Si un profe anuncia tarea hoy, se anota hoy mismo. ¡Tú puedes!',
  '💧 No necesitas terminar una maqueta hoy. Avanza 25 minutos y celebra tu progreso.',
  '🌙 Dormir también es estudiar: tu cerebro guarda todo lo que aprendiste mientras descansas.',
  '✨ Un poquito cada día vence al estrés de la noche anterior. ¡Brilla hoy!',
  '🎀 Recuerda dejar lista tu mochila antes de acostarte para despertar tranquila.'
];

let state = {
  profile: null,
  soundEnabled: true,
  points: 0,
  routineChecks: {},
  routineDate: '',
  tasks: [],
  projects: [],
  exams: [],
  habits: {}
};

let currentTaskFilter = 'all';
let timerInterval = null;
let timerSeconds = 25 * 60;
let isTimerRunning = false;

/* ================= SINTETIZADOR DE SONIDOS KAWAII (WEB AUDIO API) ================= */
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
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === 'sparkle') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      osc.frequency.setValueAtTime(1174.66, now + 0.16);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === 'bell') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.6);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.start(now);
      osc.stop(now + 0.65);
    }
  } catch (e) {
    // Silencio seguro si el navegador bloquea audio antes de interacción
  }
}

/* ================= ALMACENAMIENTO LOCAL ================= */
function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      state = { ...state, ...JSON.parse(saved) };
    } catch (e) {
      console.error('Error leyendo datos guardados', e);
    }
  }

  const todayStr = new Date().toISOString().split('T')[0];
  if (state.routineDate !== todayStr) {
    state.routineDate = todayStr;
    state.routineChecks = {};
    saveState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  updatePointsUI();
}

/* ================= INICIALIZACIÓN Y ONBOARDING ================= */
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  setupOnboardingListeners();
  setupAppListeners();

  if (!state.profile) {
    document.getElementById('welcome-screen').classList.remove('hidden');
  } else {
    launchApp();
  }
});

function setupOnboardingListeners() {
  let selectedAvatar = '🐰';
  let selectedTheme = 'pink';

  document.querySelectorAll('#avatar-selector .avatar-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#avatar-selector .avatar-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedAvatar = btn.dataset.avatar;
      playSound('pop');
    });
  });

  document.querySelectorAll('[data-set-theme]').forEach(dot => {
    dot.addEventListener('click', () => {
      document.querySelectorAll('[data-set-theme]').forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
      selectedTheme = dot.dataset.setTheme;
      document.documentElement.setAttribute('data-theme', selectedTheme);
      playSound('pop');
    });
  });

  const form = document.getElementById('onboarding-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    state.profile = {
      name: document.getElementById('input-name').value.trim(),
      grade: document.getElementById('input-grade').value.trim(),
      shift: document.getElementById('input-shift').value,
      homeTime: document.getElementById('input-home-time').value,
      sleepTime: document.getElementById('input-sleep-time').value,
      avatar: selectedAvatar,
      theme: selectedTheme
    };
    saveState();
    playSound('sparkle');
    document.getElementById('welcome-screen').classList.add('hidden');
    launchApp();
  });
}

function launchApp() {
  const { name, grade, shift, sleepTime, avatar, theme } = state.profile;
  document.documentElement.setAttribute('data-theme', theme || 'pink');

  document.getElementById('app-container').classList.remove('hidden');
  document.getElementById('header-avatar').textContent = avatar || '🐰';
  document.getElementById('header-greeting').textContent = `¡Hola, ${name}! ✨`;
  document.getElementById('header-meta').textContent = `${grade} • ${shift === 'tarde' ? 'Turno Tarde' : 'Turno Mañana'}`;
  document.getElementById('sleep-goal-label').textContent = sleepTime || '23:30';
  document.getElementById('schedule-shift-badge').textContent = shift === 'tarde' ? 'Turno Tarde' : 'Turno Mañana';
  document.getElementById('sound-toggle').textContent = state.soundEnabled ? '🔊' : '🔇';

  const options = { weekday: 'long', day: 'numeric', month: 'short' };
  document.getElementById('today-date-label').textContent = new Date().toLocaleDateString('es-ES', options);

  const randomTip = MASCOT_TIPS[Math.floor(Math.random() * MASCOT_TIPS.length)];
  document.getElementById('mascot-message').innerHTML = randomTip;

  restoreRoutineChecks();
  renderTasks();
  renderProjects();
  renderExams();
  renderSchedule();
  renderHabits();
  updatePointsUI();
}
/* ================= LISTENERS PRINCIPALES ================= */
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
  document.getElementById('open-exam-modal').addEventListener('click', () => openModal('modal-exam'));
  document.getElementById('settings-btn').addEventListener('click', () => openModal('modal-settings'));

  document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.close).classList.add('hidden');
      playSound('pop');
    });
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
    if (isTimerRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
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
    const newTask = {
      id: Date.now(),
      subject: document.getElementById('task-subject').value,
      title: document.getElementById('task-title').value.trim(),
      date: document.getElementById('task-date').value,
      priority: document.getElementById('task-priority').value,
      done: false
    };
    state.tasks.unshift(newTask);
    addPoints(1);
    saveState();
    renderTasks();
    e.target.reset();
    document.getElementById('modal-task').classList.add('hidden');
    playSound('sparkle');
  });

  document.getElementById('form-project').addEventListener('submit', (e) => {
    e.preventDefault();
    const newProj = {
      id: Date.now(),
      title: document.getElementById('project-title').value.trim(),
      subject: document.getElementById('project-subject').value.trim(),
      date: document.getElementById('project-date').value,
      completedStages: []
    };
    state.projects.unshift(newProj);
    addPoints(2);
    saveState();
    renderProjects();
    e.target.reset();
    document.getElementById('modal-project').classList.add('hidden');
    playSound('sparkle');
  });

  document.getElementById('form-exam').addEventListener('submit', (e) => {
    e.preventDefault();
    const newExam = {
      id: Date.now(),
      subject: document.getElementById('exam-subject').value.trim(),
      topics: document.getElementById('exam-topics').value.trim(),
      date: document.getElementById('exam-date').value
    };
    state.exams.unshift(newExam);
    addPoints(2);
    saveState();
    renderExams();
    e.target.reset();
    document.getElementById('modal-exam').classList.add('hidden');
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

  document.querySelectorAll('[data-change-avatar]').forEach(btn => {
    btn.addEventListener('click', () => {
      const av = btn.dataset.changeAvatar;
      state.profile.avatar = av;
      document.getElementById('header-avatar').textContent = av;
      saveState();
      playSound('sparkle');
    });
  });

  document.getElementById('reset-all-data').addEventListener('click', () => {
    if (confirm('¿Segura que quieres borrar tu perfil actual para crear una cuenta nueva?')) {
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
      alert('🎉 ¡Bloque terminado! Ganaste +2 puntos Study Care. Tómate 5 minutos de descanso.');
      timerSeconds = 25 * 60;
      updateTimerDisplay();
    }
  }, 1000);
}

function pauseTimer() {
  isTimerRunning = false;
  clearInterval(timerInterval);
  document.getElementById('timer-start').textContent = '▶️ Iniciar 25m';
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
/* ================= RENDERIZADO DE SECCIONES ================= */
function renderTasks() {
  const list = document.getElementById('tasks-list');
  const filtered = state.tasks.filter(t => currentTaskFilter === 'all' || t.priority === currentTaskFilter);

  if (filtered.length === 0) {
    list.innerHTML = '<div class="item-card"><p class="small-note">✨ No hay tareas en esta vista. ¡Anota tus pendientes apenas los dejen!</p></div>';
    return;
  }

  const prioLabels = {
    urgente: '🔴 Urgente',
    proximo: '🟠 Próximo',
    anticipado: '🟢 Anticipado'
  };

  list.innerHTML = filtered.map(task => {
    const cardStyle = task.done ? 'opacity:0.65;' : '';
    const titleStyle = task.done ? 'text-decoration:line-through;' : '';
    const checkedAttr = task.done ? 'checked' : '';
    const statusText = task.done ? '¡Completada!' : 'Marcar lista (+2 pts)';
    return '<div class="item-card" style="' + cardStyle + '">' +
      '<div class="item-top">' +
        '<div>' +
          '<span class="subject-tag">' + task.subject + '</span>' +
          '<h4 style="' + titleStyle + '">' + task.title + '</h4>' +
        '</div>' +
        '<span class="priority-badge prio-' + task.priority + '">' + prioLabels[task.priority] + '</span>' +
      '</div>' +
      '<div class="item-actions">' +
        '<label style="cursor:pointer; display:flex; align-items:center; gap:6px;">' +
          '<input type="checkbox" ' + checkedAttr + ' onchange="toggleTask(' + task.id + ')" /> ' + statusText +
        '</label>' +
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

function renderProjects() {
  const list = document.getElementById('projects-list');
  if (state.projects.length === 0) {
    list.innerHTML = '<div class="item-card"><p class="small-note">🎨 Aún no tienes maquetas o exposiciones. Crea una y divídela en 6 pasos.</p></div>';
    return;
  }

  list.innerHTML = state.projects.map(proj => {
    const pct = Math.round((proj.completedStages.length / PROJECT_STAGES.length) * 100);
    const stagesHtml = PROJECT_STAGES.map((stage, idx) => {
      const isDone = proj.completedStages.includes(idx);
      const checkedAttr = isDone ? 'checked' : '';
      return '<label class="stage-item">' +
        '<input type="checkbox" ' + checkedAttr + ' onchange="toggleProjectStage(' + proj.id + ', ' + idx + ')" /> ' +
        '<span>' + stage + '</span>' +
      '</label>';
    }).join('');

    return '<div class="item-card">' +
      '<div class="item-top">' +
        '<div>' +
          '<span class="subject-tag">' + proj.subject + '</span>' +
          '<h4>' + proj.title + '</h4>' +
        '</div>' +
        '<span class="badge-soft">' + pct + '% listo</span>' +
      '</div>' +
      '<div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="stages-checklist">' + stagesHtml + '</div>' +
      '<div class="item-actions">' +
        '<span>📅 Entrega: ' + proj.date + '</span>' +
        '<button class="delete-btn" onclick="deleteProject(' + proj.id + ')">Eliminar</button>' +
      '</div>' +
    '</div>';
  }).join('');
}

window.toggleProjectStage = function(projId, stageIdx) {
  const proj = state.projects.find(p => p.id === projId);
  if (!proj) return;
  const exists = proj.completedStages.indexOf(stageIdx);
  if (exists > -1) {
    proj.completedStages.splice(exists, 1);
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

function renderExams() {
  const list = document.getElementById('exams-list');
  if (state.exams.length === 0) {
    list.innerHTML = '<div class="item-card"><p class="small-note">📚 Sin exámenes registrados. Agrégalos con tiempo para preparar resúmenes sin estrés.</p></div>';
    return;
  }

  list.innerHTML = state.exams.map(ex => {
    return '<div class="item-card">' +
      '<div class="item-top">' +
        '<div>' +
          '<span class="subject-tag">' + ex.subject + '</span>' +
          '<h4>' + ex.topics + '</h4>' +
        '</div>' +
        '<span class="badge-soft">📅 ' + ex.date + '</span>' +
      '</div>' +
      '<p class="small-note" style="margin-top:6px;">💡 <strong>Plan Study Care:</strong> 5 días antes: lectura y resumen • 3 días antes: ejercicios • 1 día antes: repaso ligero y dormir bien.</p>' +
      '<div class="item-actions">' +
        '<span>🧠 Preparación anticipada activa</span>' +
        '<button class="delete-btn" onclick="deleteExam(' + ex.id + ')">Eliminar</button>' +
      '</div>' +
    '</div>';
  }).join('');
}

window.deleteExam = function(id) {
  state.exams = state.exams.filter(e => e.id !== id);
  saveState();
  renderExams();
  playSound('pop');
};

function renderSchedule() {
  const container = document.getElementById('daily-timeline');
  const isAfternoon = state.profile.shift === 'tarde';
  const homeTime = state.profile.homeTime || '19:10';
  const sleepTime = state.profile.sleepTime || '23:30';

  const blocks = isAfternoon ? [
    { time: '07:30 - 09:00', desc: '☀️ Despertar, desayuno y tiempo personal tranquilo' },
    { time: '09:00 - 10:15', desc: '📖 Bloque Mañanero: Adelantar tareas largas o estudiar examen' },
    { time: '10:15 - 11:30', desc: '🎧 Tiempo libre y descanso' },
    { time: '11:30 - 13:15', desc: '🍱 Almuerzo, alistarse y traslado al colegio' },
    { time: '13:30 - 18:50', desc: '🏫 COLEGIO (Anotar cada tarea apenas la den)' },
    { time: homeTime + ' - 19:45', desc: '🍓 Llegada a casa, merienda y desconexión' },
    { time: '19:45 - 20:35', desc: '🌷 Bloque Serum 1: La tarea más urgente o difícil' },
    { time: '20:45 - 21:35', desc: '📚 Bloque Serum 2: Segunda prioridad o repaso' },
    { time: '21:35 - 22:15', desc: '🍽️ Cena y descanso' },
    { time: '22:15 - ' + sleepTime, desc: '☀️ Cierre escolar, mochila lista y Beauty Sleep 🌙' }
  ] : [
    { time: '06:30 - 07:30', desc: '☀️ Despertar, desayuno y alistarse' },
    { time: '07:45 - 13:00', desc: '🏫 COLEGIO (Anotar cada tarea apenas la den)' },
    { time: homeTime + ' - 15:30', desc: '🍱 Almuerzo y descanso obligatorio' },
    { time: '15:30 - 16:30', desc: '🌷 Bloque Serum 1: Materia más difícil del día' },
    { time: '16:45 - 17:45', desc: '📚 Bloque Serum 2: Tareas o avance de maquetas' },
    { time: '17:45 - 20:00', desc: '🎧 Tiempo libre, hobbies y cena' },
    { time: '20:30 - ' + sleepTime, desc: '☀️ Mochila lista para mañana y Beauty Sleep 🌙' }
  ];

  container.innerHTML = blocks.map(b => '<div class="timeline-row"><span class="timeline-time">' + b.time + '</span><span>' + b.desc + '</span></div>').join('');
}

function renderHabits() {
  const tbody = document.getElementById('habit-tbody');
  tbody.innerHTML = DEFAULT_HABITS.map((habit, hIdx) => {
    const cells = [0, 1, 2, 3, 4, 5, 6].map(dIdx => {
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
