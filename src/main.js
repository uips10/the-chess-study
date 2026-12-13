import './styles/tokens.css';
import './styles/base.css';
import './styles/board.css';
import './styles/views.css';

import { store } from './state/store.js';
import { CloudSyncManager, GITHUB_TOKEN_CREATE_URL } from './state/cloudSync.js';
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

const cloudSync = new CloudSyncManager(store);

let currentRoute = 'home';
let currentViewHandle = null;
let toastTimer = null;

function applyPreferencesToDom() {
  const prefs = store.getState().preferences;
  document.documentElement.dataset.boardTheme = prefs.boardTheme || 'walnut';
  sound.setEnabled(prefs.soundEnabled);

  const themeSelect = document.querySelector('#board-theme-select');
  if (themeSelect) themeSelect.value = prefs.boardTheme || 'walnut';

  const soundBtn = document.querySelector('#sound-toggle-btn');
  if (soundBtn) {
    soundBtn.textContent = prefs.soundEnabled ? 'Sound: On' : 'Sound: Off';
    soundBtn.classList.toggle('is-active', prefs.soundEnabled);
  }
}

function showToast(message) {
  const toastEl = document.querySelector('#app-toast');
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 2800);
}

function formatSyncTime(iso) {
  if (!iso) return 'Not yet synced';
  const diffSec = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 1000));
  if (diffSec < 10) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.round(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function updateTopbarSyncButton() {
  const btn = document.querySelector('#settings-open-btn');
  if (!btn) return;
  const st = cloudSync.getStatus();
  btn.classList.remove('is-synced', 'is-sync-error', 'is-active');

  if (!st.connected) {
    btn.textContent = 'Cloud Sync';
  } else if (st.status === 'syncing') {
    btn.textContent = 'Syncing…';
    btn.classList.add('is-active');
  } else if (st.status === 'error') {
    btn.textContent = 'Sync Error';
    btn.classList.add('is-sync-error');
  } else {
    btn.textContent = 'Synced ✓';
    btn.classList.add('is-synced');
  }
}

function renderCloudSyncSection() {
  const box = document.querySelector('#cloud-sync-section');
  if (!box) return;
  const st = cloudSync.getStatus();

  if (!st.connected) {
    box.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
        <div class="coach-title">Automatic GitHub Cloud Sync</div>
        <span class="tag tag-neutral">Off</span>
      </div>
      <p style="font-size:0.84rem;color:var(--ink-secondary);">
        Sync your lessons, puzzle rating, and game stats automatically between your computer and phone using a private Gist on your own GitHub account.
      </p>
      <ol class="sync-steps">
        <li>
          Open <a class="sync-link" href="${GITHUB_TOKEN_CREATE_URL}" target="_blank" rel="noopener noreferrer">GitHub Token Setup ↗</a>
          (the <code>gist</code> scope is already pre-selected).
        </li>
        <li>Click <strong>Generate token</strong> at the bottom and copy it.</li>
        <li>Paste it once here on your computer and once on your phone.</li>
      </ol>
      <div class="sync-token-row">
        <input
          type="password"
          class="sync-token-input"
          id="sync-token-input"
          placeholder="Paste GitHub token (ghp_...)"
          autocomplete="off"
        />
        <button type="button" class="btn btn-primary btn-sm" id="sync-connect-btn" ${
          st.status === 'syncing' ? 'disabled' : ''
        }>
          ${st.status === 'syncing' ? 'Connecting…' : 'Connect & Sync'}
        </button>
      </div>
      ${
        st.lastError
          ? `<div class="feedback-banner is-danger" style="padding:0.55rem 0.75rem;font-size:0.82rem;">${st.lastError}</div>`
          : ''
      }
    `;

    const connectBtn = box.querySelector('#sync-connect-btn');
    const tokenInput = box.querySelector('#sync-token-input');
    connectBtn.addEventListener('click', async () => {
      const res = await cloudSync.connect(tokenInput.value);
      if (res.ok) {
        applyPreferencesToDom();
        showToast(
          res.discoveredExisting
            ? `Synced with @${res.username} — progress merged!`
            : `Connected to @${res.username} — cloud sync active!`
        );
      }
      renderCloudSyncSection();
    });
    return;
  }

  box.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
      <div class="coach-title">Automatic GitHub Cloud Sync</div>
      <span class="tag ${st.status === 'error' ? 'tag-danger' : 'tag-good'}">
        ${st.status === 'syncing' ? 'Syncing…' : st.status === 'error' ? 'Error' : `Connected · @${st.username}`}
      </span>
    </div>
    <p style="font-size:0.84rem;color:var(--ink-secondary);">
      Progress syncs automatically across devices via your private Gist.
      <strong>Last synced:</strong> ${formatSyncTime(st.lastSyncedAt)}
      ${
        st.gistUrl
          ? ` · <a class="sync-link" href="${st.gistUrl}" target="_blank" rel="noopener noreferrer">View Private Gist ↗</a>`
          : ''
      }
    </p>
    ${
      st.lastError
        ? `<div class="feedback-banner is-danger" style="padding:0.55rem 0.75rem;font-size:0.82rem;">${st.lastError}</div>`
        : ''
    }
    <div class="panel-actions">
      <button type="button" class="btn btn-primary btn-sm" id="sync-now-btn" ${
        st.status === 'syncing' ? 'disabled' : ''
      }>
        ${st.status === 'syncing' ? 'Syncing…' : 'Sync Now'}
      </button>
      <button type="button" class="btn btn-secondary btn-sm" id="sync-copy-token-btn">
        Copy Token for Phone
      </button>
      <button type="button" class="btn btn-danger-soft btn-sm" id="sync-disconnect-btn">
        Disconnect
      </button>
    </div>
  `;

  box.querySelector('#sync-now-btn').addEventListener('click', async () => {
    const res = await cloudSync.syncNow();
    if (res.ok) {
      applyPreferencesToDom();
      showToast('Progress synced with GitHub!');
    }
    renderCloudSyncSection();
  });

  box.querySelector('#sync-copy-token-btn').addEventListener('click', () => {
    if (navigator.clipboard && cloudSync.config.token) {
      navigator.clipboard.writeText(cloudSync.config.token).catch(() => {});
      showToast('Token copied — paste it into Cloud Sync on your phone!');
    } else {
      showToast('Copy unavailable in this browser context.');
    }
  });

  box.querySelector('#sync-disconnect-btn').addEventListener('click', () => {
    cloudSync.disconnect();
    showToast('Disconnected from Cloud Sync (local progress kept).');
    renderCloudSyncSection();
  });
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
  renderCloudSyncSection();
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
            <button type="button" class="icon-btn" id="settings-open-btn" title="Cloud Sync, settings, and backup">
              Cloud Sync
            </button>
          </div>
        </div>
      </header>

      <main class="main-content" id="main-stage"></main>

      <div class="modal-backdrop" id="settings-modal" hidden>
        <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="settings-title">
          <div class="modal-header">
            <h2 id="settings-title" style="font-size:1.35rem;">Cloud Sync & Preferences</h2>
            <button type="button" class="modal-close" id="settings-close-btn" aria-label="Close">×</button>
          </div>

          <div class="sync-box" id="cloud-sync-section"></div>

          <div>
            <div class="coach-title" style="margin-bottom:0.25rem;">Study Preferences</div>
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

          <div style="border-top:1px solid var(--border-subtle);padding-top:0.9rem;display:flex;flex-direction:column;gap:0.6rem;">
            <div class="coach-title">Manual File Backup</div>
            <p style="font-size:0.82rem;color:var(--ink-secondary);">
              Prefer offline transfers? Export or import a JSON snapshot anytime.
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

  // Wire Automatic Cloud Sync lifecycle
  cloudSync.subscribe(() => {
    updateTopbarSyncButton();
    const modal = document.querySelector('#settings-modal');
    if (modal && !modal.hidden) {
      renderCloudSyncSection();
    }
  });

  store.subscribeMutations(() => {
    cloudSync.scheduleAutoSync(1200);
  });

  // Auto-pull latest progress on startup if connected
  updateTopbarSyncButton();
  if (cloudSync.isConnected()) {
    cloudSync.syncNow().then((res) => {
      if (res.ok) applyPreferencesToDom();
    });
  }

  // Auto-pull when returning to tab (e.g. switching from desktop to phone)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && cloudSync.isConnected()) {
      const last = cloudSync.getStatus().lastSyncedAt;
      const ageMs = last ? Date.now() - Date.parse(last) : Infinity;
      if (ageMs > 15000) {
        cloudSync.syncNow().then((res) => {
          if (res.ok) applyPreferencesToDom();
        });
      }
    }
  });

  navigate('home');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
