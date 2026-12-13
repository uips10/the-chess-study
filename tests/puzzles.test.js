import { describe, it, expect } from 'vitest';
import { Chess } from 'chess.js';
import { PUZZLES, PUZZLE_THEMES } from '../src/data/puzzles.js';

describe('Tactical Puzzles bank (28 puzzles across 7 themes)', () => {
  it('has 28 unique puzzles covering every theme', () => {
    expect(PUZZLES).toHaveLength(28);
    const ids = new Set(PUZZLES.map((p) => p.id));
    expect(ids.size).toBe(28);

    const themes = PUZZLE_THEMES.filter((t) => t !== 'All');
    for (const theme of themes) {
      const count = PUZZLES.filter((p) => p.theme === theme).length;
      expect(count, `Theme ${theme} should have 4 puzzles`).toBe(4);
    }
  });

  for (const puzzle of PUZZLES) {
    it(`${puzzle.id} (${puzzle.title}) has valid FEN, legal full solution, and exact mate check`, () => {
      const chess = new Chess(puzzle.fen);
      expect(puzzle.solution.length).toBeGreaterThan(0);
      expect(puzzle.solution.length % 2).toBe(1); // Player makes first and final move

      for (let i = 0; i < puzzle.solution.length; i++) {
        const uci = puzzle.solution[i];
        const move = chess.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci[4] || undefined
        });
        expect(move, `Move ${uci} (ply ${i}) should be legal in ${puzzle.id}`).toBeTruthy();

        // For 2-move mate puzzles, verify opponent reply is truly forced or legal
        if (puzzle.theme === 'Mate in 2' && i === 0) {
          const replies = chess.moves({ verbose: true });
          expect(replies.length, `Mate in 2 ${puzzle.id} first move should force 1 reply`).toBe(1);
        }
      }

      if (puzzle.expectMate) {
        expect(chess.isCheckmate(), `${puzzle.id} must end in exact checkmate`).toBe(true);
      }
    });
  }
});
