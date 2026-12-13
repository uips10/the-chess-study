/**
 * Automatic Cross-Device Cloud Sync backed by a private GitHub Gist.
 * - Zero backend server required; communicates directly with api.github.com.
 * - Auto-discovers the user's private "the-chess-study-progress.json" Gist on any device.
 * - Smart two-way merge preserves completed lessons, puzzles, streaks, and games from both devices.
 */

export const SYNC_STORAGE_KEY = 'the_chess_study_sync_v1';
export const SYNC_FILENAME = 'the-chess-study-progress.json';
export const SYNC_DESCRIPTION = 'The Chess Study — Private Cross-Device Progress Sync';
export const GITHUB_TOKEN_CREATE_URL =
  'https://github.com/settings/tokens/new?scopes=gist&description=The%20Chess%20Study%20Sync';

function getSafeStorage(customStorage) {
  if (customStorage) return customStorage;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const k = '__chess_sync_probe__';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export class CloudSyncManager {
  constructor(studyStore, { storage = null, fetchImpl = null } = {}) {
    this.studyStore = studyStore;
    this.storage = getSafeStorage(storage);
    this.fetchImpl = fetchImpl || (typeof fetch !== 'undefined' ? fetch.bind(globalThis) : null);

    this.config = this._loadConfig(); // { token, gistId, username, gistUrl, lastSyncedAt }
    this.status = this.config.token ? 'idle' : 'disconnected'; // 'disconnected'|'idle'|'syncing'|'synced'|'error'
    this.lastError = null;
    this.listeners = new Set();
    this._pushTimer = null;
    this._inFlight = false;
  }

  _loadConfig() {
    const empty = { token: '', gistId: '', username: '', gistUrl: '', lastSyncedAt: null };
    if (!this.storage) return empty;
    try {
      const raw = this.storage.getItem(SYNC_STORAGE_KEY);
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      return {
        token: typeof parsed.token === 'string' ? parsed.token.trim() : '',
        gistId: typeof parsed.gistId === 'string' ? parsed.gistId.trim() : '',
        username: typeof parsed.username === 'string' ? parsed.username : '',
        gistUrl: typeof parsed.gistUrl === 'string' ? parsed.gistUrl : '',
        lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null
      };
    } catch {
      return empty;
    }
  }

  _saveConfig() {
    if (!this.storage) return;
    try {
      if (!this.config.token) {
        this.storage.removeItem(SYNC_STORAGE_KEY);
      } else {
        this.storage.setItem(SYNC_STORAGE_KEY, JSON.stringify(this.config));
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  _notify() {
    const snap = this.getStatus();
    for (const fn of this.listeners) {
      fn(snap);
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  isConnected() {
    return Boolean(this.config.token);
  }

  getStatus() {
    return {
      connected: this.isConnected(),
      status: this.status,
      username: this.config.username,
      gistId: this.config.gistId,
      gistUrl: this.config.gistUrl,
      lastSyncedAt: this.config.lastSyncedAt,
      lastError: this.lastError
    };
  }

  _headers(token) {
    return {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };
  }

  async _api(path, { method = 'GET', body = null, token = this.config.token } = {}) {
    if (!this.fetchImpl) {
      throw new Error('Network fetch is unavailable in this environment.');
    }
    const res = await this.fetchImpl(`https://api.github.com${path}`, {
      method,
      headers: this._headers(token),
      body: body ? JSON.stringify(body) : undefined
    });

    if (res.status === 401) {
      throw new Error('Invalid or expired GitHub token. Please generate a new token with the "gist" scope.');
    }
    if (res.status === 403) {
      throw new Error('GitHub rejected the request—make sure your token has the "gist" permission enabled.');
    }
    if (!res.ok) {
      throw new Error(`GitHub sync failed (HTTP ${res.status}).`);
    }
    return res.json();
  }

  async _findExistingSyncGist(token) {
    const gists = await this._api('/gists?per_page=100', { token });
    if (!Array.isArray(gists)) return null;
    return gists.find((g) => g.files && Object.prototype.hasOwnProperty.call(g.files, SYNC_FILENAME)) || null;
  }

  async _fetchGistContent(gistId, token) {
    const gist = await this._api(`/gists/${gistId}`, { token });
    const file = gist.files?.[SYNC_FILENAME];
    if (!file) return { gist, data: null };
    if (file.content) {
      try {
        return { gist, data: JSON.parse(file.content) };
      } catch {
        return { gist, data: null };
      }
    }
    return { gist, data: null };
  }

  async _createSyncGist(stateObj, token) {
    return this._api('/gists', {
      method: 'POST',
      token,
      body: {
        description: SYNC_DESCRIPTION,
        public: false,
        files: {
          [SYNC_FILENAME]: {
            content: JSON.stringify(stateObj, null, 2)
          }
        }
      }
    });
  }

  async _updateSyncGist(gistId, stateObj, token) {
    return this._api(`/gists/${gistId}`, {
      method: 'PATCH',
      token,
      body: {
        description: SYNC_DESCRIPTION,
        files: {
          [SYNC_FILENAME]: {
            content: JSON.stringify(stateObj, null, 2)
          }
        }
      }
    });
  }

  /**
   * Connects a device using a GitHub Personal Access Token (gist scope),
   * auto-discovers or creates the private Gist, and performs a two-way merge.
   */
  async connect(rawToken) {
    const token = String(rawToken || '').trim();
    if (!token) {
      return { ok: false, error: 'Please paste your GitHub token first.' };
    }

    this.status = 'syncing';
    this.lastError = null;
    this._notify();

    try {
      const user = await this._api('/user', { token });
      const username = user.login || 'github-user';

      const existing = await this._findExistingSyncGist(token);
      let gistId;
      let gistUrl;

      if (existing) {
        const { gist, data } = await this._fetchGistContent(existing.id, token);
        gistId = gist.id;
        gistUrl = gist.html_url || '';
        const merged = data
          ? this.studyStore.applySyncedState(data)
          : this.studyStore.getState();
        await this._updateSyncGist(gistId, merged, token);
      } else {
        const created = await this._createSyncGist(this.studyStore.getState(), token);
        gistId = created.id;
        gistUrl = created.html_url || '';
      }

      this.config = {
        token,
        gistId,
        username,
        gistUrl,
        lastSyncedAt: new Date().toISOString()
      };
      this._saveConfig();
      this.status = 'synced';
      this.lastError = null;
      this._notify();
      return { ok: true, username, discoveredExisting: Boolean(existing) };
    } catch (err) {
      this.status = this.isConnected() ? 'error' : 'disconnected';
      this.lastError = err?.message || 'Could not connect to GitHub.';
      this._notify();
      return { ok: false, error: this.lastError };
    }
  }

  /**
   * Two-way sync: pulls remote Gist, merges cleanly with local progress, and writes back.
   */
  async syncNow() {
    if (!this.isConnected() || this._inFlight) {
      return { ok: false, skipped: true };
    }

    this._inFlight = true;
    this.status = 'syncing';
    this.lastError = null;
    this._notify();

    try {
      let gistId = this.config.gistId;
      if (!gistId) {
        const existing = await this._findExistingSyncGist(this.config.token);
        if (existing) gistId = existing.id;
      }

      if (gistId) {
        const { gist, data } = await this._fetchGistContent(gistId, this.config.token);
        const merged = data
          ? this.studyStore.applySyncedState(data)
          : this.studyStore.getState();
        await this._updateSyncGist(gistId, merged, this.config.token);
        this.config.gistId = gist.id;
        this.config.gistUrl = gist.html_url || this.config.gistUrl;
      } else {
        const created = await this._createSyncGist(this.studyStore.getState(), this.config.token);
        this.config.gistId = created.id;
        this.config.gistUrl = created.html_url || '';
      }

      this.config.lastSyncedAt = new Date().toISOString();
      this._saveConfig();
      this.status = 'synced';
      this.lastError = null;
      this._notify();
      return { ok: true };
    } catch (err) {
      this.status = 'error';
      this.lastError = err?.message || 'Cloud sync failed.';
      this._notify();
      return { ok: false, error: this.lastError };
    } finally {
      this._inFlight = false;
    }
  }

  scheduleAutoSync(delayMs = 1500) {
    if (!this.isConnected()) return;
    if (this._pushTimer) clearTimeout(this._pushTimer);
    this._pushTimer = setTimeout(() => {
      this._pushTimer = null;
      this.syncNow();
    }, delayMs);
  }

  disconnect() {
    if (this._pushTimer) {
      clearTimeout(this._pushTimer);
      this._pushTimer = null;
    }
    this.config = { token: '', gistId: '', username: '', gistUrl: '', lastSyncedAt: null };
    this._saveConfig();
    this.status = 'disconnected';
    this.lastError = null;
    this._notify();
  }
}
