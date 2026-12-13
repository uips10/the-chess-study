import { describe, it, expect } from 'vitest';
import { Chess } from 'chess.js';
import { analyzePosition, chooseBotMove, BOTS } from '../src/engine/aiEngine.js';
import { analyzePlayerMove, buildPostGameSummary } from '../src/engine/coachAnalyzer.js';
import { computeControlMap, findHangingPieces } from '../src/engine/chessRules.js';
import { identifyOpening } from '../src/data/openings.js';

describe('AI Engine & Chess Rules', () => {
  it('finds forced Mate in 1 immediately', () => {
    const fen = '6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1';
    const result = analyzePosition(fen, { depth: 2, quiescence: true });
    expect(result.bestMove).toBeTruthy();
    expect(result.bestMove.san).toBe('Qd8#');
    expect(result.mateIn).toBe(1);
  });

  it('captures a free hanging Queen', () => {
    const fen = '4k3/8/8/4q3/8/8/4R3/4K3 w - - 0 1';
    const result = analyzePosition(fen, { depth: 2, quiescence: true });
    expect(result.bestMove.from).toBe('e2');
    expect(result.bestMove.to).toBe('e5');
  });

  it('produces legal moves across all 4 bot tiers', () => {
    const fen = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3';
    for (const bot of BOTS) {
      const pick = chooseBotMove(fen, bot.id, ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4']);
      expect(pick).toBeTruthy();
      const verify = new Chess(fen);
      expect(verify.move({ from: pick.from, to: pick.to, promotion: pick.promotion || undefined })).toBeTruthy();
    }
  });

  it('detects hanging pieces and computes board control heatmap accurately', () => {
    const chess = new Chess('4k3/8/8/4q3/8/8/4R3/4K3 w - - 0 1');
    const blackHanging = findHangingPieces(chess, 'b');
    expect(blackHanging.some((h) => h.square === 'e5' && h.type === 'q')).toBe(true);

    const control = computeControlMap(new Chess());
    expect(control.e3.white).toBeGreaterThan(0);
    expect(control.e6.black).toBeGreaterThan(0);
  });
});

describe('Coach Analyzer & Opening Recognizer', () => {
  it('flags hanging a Queen as a Blunder and triggers Blunder Shield', () => {
    const fenBefore = 'rnb1kbnr/pppp1ppp/8/4p3/4P2q/2N5/PPPP1PPP/R1BQKBNR w KQkq - 2 3';
    const chess = new Chess(fenBefore);
    // White blunders Queen to g4 where Black's Queen on h4 captures it for free
    const blunderMove = chess.move('Qg4');
    const analysis = analyzePlayerMove(fenBefore, blunderMove, chess.fen(), 3);

    expect(analysis.classification).toBe('blunder');
    expect(analysis.blunderShield).toBe(true);
    expect(analysis.explanation.toLowerCase()).toContain('queen');
  });

  it('praises good opening development (1.e4)', () => {
    const fenBefore = new Chess().fen();
    const chess = new Chess(fenBefore);
    const move = chess.move('e4');
    const analysis = analyzePlayerMove(fenBefore, move, chess.fen(), 1);

    expect(['brilliant', 'great', 'good']).toContain(analysis.classification);
    expect(analysis.blunderShield).toBe(false);
    expect(analysis.explanation.length).toBeGreaterThan(15);
  });

  it('recognizes classic openings accurately', () => {
    const italian = identifyOpening(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4']);
    expect(italian.eco).toBe('C50');
    expect(italian.name).toBe('Italian Game');
    expect(italian.continuations.length).toBeGreaterThan(0);

    const qg = identifyOpening(['d4', 'd5', 'c4']);
    expect(qg.name).toBe('Queen’s Gambit');
  });

  it('computes post-game accuracy summary cleanly', () => {
    const summary = buildPostGameSummary(
      [
        { ply: 0, san: 'e4', color: 'w', analysis: { classification: 'great', cpLoss: 5, explanation: 'Good', badge: { label: 'Great', tone: 'good' } } },
        { ply: 2, san: 'Qh5', color: 'w', analysis: { classification: 'blunder', cpLoss: 420, explanation: 'Blunder', badge: { label: 'Blunder', tone: 'danger' } } }
      ],
      'w'
    );
    expect(summary.totalPlayerMoves).toBe(2);
    expect(summary.counts.great).toBe(1);
    expect(summary.counts.blunder).toBe(1);
    expect(summary.keyMoments).toHaveLength(1);
  });
});
