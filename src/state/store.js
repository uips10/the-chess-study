/**
 * Local-first reactive progress store with localStorage persistence and JSON backup/restore.
 */

export const STORAGE_KEY = 'the_chess_study_v1';

export const RANKS = [
  { name: 'Novice', minXp: 0 },
  { name: 'Apprentice', minXp: 180 },
  { name: 'Club Player', minXp: 450 },
  { name: 'Tactician', minXp: 850 },
  { name: 'Candidate Master', minXp: 1400 },
  { name: 'Grandmaster Student', minXp: 2100 }
];

export function createDefaultState() {
  return {
    version: 1,
    updatedAt: null,
    completedLessons: [],
    lessonStepProgress: {},
    solvedPuzzles: [],
    puzzleRating: 800,
    puzzleStreak: 0,
    bestPuzzleStreak: 0,
    gamesPlayed: 0,
    gamesWon: 0,
    recentGames: [],
    xp: 0,
    preferences: {
      boardTheme: 'walnut',
      soundEnabled: true,
      coachEnabled: true,
      blunderShield: true,
      showCoordinates: true,
      showThreats: false
    }
  };
}

/**
 * Intelligently merges progress snapshots from two devices without losing completed
 * lessons, solved puzzles, streaks, or games from either device.
 */
export function mergeStudyStates(localState, remoteState) {
  if (!remoteState || typeof remoteState !== 'object') return localState;
  if (!localState || typeof localState !== 'object') return remoteState;

  const localTs = localState.updatedAt ? Date.parse(localState.updatedAt) || 0 : 0;
  const remoteTs = remoteState.updatedAt ? Date.parse(remoteState.updatedAt) || 0 : 0;
  const newer = remoteTs > localTs ? remoteState : localState;
  const older = remoteTs > localTs ? localState : remoteState;

  const completedLessons = [
    ...new Set([...(localState.completedLessons || []), ...(remoteState.completedLessons || [])])
  ];

  const lessonStepProgress = { ...(older.lessonStepProgress || {}) };
  for (const [lessonId, step] of Object.entries(newer.lessonStepProgress || {})) {
    lessonStepProgress[lessonId] = Math.max(lessonStepProgress[lessonId] || 0, Number(step) || 0);
  }
  for (const [lessonId, step] of Object.entries(localState.lessonStepProgress || {})) {
    lessonStepProgress[lessonId] = Math.max(lessonStepProgress[lessonId] || 0, Number(step) || 0);
  }

  const solvedPuzzles = [
    ...new Set([...(localState.solvedPuzzles || []), ...(remoteState.solvedPuzzles || [])])
  ];

  // Deduplicate recent games by timestamp + botName
  const seenGames = new Set();
  const mergedGames = [...(localState.recentGames || []), ...(remoteState.recentGames || [])]
    .filter((g) => {
      if (!g || typeof g !== 'object') return false;
      const key = `${g.date || ''}|${g.botName || ''}|${g.outcome || ''}|${g.moves || 0}`;
      if (seenGames.has(key)) return false;
      seenGames.add(key);
      return true;
    })
    .sort((a, b) => (Date.parse(b.date || '') || 0) - (Date.parse(a.date || '') || 0))
    .slice(0, 12);

  const gamesPlayed = Math.max(
    localState.gamesPlayed || 0,
    remoteState.gamesPlayed || 0,
    mergedGames.length
  );
  const gamesWon = Math.max(
    localState.gamesWon || 0,
    remoteState.gamesWon || 0,
    mergedGames.filter((g) => g.outcome === 'win').length
  );

  const minXpFloor = completedLessons.length * 60 + solvedPuzzles.length * 25;
  const xp = Math.max(localState.xp || 0, remoteState.xp || 0, minXpFloor);

  const mergedUpdatedAt = new Date(Math.max(localTs, remoteTs, Date.now())).toISOString();

  return {
    version: 1,
    updatedAt: mergedUpdatedAt,
    completedLessons,
    lessonStepProgress,
    solvedPuzzles,
    puzzleRating: newer.puzzleRating ?? localState.puzzleRating ?? 800,
    puzzleStreak: newer.puzzleStreak ?? localState.puzzleStreak ?? 0,
    bestPuzzleStreak: Math.max(
      localState.bestPuzzleStreak || 0,
      remoteState.bestPuzzleStreak || 0
    ),
    gamesPlayed,
    gamesWon,
    recentGames: mergedGames,
    xp,
    preferences: {
      ...createDefaultState().preferences,
      ...(older.preferences || {}),
      ...(newer.preferences || {})
    }
  };
}

