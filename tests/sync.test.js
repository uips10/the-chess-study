import { describe, it, expect } from 'vitest';
import { StudyStore, mergeStudyStates, createDefaultState } from '../src/state/store.js';
import { CloudSyncManager, SYNC_FILENAME } from '../src/state/cloudSync.js';

function createMockStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

function createFakeGitHubServer() {
  const gists = new Map();
  let nextId = 1;

  const fetchImpl = async (url, options = {}) => {
    const method = options.method || 'GET';
    const auth = options.headers?.Authorization || '';
    if (auth !== 'Bearer valid_token_123') {
      return { status: 401, ok: false, json: async () => ({ message: 'Bad credentials' }) };
    }

    if (url.endsWith('/user')) {
      return { status: 200, ok: true, json: async () => ({ login: 'uips10' }) };
    }

    if (url.includes('/gists?')) {
      return {
        status: 200,
        ok: true,
        json: async () => [...gists.values()]
      };
    }

    if (url.endsWith('/gists') && method === 'POST') {
      const body = JSON.parse(options.body);
      const id = `gist_${nextId++}`;
      const record = {
        id,
        html_url: `https://gist.github.com/uips10/${id}`,
        public: body.public,
        description: body.description,
        files: body.files
      };
      gists.set(id, record);
      return { status: 201, ok: true, json: async () => record };
    }

    const match = url.match(/\/gists\/(gist_\d+)$/);
    if (match) {
      const id = match[1];
      const record = gists.get(id);
      if (!record) return { status: 404, ok: false, json: async () => ({}) };
      if (method === 'GET') {
        return { status: 200, ok: true, json: async () => record };
      }
      if (method === 'PATCH') {
        const body = JSON.parse(options.body);
        record.files = { ...record.files, ...body.files };
        gists.set(id, record);
        return { status: 200, ok: true, json: async () => record };
      }
    }

    return { status: 404, ok: false, json: async () => ({}) };
  };

  return { fetchImpl, gists };
}

describe('Cross-device mergeStudyStates', () => {
  it('merges lessons, puzzles, streaks, games, and prefers newer rating/preferences', () => {
    const desktop = {
      ...createDefaultState(),
      updatedAt: '2026-12-13T10:00:00.000Z',
      completedLessons: ['u1-rook', 'u1-bishop'],
      lessonStepProgress: { 'u1-rook': 3, 'u1-queen': 1 },
      solvedPuzzles: ['p-m1-01'],
      puzzleRating: 840,
      bestPuzzleStreak: 2,
      gamesPlayed: 2,
      gamesWon: 1,
      xp: 145,
      preferences: { ...createDefaultState().preferences, boardTheme: 'walnut' }
    };

    const phone = {
      ...createDefaultState(),
      updatedAt: '2026-12-13T12:00:00.000Z',
      completedLessons: ['u1-rook', 'u1-knight'],
      lessonStepProgress: { 'u1-queen': 2 },
      solvedPuzzles: ['p-m1-02', 'p-fk-01'],
      puzzleRating: 895,
      bestPuzzleStreak: 4,
      gamesPlayed: 1,
      gamesWon: 1,
      xp: 160,
      preferences: { ...createDefaultState().preferences, boardTheme: 'forest' }
    };

    const merged = mergeStudyStates(desktop, phone);
    expect(merged.completedLessons).toEqual(
      expect.arrayContaining(['u1-rook', 'u1-bishop', 'u1-knight'])
    );
    expect(merged.completedLessons).toHaveLength(3);
    expect(merged.lessonStepProgress['u1-queen']).toBe(2);
    expect(merged.solvedPuzzles).toHaveLength(3);
    expect(merged.puzzleRating).toBe(895); // Phone was newer
    expect(merged.bestPuzzleStreak).toBe(4);
    expect(merged.preferences.boardTheme).toBe('forest');
    expect(merged.xp).toBeGreaterThanOrEqual(255); // 3*60 + 3*25
  });
});

describe('CloudSyncManager (GitHub Private Gist Sync)', () => {
  it('creates a private Gist on Device 1 and auto-discovers + merges on Device 2', async () => {
    const server = createFakeGitHubServer();

    // Device 1 (Computer): completes Lesson 1 and connects
    const computerStore = new StudyStore(createMockStorage());
    computerStore.completeLesson('u1-rook');
    const computerSync = new CloudSyncManager(computerStore, {
      storage: createMockStorage(),
      fetchImpl: server.fetchImpl
    });

    const res1 = await computerSync.connect('valid_token_123');
    expect(res1.ok).toBe(true);
    expect(res1.username).toBe('uips10');
    expect(res1.discoveredExisting).toBe(false);
    expect(server.gists.size).toBe(1);

    const createdGist = [...server.gists.values()][0];
    expect(createdGist.public).toBe(false); // Must be private/secret!
    expect(createdGist.files[SYNC_FILENAME]).toBeTruthy();

    // Device 2 (Phone): solves a puzzle locally, then connects with the same token
    const phoneStore = new StudyStore(createMockStorage());
    phoneStore.recordPuzzleResult('p-m1-01', 620, true, false);
    const phoneSync = new CloudSyncManager(phoneStore, {
      storage: createMockStorage(),
      fetchImpl: server.fetchImpl
    });

    const res2 = await phoneSync.connect('valid_token_123');
    expect(res2.ok).toBe(true);
    expect(res2.discoveredExisting).toBe(true);
    expect(server.gists.size).toBe(1); // Reused the exact same private Gist!

    // Phone now has BOTH computer's lesson AND phone's puzzle
    expect(phoneStore.getState().completedLessons).toContain('u1-rook');
    expect(phoneStore.getState().solvedPuzzles).toContain('p-m1-01');

    // Computer pulls latest and now also has phone's puzzle!
    const pullRes = await computerSync.syncNow();
    expect(pullRes.ok).toBe(true);
    expect(computerStore.getState().solvedPuzzles).toContain('p-m1-01');
    expect(computerStore.getState().completedLessons).toContain('u1-rook');
  });

  it('rejects invalid tokens gracefully with a clear error message', async () => {
    const server = createFakeGitHubServer();
    const store = new StudyStore(createMockStorage());
    const sync = new CloudSyncManager(store, {
      storage: createMockStorage(),
      fetchImpl: server.fetchImpl
    });

    const res = await sync.connect('bad_token');
    expect(res.ok).toBe(false);
    expect(res.error).toContain('Invalid or expired GitHub token');
    expect(sync.isConnected()).toBe(false);
  });
});
