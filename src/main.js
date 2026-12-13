import './styles/tokens.css';
import './styles/base.css';
import './styles/board.css';
import './styles/views.css';

import { store } from './state/store.js';
import { sound } from './utils/sound.js';
import { mountHomeView } from './views/HomeView.js';
import { mountLessonsView } from './views/LessonsView.js';
import { mountPuzzlesView } from './views/PuzzlesView.js';
import { mountPlayView } from './views/PlayView.js';
import { mountSandboxView } from './views/SandboxView.js';

const VIEWS = {
  home: { label: 'Home', mount: mountHomeView },
  lessons: { label: 'Lessons', mount: mountLessonsView },
  puzzles: { label: 'Puzzles', mount: mountPuzzlesView },
  play: { label: 'Play Coach', mount: mountPlayView },
  sandbox: { label: 'Analysis', mount: mountSandboxView }
};

let currentRoute = 'home';
let currentViewHandle = null;
let toastTimer = null;

function applyPreferencesToDom() {
  const prefs = store.getState().preferences;
  document.documentElement.dataset.boardTheme = prefs.boardTheme || 'walnut';
  sound.setEnabled(prefs.soundEnabled);
}

function showToast(message) {
  const toastEl = document.querySelector('#app-toast');
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 2600);
}

function navigate(route, params = {}) {
  const target = VIEWS[route] ? route : 'home';
  currentRoute = target;

  if (currentViewHandle && currentViewHandle.destroy) {
    currentViewHandle.destroy();
    currentViewHandle = null;
  }

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    const active = btn.dataset.route === target;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-current', active ? 'page' : 'false');
  });

  const mainEl = document.querySelector('#main-stage');
  mainEl.innerHTML = '';
  currentViewHandle = VIEWS[target].mount(mainEl, {
    store,
    navigate,
    params,
    showToast
  });

  try {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch {
    // Ignore in restricted iframe containers
  }
}

function openSettingsModal() {
  const modal = document.querySelector('#settings-modal');
  const prefs = store.getState().preferences;

  modal.hidden = false;
  modal.querySelector('#pref-coords-toggle').checked = prefs.showCoordinates;
  modal.querySelector('#pref-sound-toggle').checked = prefs.soundEnabled;
  modal.querySelector('#pref-coach-toggle').checked = prefs.coachEnabled;
  modal.querySelector('#pref-shield-toggle').checked = prefs.blunderShield;
}

function closeSettingsModal() {
  const modal = document.querySelector('#settings-modal');
  modal.hidden = true;
}