function getStorage(customStorage) {
  if (customStorage) return customStorage;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const probeKey = '__chess_study_probe__';
      window.localStorage.setItem(probeKey, '1');
      window.localStorage.removeItem(probeKey);
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function getRankInfo(xp) {
  let current = RANKS[0];
  let next = RANKS[1] || null;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      current = RANKS[i];
      next = RANKS[i + 1] || null;
    }
  }
  const progressPct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;

  return { current, next, progressPct };
}

export class StudyStore {
  constructor(customStorage = null) {
    this.storage = getStorage(customStorage);
    this.listeners = new Set();
    this.mutationListeners = new Set();
    this.state = this._load();
  }

  _load() {
    const fallback = createDefaultState();
    if (!this.storage) return fallback;
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return this._mergeValidState(parsed);
    } catch {
      return fallback;
    }
  }

  _mergeValidState(parsed) {
    const base = createDefaultState();
    if (!parsed || typeof parsed !== 'object') return base;
    return {
      ...base,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
      completedLessons: Array.isArray(parsed.completedLessons)
        ? [...new Set(parsed.completedLessons.filter((x) => typeof x === 'string'))]
        : base.completedLessons,
      lessonStepProgress:
        parsed.lessonStepProgress && typeof parsed.lessonStepProgress === 'object'
          ? { ...parsed.lessonStepProgress }
          : base.lessonStepProgress,
      solvedPuzzles: Array.isArray(parsed.solvedPuzzles)
        ? [...new Set(parsed.solvedPuzzles.filter((x) => typeof x === 'string'))]
        : base.solvedPuzzles,
      puzzleRating:
        typeof parsed.puzzleRating === 'number' && Number.isFinite(parsed.puzzleRating)
          ? Math.max(400, Math.min(2600, Math.round(parsed.puzzleRating)))
          : base.puzzleRating,
      puzzleStreak:
        typeof parsed.puzzleStreak === 'number' && parsed.puzzleStreak >= 0
          ? Math.round(parsed.puzzleStreak)
          : 0,
      bestPuzzleStreak:
        typeof parsed.bestPuzzleStreak === 'number' && parsed.bestPuzzleStreak >= 0
          ? Math.round(parsed.bestPuzzleStreak)
          : 0,
      gamesPlayed:
        typeof parsed.gamesPlayed === 'number' && parsed.gamesPlayed >= 0
          ? Math.round(parsed.gamesPlayed)
          : 0,
      gamesWon:
        typeof parsed.gamesWon === 'number' && parsed.gamesWon >= 0
          ? Math.round(parsed.gamesWon)
          : 0,
      recentGames: Array.isArray(parsed.recentGames) ? parsed.recentGames.slice(0, 12) : [],
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? Math.round(parsed.xp) : 0,
      preferences: {
        ...base.preferences,
        ...(parsed.preferences && typeof parsed.preferences === 'object' ? parsed.preferences : {})
      }
    };
  }

  _persist({ isLocalMutation = true } = {}) {
    if (isLocalMutation) {
      this.state = { ...this.state, updatedAt: new Date().toISOString() };
    }
    if (this.storage) {
      try {
        this.storage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch {
        // Ignore quota errors in private browsing
      }
    }
    for (const fn of this.listeners) {
      fn(this.state);
    }
    if (isLocalMutation) {
      for (const fn of this.mutationListeners) {
        fn(this.state);
      }
    }
  }

  getState() {
    return this.state;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  subscribeMutations(fn) {
    this.mutationListeners.add(fn);
    return () => this.mutationListeners.delete(fn);
  }

  applySyncedState(remoteParsed) {
    const cleanRemote = this._mergeValidState(remoteParsed);
    this.state = mergeStudyStates(this.state, cleanRemote);
    this._persist({ isLocalMutation: false });
    return this.state;
  }

  setPreference(key, value) {
    this.state = {
      ...this.state,
      preferences: {
        ...this.state.preferences,
        [key]: value
      }
    };
    this._persist();
  }

  recordLessonStep(lessonId, stepIndex) {
    const prev = this.state.lessonStepProgress[lessonId] || 0;
    if (stepIndex > prev) {
      this.state = {
        ...this.state,
        lessonStepProgress: {
          ...this.state.lessonStepProgress,
          [lessonId]: stepIndex
        }
      };
      this._persist();
    }
  }

  completeLesson(lessonId) {
    const alreadyDone = this.state.completedLessons.includes(lessonId);
    const completedLessons = alreadyDone
      ? this.state.completedLessons
      : [...this.state.completedLessons, lessonId];
    const xpGain = alreadyDone ? 0 : 60;

    this.state = {
      ...this.state,
      completedLessons,
      xp: this.state.xp + xpGain
    };
    this._persist();
    return { alreadyDone, xpGain };
  }

  recordPuzzleResult(puzzleId, puzzleElo, solved, usedHint = false) {
    const currentRating = this.state.puzzleRating;
    const expected = 1 / (1 + Math.pow(10, (puzzleElo - currentRating) / 400));
    const K = 28;
    let delta;
    if (solved) {
      const raw = Math.round(K * (1 - expected));
      delta = usedHint ? Math.max(2, Math.round(raw * 0.45)) : Math.max(6, raw);
    } else {
      delta = Math.min(-5, Math.round(K * (0 - expected)));
    }

    const newRating = Math.max(400, Math.min(2400, currentRating + delta));
    const alreadySolved = this.state.solvedPuzzles.includes(puzzleId);
    const solvedPuzzles =
      solved && !alreadySolved
        ? [...this.state.solvedPuzzles, puzzleId]
        : this.state.solvedPuzzles;

    const puzzleStreak = solved ? this.state.puzzleStreak + 1 : 0;
    const bestPuzzleStreak = Math.max(this.state.bestPuzzleStreak, puzzleStreak);
    const xpGain = solved ? (alreadySolved ? 5 : 25) : 0;

    this.state = {
      ...this.state,
      puzzleRating: newRating,
      solvedPuzzles,
      puzzleStreak,
      bestPuzzleStreak,
      xp: this.state.xp + xpGain
    };
    this._persist();

    return { delta, newRating, xpGain, puzzleStreak };
  }

  recordGameResult({ botName, botElo, playerColor, outcome, accuracy, moves }) {
    const won = outcome === 'win';
    const entry = {
      botName,
      botElo,
      playerColor,
      outcome,
      accuracy,
      moves,
      date: new Date().toISOString()
    };

    const xpGain = won ? 50 : outcome === 'draw' ? 30 : 20;
    this.state = {
      ...this.state,
      gamesPlayed: this.state.gamesPlayed + 1,
      gamesWon: this.state.gamesWon + (won ? 1 : 0),
      recentGames: [entry, ...this.state.recentGames].slice(0, 12),
      xp: this.state.xp + xpGain
    };
    this._persist();
    return { xpGain };
  }

  exportJson() {
    return JSON.stringify(this.state, null, 2);
  }

  importJson(jsonText) {
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      return { ok: false, error: 'Invalid JSON file format.' };
    }
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return { ok: false, error: 'Backup file does not match The Chess Study format.' };
    }
    this.state = this._mergeValidState(parsed);
    this._persist();
    return { ok: true };
  }

  reset() {
    this.state = createDefaultState();
    this._persist();
  }
}

export const store = new StudyStore();
