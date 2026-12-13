import { describe, it, expect } from 'vitest';
import { StudyStore, getRankInfo } from '../src/state/store.js';

function createMockStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

describe('StudyStore persistence, Elo rating, and JSON backup', () => {
  it('tracks completed lessons, awards XP once, and persists to storage', () => {
    const storage = createMockStorage();
    const store = new StudyStore(storage);

    const first = store.completeLesson('u1-rook');
    expect(first.alreadyDone).toBe(false);
    expect(first.xpGain).toBe(60);

    const duplicate = store.completeLesson('u1-rook');
    expect(duplicate.alreadyDone).toBe(true);
    expect(duplicate.xpGain).toBe(0);

    // Reload from same storage
    const reloaded = new StudyStore(storage);
    expect(reloaded.getState().completedLessons).toContain('u1-rook');
    expect(reloaded.getState().xp).toBe(60);
  });

  it('updates puzzle Elo rating and streaks properly', () => {
    const store = new StudyStore(createMockStorage());
    const startRating = store.getState().puzzleRating;

    const win = store.recordPuzzleResult('p-m1-01', 900, true, false);
    expect(win.delta).toBeGreaterThan(0);
    expect(win.newRating).toBeGreaterThan(startRating);
    expect(win.puzzleStreak).toBe(1);

    const loss = store.recordPuzzleResult('p-m1-02', 700, false, false);
    expect(loss.delta).toBeLessThan(0);
    expect(loss.puzzleStreak).toBe(0);
    expect(store.getState().bestPuzzleStreak).toBe(1);
  });

  it('exports and imports JSON backups cleanly and rejects corrupted files', () => {
    const storeA = new StudyStore(createMockStorage());
    storeA.completeLesson('u1-rook');
    storeA.setPreference('boardTheme', 'forest');
    const json = storeA.exportJson();

    const storeB = new StudyStore(createMockStorage());
    const okRes = storeB.importJson(json);
    expect(okRes.ok).toBe(true);
    expect(storeB.getState().completedLessons).toContain('u1-rook');
    expect(storeB.getState().preferences.boardTheme).toBe('forest');

    const badRes = storeB.importJson('{not valid json');
    expect(badRes.ok).toBe(false);

    const wrongVersion = storeB.importJson(JSON.stringify({ version: 99 }));
    expect(wrongVersion.ok).toBe(false);
  });

  it('computes Chess Club Rank progression from XP', () => {
    expect(getRankInfo(0).current.name).toBe('Novice');
    expect(getRankInfo(200).current.name).toBe('Apprentice');
    expect(getRankInfo(2500).current.name).toBe('Grandmaster Student');
  });
});