function initApp() {
  applyPreferencesToDom();
  const prefs = store.getState().preferences;

  const app = document.querySelector('#app');
  app.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <div class="topbar-inner">
          <button type="button" class="brand" id="brand-home-btn" aria-label="The Chess Study Home">
            <span class="brand-mark" aria-hidden="true">♞</span>
            <span class="brand-text">
              <span class="brand-title">The Chess Study</span>
              <span class="brand-sub">Interactive Academy</span>
            </span>
          </button>

          <nav class="primary-nav" aria-label="Primary navigation">
            ${Object.entries(VIEWS)
              .map(
                ([key, cfg]) => `
              <button type="button" class="nav-tab ${key === 'home' ? 'is-active' : ''}" data-route="${key}" id="nav-${key}">
                ${cfg.label}
              </button>
            `
              )
              .join('')}
          </nav>

          <div class="topbar-actions">
            <select class="theme-select" id="board-theme-select" aria-label="Board theme">
              <option value="walnut" ${prefs.boardTheme === 'walnut' ? 'selected' : ''}>Walnut</option>
              <option value="forest" ${prefs.boardTheme === 'forest' ? 'selected' : ''}>Forest</option>
              <option value="slate" ${prefs.boardTheme === 'slate' ? 'selected' : ''}>Slate</option>
            </select>
            <button type="button" class="icon-btn ${prefs.soundEnabled ? 'is-active' : ''}" id="sound-toggle-btn" title="Toggle wooden piece sounds">
              ${prefs.soundEnabled ? 'Sound: On' : 'Sound: Off'}
            </button>
            <button type="button" class="icon-btn" id="settings-open-btn" title="Settings and progress backup">
              Backup
            </button>
          </div>
        </div>
      </header>

      <main class="main-content" id="main-stage"></main>

      <div class="modal-backdrop" id="settings-modal" hidden>
        <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="settings-title">
          <div class="modal-header">
            <h2 id="settings-title" style="font-size:1.35rem;">Study Preferences & Backup</h2>
            <button type="button" class="modal-close" id="settings-close-btn" aria-label="Close">×</button>
          </div>

          <div>
            <div class="toggle-row">
              <span>Show Board Coordinates (a–h, 1–8)</span>
              <input type="checkbox" class="toggle-switch" id="pref-coords-toggle" />
            </div>
            <div class="toggle-row">
              <span>Wooden Piece Move Sounds</span>
              <input type="checkbox" class="toggle-switch" id="pref-sound-toggle" />
            </div>
            <div class="toggle-row">
              <span>Active Coach Explanations</span>
              <input type="checkbox" class="toggle-switch" id="pref-coach-toggle" />
            </div>
            <div class="toggle-row">
              <span>Blunder Shield Takeback Prompts</span>
              <input type="checkbox" class="toggle-switch" id="pref-shield-toggle" />
            </div>
          </div>

          <div style="border-top:1px solid var(--border-subtle);padding-top:1rem;display:flex;flex-direction:column;gap:0.65rem;">
            <div class="coach-title">Local Progress Backup</div>
            <p style="font-size:0.84rem;color:var(--ink-secondary);">
              All progress is stored privately in your browser. Export a JSON snapshot anytime to back up or transfer devices.
            </p>
            <div class="panel-actions">
              <button type="button" class="btn btn-secondary btn-sm" id="export-progress-btn">Export JSON</button>
              <button type="button" class="btn btn-secondary btn-sm" id="import-progress-btn">Import JSON</button>
              <input type="file" id="import-progress-file" accept=".json,application/json" hidden />
              <button type="button" class="btn btn-danger-soft btn-sm" id="reset-progress-btn">Reset All Progress</button>
            </div>
          </div>
        </div>
      </div>

      <div class="toast" id="app-toast" role="status" aria-live="polite"></div>
    </div>
  `;

  // Navigation listeners
  document.querySelector('#brand-home-btn').addEventListener('click', () => navigate('home'));
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.route));
  });

  // Theme & Sound controls
  const themeSelect = document.querySelector('#board-theme-select');
  themeSelect.addEventListener('change', (e) => {
    store.setPreference('boardTheme', e.target.value);
    applyPreferencesToDom();
  });

  const soundBtn = document.querySelector('#sound-toggle-btn');
  soundBtn.addEventListener('click', () => {
    const next = !store.getState().preferences.soundEnabled;
    store.setPreference('soundEnabled', next);
    applyPreferencesToDom();
    soundBtn.textContent = next ? 'Sound: On' : 'Sound: Off';
    soundBtn.classList.toggle('is-active', next);
    if (next) sound.playMove();
  });

  // Settings Modal controls
  document.querySelector('#settings-open-btn').addEventListener('click', openSettingsModal);
  document.querySelector('#settings-close-btn').addEventListener('click', closeSettingsModal);
  document.querySelector('#settings-modal').addEventListener('click', (e) => {
    if (e.target.id === 'settings-modal') closeSettingsModal();
  });

  document.querySelector('#pref-coords-toggle').addEventListener('change', (e) => {
    store.setPreference('showCoordinates', e.target.checked);
  });
  document.querySelector('#pref-sound-toggle').addEventListener('change', (e) => {
    store.setPreference('soundEnabled', e.target.checked);
    applyPreferencesToDom();
    soundBtn.textContent = e.target.checked ? 'Sound: On' : 'Sound: Off';
    soundBtn.classList.toggle('is-active', e.target.checked);
  });
  document.querySelector('#pref-coach-toggle').addEventListener('change', (e) => {
    store.setPreference('coachEnabled', e.target.checked);
  });
  document.querySelector('#pref-shield-toggle').addEventListener('change', (e) => {
    store.setPreference('blunderShield', e.target.checked);
  });

  // Export / Import / Reset Progress
  document.querySelector('#export-progress-btn').addEventListener('click', () => {
    const blob = new Blob([store.exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'the-chess-study-progress.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Progress exported as JSON.');
  });

  const fileInput = document.querySelector('#import-progress-file');
  document.querySelector('#import-progress-btn').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = store.importJson(String(reader.result || ''));
      if (res.ok) {
        applyPreferencesToDom();
        showToast('Progress backup restored!');
        closeSettingsModal();
        navigate(currentRoute);
      } else {
        showToast(res.error || 'Could not import backup.');
      }
    };
    reader.readAsText(file);
    fileInput.value = '';
  });

  const resetBtn = document.querySelector('#reset-progress-btn');
  let armedReset = false;
  let resetArmTimer = null;
  resetBtn.addEventListener('click', () => {
    if (!armedReset) {
      armedReset = true;
      resetBtn.textContent = 'Click again to confirm reset';
      if (resetArmTimer) clearTimeout(resetArmTimer);
      resetArmTimer = setTimeout(() => {
        armedReset = false;
        resetBtn.textContent = 'Reset All Progress';
      }, 4000);
      return;
    }
    armedReset = false;
    resetBtn.textContent = 'Reset All Progress';
    store.reset();
    applyPreferencesToDom();
    showToast('Progress reset to fresh start.');
    closeSettingsModal();
    navigate('home');
  });

  navigate('home');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
