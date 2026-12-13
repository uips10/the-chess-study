import { describe, it, expect } from 'vitest';
import { Chess } from 'chess.js';
import { CURRICULUM_UNITS, getAllLessons } from '../src/data/curriculum.js';

describe('Curriculum integrity (6 units / 20 lessons)', () => {
  it('contains 6 units and 20 lessons with unique IDs', () => {
    expect(CURRICULUM_UNITS).toHaveLength(6);
    const lessons = getAllLessons();
    expect(lessons).toHaveLength(20);
    const ids = new Set(lessons.map((l) => l.id));
    expect(ids.size).toBe(20);
  });

  for (const unit of CURRICULUM_UNITS) {
    for (const lesson of unit.lessons) {
      describe(`${lesson.id}: ${lesson.title}`, () => {
        lesson.steps.forEach((step, idx) => {
          it(`step ${idx + 1} (${step.title}) has valid FEN and 100% legal expectedMoves`, () => {
            const chess = new Chess(step.fen);
            expect(chess.turn()).toBe(step.orientation);
            expect(step.expectedMoves.length).toBeGreaterThan(0);

            for (const uci of step.expectedMoves) {
              const probe = new Chess(step.fen);
              const move = probe.move({
                from: uci.slice(0, 2),
                to: uci.slice(2, 4),
                promotion: uci[4] || undefined
              });
              expect(move, `Expected legal move ${uci} in ${lesson.id} step ${idx + 1}`).toBeTruthy();

              if (step.acceptAnyCheckmate && uci === step.expectedMoves[0] && lesson.id === 'u3-checkmate') {
                expect(probe.isCheckmate()).toBe(true);
              }
            }
          });
        });
      });
    }
  }
});
