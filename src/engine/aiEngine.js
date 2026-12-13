import { Chess } from 'chess.js';
import { PIECE_VALUES, squareToCoords } from './chessRules.js';

export const BOTS = [
  {
    id: 'woody',
    name: 'Woody',
    title: 'Friendly Novice',
    elo: 400,
    avatar: 'W',
    tagline: 'Plays casually and occasionally leaves pieces unguarded — ideal for your very first games.',
    depth: 1,
    quiescence: false,
    noiseCp: 240,
    blunderChance: 0.28,
    useBook: false
  },
  {
    id: 'clara',
    name: 'Clara',
    title: 'Club Beginner',
    elo: 800,
    avatar: 'C',
    tagline: 'Develops pieces sensibly and takes free captures, while still allowing beginner tactics.',
    depth: 2,
    quiescence: false,
    noiseCp: 85,
    blunderChance: 0.1,
    useBook: true
  },
  {
    id: 'viktor',
    name: 'Viktor',
    title: 'Tactical Amateur',
    elo: 1200,
    avatar: 'V',
    tagline: 'Spots forks, pins, and hanging pieces. Rewards solid opening play and careful calculation.',
    depth: 2,
    quiescence: true,
    noiseCp: 22,
    blunderChance: 0,
    useBook: true
  },
  {
    id: 'elena',
    name: 'Elena',
    title: 'Chess Master',
    elo: 1600,
    avatar: 'E',
    tagline: 'Strong positional and tactical play with opening theory and sharp endgame calculation.',
    depth: 3,
    quiescence: true,
    noiseCp: 0,
    blunderChance: 0,
    useBook: true
  }
];

export function getBotById(id) {
  return BOTS.find((b) => b.id === id) || BOTS[0];
}

// Piece-square tables from White's perspective (row 0 = rank 8, row 7 = rank 1)
const PST = {
  p: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [12, 12, 22, 32, 32, 22, 12, 12],
    [6, 6, 12, 28, 28, 12, 6, 6],
    [0, 0, 4, 24, 24, 4, 0, 0],
    [4, -4, -8, 2, 2, -8, -4, 4],
    [6, 10, 10, -18, -18, 10, 10, 6],
    [0, 0, 0, 0, 0, 0, 0, 0]
  ],
  n: [
    [-45, -35, -25, -25, -25, -25, -35, -45],
    [-35, -15, 0, 4, 4, 0, -15, -35],
    [-25, 4, 14, 18, 18, 14, 4, -25],
    [-25, 6, 18, 22, 22, 18, 6, -25],
    [-25, 2, 16, 22, 22, 16, 2, -25],
    [-25, 6, 12, 16, 16, 12, 6, -25],
    [-35, -15, 0, 4, 4, 0, -15, -35],
    [-45, -30, -25, -25, -25, -25, -30, -45]
  ],
  b: [
    [-20, -10, -10, -10, -10, -10, -10, -20],
    [-10, 2, 0, 0, 0, 0, 2, -10],
    [-10, 4, 10, 12, 12, 10, 4, -10],
    [-10, 6, 10, 14, 14, 10, 6, -10],
    [-10, 2, 12, 14, 14, 12, 2, -10],
    [-10, 10, 10, 10, 10, 10, 10, -10],
    [-10, 8, 0, 0, 0, 0, 8, -10],
    [-20, -10, -10, -10, -10, -10, -10, -20]
  ],
  r: [
    [0, 0, 2, 4, 4, 2, 0, 0],
    [8, 12, 12, 12, 12, 12, 12, 8],
    [-4, 0, 0, 0, 0, 0, 0, -4],
    [-4, 0, 0, 0, 0, 0, 0, -4],
    [-4, 0, 0, 0, 0, 0, 0, -4],
    [-4, 0, 0, 0, 0, 0, 0, -4],
    [-4, 0, 0, 0, 0, 0, 0, -4],
    [0, 0, 2, 8, 8, 2, 0, 0]
  ],
  q: [
    [-20, -10, -10, -5, -5, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 6, 6, 6, 6, 0, -10],
    [-5, 0, 6, 8, 8, 6, 0, -5],
    [0, 0, 6, 8, 8, 6, 0, -5],
    [-10, 5, 6, 6, 6, 6, 0, -10],
    [-10, 0, 5, 0, 0, 0, 0, -10],
    [-20, -10, -10, -5, -5, -10, -10, -20]
  ],
  k_mg: [
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-20, -30, -30, -40, -40, -30, -30, -20],
    [-10, -20, -20, -20, -20, -20, -20, -10],
    [16, 18, 0, 0, 0, 0, 18, 16],
    [22, 32, 12, 0, 0, 12, 32, 22]
  ],
  k_eg: [
    [-40, -25, -20, -15, -15, -20, -25, -40],
    [-25, -10, 0, 4, 4, 0, -10, -25],
    [-20, 0, 14, 20, 20, 14, 0, -20],
    [-15, 4, 20, 26, 26, 20, 4, -15],
    [-15, 4, 20, 26, 26, 20, 4, -15],
    [-20, 0, 14, 20, 20, 14, 0, -20],
    [-25, -10, 0, 4, 4, 0, -10, -25],
    [-40, -25, -20, -15, -15, -20, -25, -40]
  ]
};

const MATE_SCORE = 100000;

// Compact opening book map keyed by space-separated SAN prefix -> good book replies
const SIMPLE_BOOK = {
  '': ['e4', 'd4', 'Nf3', 'c4'],
  'e4': ['e5', 'c5', 'e6', 'c6'],
  'd4': ['d5', 'Nf6'],
  'e4 e5': ['Nf3', 'Bc4', 'Nc3'],
  'e4 e5 Nf3': ['Nc6', 'Nf6'],
  'e4 e5 Nf3 Nc6': ['Bc4', 'Bb5', 'd4'],
  'e4 e5 Nf3 Nc6 Bc4': ['Bc5', 'Nf6'],
  'e4 c5': ['Nf3', 'Nc3'],
  'e4 c5 Nf3': ['d6', 'Nc6', 'e6'],
  'e4 e6': ['d4'],
  'e4 e6 d4': ['d5'],
  'e4 c6': ['d4'],
  'e4 c6 d4': ['d5'],
  'd4 d5': ['c4', 'Bf4', 'Nf3'],
  'd4 d5 c4': ['e6', 'c6'],
  'd4 Nf6': ['c4', 'Bf4', 'Nf3'],
  'd4 Nf6 c4': ['e6', 'g6'],
  'Nf3': ['d5', 'Nf6']
};

/**
 * Static board evaluation in centipawns from White's perspective.
 */
export function evaluateBoard(chess) {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -MATE_SCORE : MATE_SCORE;
  }
  if (chess.isDraw() || chess.isStalemate() || chess.isInsufficientMaterial()) {
    return 0;
  }

  const board = chess.board();
  let whiteMaterial = 0;
  let blackMaterial = 0;
  let whiteBishops = 0;
  let blackBishops = 0;

  // First pass: non-king material to determine middlegame vs endgame phase
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p || p.type === 'k') continue;
      if (p.color === 'w') {
        whiteMaterial += PIECE_VALUES[p.type];
        if (p.type === 'b') whiteBishops++;
      } else {
        blackMaterial += PIECE_VALUES[p.type];
        if (p.type === 'b') blackBishops++;
      }
    }
  }

  const totalNonPawn = whiteMaterial + blackMaterial;
  const isEndgame = totalNonPawn < 2600;

  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;

      const pstRow = p.color === 'w' ? r : 7 - r;
      const baseVal = PIECE_VALUES[p.type];
      let positional = 0;

      if (p.type === 'k') {
        positional = isEndgame ? PST.k_eg[pstRow][c] : PST.k_mg[pstRow][c];
      } else {
        positional = PST[p.type][pstRow][c];
      }

      const pieceScore = baseVal + positional;
      if (p.color === 'w') score += pieceScore;
      else score -= pieceScore;
    }
  }

  // Bishop pair bonus
  if (whiteBishops >= 2) score += 30;
  if (blackBishops >= 2) score -= 30;

  // Small tempo bonus
  score += chess.turn() === 'w' ? 8 : -8;

  return score;
}

function scoreMoveOrder(move) {
  let score = 0;
  if (move.captured) {
    // MVV-LVA: prioritize capturing high-value pieces with low-value pieces
    score += 10 * PIECE_VALUES[move.captured] - PIECE_VALUES[move.piece] + 10000;
  }
  if (move.promotion) {
    score += PIECE_VALUES[move.promotion] + 8000;
  }
  if (move.san.includes('#')) score += 100000;
  else if (move.san.includes('+')) score += 500;
  if (move.flags.includes('k') || move.flags.includes('q')) score += 300;
  return score;
}

function orderMoves(moves) {
  return moves.sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));
}

function quiescence(chess, alpha, beta, colorSign, qDepth, state) {
  state.nodes++;
  const standPat = colorSign * evaluateBoard(chess);
  if (qDepth <= 0 || state.nodes >= state.maxNodes) return standPat;

  if (standPat >= beta) return beta;
  if (alpha < standPat) alpha = standPat;

  const tacticalMoves = orderMoves(
    chess.moves({ verbose: true }).filter((m) => m.captured || m.promotion)
  );

  for (const move of tacticalMoves) {
    if (state.nodes >= state.maxNodes) break;
    chess.move(move);
    const score = -quiescence(chess, -beta, -alpha, -colorSign, qDepth - 1, state);
    chess.undo();

    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }

  return alpha;
}

function negamax(chess, depth, alpha, beta, colorSign, ply, useQuiescence, state) {
  state.nodes++;

  if (chess.isCheckmate()) {
    return -MATE_SCORE + ply;
  }
  if (chess.isDraw() || chess.isStalemate() || chess.isInsufficientMaterial()) {
    return 0;
  }
  if (depth <= 0 || state.nodes >= state.maxNodes) {
    if (useQuiescence && state.nodes < state.maxNodes) {
      return quiescence(chess, alpha, beta, colorSign, 2, state);
    }
    return colorSign * evaluateBoard(chess);
  }

  const moves = orderMoves(chess.moves({ verbose: true }));
  let best = -Infinity;

  for (const move of moves) {
    chess.move(move);
    const score = -negamax(chess, depth - 1, -beta, -alpha, -colorSign, ply + 1, useQuiescence, state);
    chess.undo();

    if (score > best) best = score;
    if (score > alpha) alpha = score;
    if (alpha >= beta) break;
  }

  return best;
}

function scoreToMateIn(scoreForMover) {
  const abs = Math.abs(scoreForMover);
  if (abs < MATE_SCORE - 500) return null;
  const plies = MATE_SCORE - abs;
  const moves = Math.max(1, Math.ceil(plies / 2));
  return scoreForMover > 0 ? moves : -moves;
}

/**
 * Synchronous search returning top candidate moves ranked from best to worst.
 */
export function analyzePosition(fen, options = {}) {
  const {
    depth = 2,
    quiescence: useQuiescence = true,
    maxNodes = 18000,
    topN = 3
  } = options;

  const chess = new Chess(fen);
  const turn = chess.turn();
  const colorSign = turn === 'w' ? 1 : -1;

  if (chess.isGameOver()) {
    const rawEval = evaluateBoard(chess);
    return {
      scoreCp: rawEval,
      scoreForMover: colorSign * rawEval,
      mateIn: chess.isCheckmate() ? 0 : null,
      bestMove: null,
      topMoves: [],
      nodes: 1
    };
  }

  const moves = orderMoves(chess.moves({ verbose: true }));
  const state = { nodes: 0, maxNodes };
  const scored = [];

  for (const move of moves) {
    chess.move(move);
    let scoreForMover;
    if (chess.isCheckmate()) {
      scoreForMover = MATE_SCORE - 1;
    } else {
      scoreForMover = -negamax(
        chess,
        Math.max(0, depth - 1),
        -MATE_SCORE - 100,
        MATE_SCORE + 100,
        -colorSign,
        1,
        useQuiescence,
        state
      );
    }
    chess.undo();

    scored.push({
      move,
      san: move.san,
      from: move.from,
      to: move.to,
      promotion: move.promotion || null,
      scoreForMover,
      scoreCp: colorSign * scoreForMover,
      mateIn: scoreToMateIn(scoreForMover)
    });
  }

  scored.sort((a, b) => b.scoreForMover - a.scoreForMover);
  const best = scored[0];

  return {
    scoreCp: best.scoreCp,
    scoreForMover: best.scoreForMover,
    mateIn: best.mateIn,
    bestMove: best,
    topMoves: scored.slice(0, topN),
    allMoves: scored,
    nodes: state.nodes
  };
}

/**
 * Selects a move for a specific bot personality with realistic difficulty calibration.
 */
export function chooseBotMove(fen, botId = 'clara', moveHistorySans = []) {
  const bot = getBotById(botId);
  const chess = new Chess(fen);
  if (chess.isGameOver()) return null;

  // Check opening book for Clara / Viktor / Elena
  if (bot.useBook && moveHistorySans.length <= 6) {
    const key = moveHistorySans.join(' ');
    const bookReplies = SIMPLE_BOOK[key];
    if (bookReplies && bookReplies.length > 0) {
      const legalSans = new Set(chess.moves());
      const validBook = bookReplies.filter((san) => legalSans.has(san));
      if (validBook.length > 0) {
        const chosenSan = validBook[Math.floor(Math.random() * validBook.length)];
        const moveObj = chess.move(chosenSan);
        return {
          move: moveObj,
          san: moveObj.san,
          from: moveObj.from,
          to: moveObj.to,
          promotion: moveObj.promotion || null,
          fromBook: true
        };
      }
    }
  }

  const analysis = analyzePosition(fen, {
    depth: bot.depth,
    quiescence: bot.quiescence,
    maxNodes: bot.depth >= 3 ? 28000 : 12000,
    topN: 8
  });

  const candidates = analysis.allMoves;
  if (!candidates || candidates.length === 0) return null;

  // Always play immediate checkmate if available (except Woody occasionally misses it)
  if (candidates[0].scoreForMover >= MATE_SCORE - 5 && Math.random() > bot.blunderChance * 0.5) {
    return candidates[0];
  }

  // Simulate beginner mistakes for lower bots
  if (bot.blunderChance > 0 && candidates.length > 2 && Math.random() < bot.blunderChance) {
    const poolEnd = Math.min(candidates.length, 7);
    const idx = 1 + Math.floor(Math.random() * (poolEnd - 1));
    return candidates[idx];
  }

  if (bot.noiseCp > 0) {
    const noisy = candidates.slice(0, 8).map((c) => ({
      ...c,
      noisyScore: c.scoreForMover + (Math.random() * 2 - 1) * bot.noiseCp
    }));
    noisy.sort((a, b) => b.noisyScore - a.noisyScore);
    return noisy[0];
  }

  return candidates[0];
}

/**
 * Async wrapper yielding a frame so UI transitions stay responsive.
 */
export function getBotMoveAsync(fen, botId, moveHistorySans = [], delayMs = 340) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(chooseBotMove(fen, botId, moveHistorySans));
    }, delayMs);
  });
}

export function formatEvalScore(scoreCp, mateIn) {
  if (mateIn !== null && mateIn !== undefined) {
    if (mateIn === 0) return '#';
    return mateIn > 0 ? `M${mateIn}` : `-M${Math.abs(mateIn)}`;
  }
  const pawns = scoreCp / 100;
  const sign = pawns > 0.05 ? '+' : '';
  return `${sign}${pawns.toFixed(1)}`;
}

/**
 * Converts centipawn eval (White's perspective) into a 0..100 bar percentage for White.
 */
export function evalToWhitePercent(scoreCp, mateIn, turn = 'w') {
  if (mateIn !== null && mateIn !== undefined) {
    if (mateIn === 0) return turn === 'w' ? 0 : 100;
    const whiteWinning = (turn === 'w' && mateIn > 0) || (turn === 'b' && mateIn < 0);
    return whiteWinning ? 97 : 3;
  }
  const clamped = Math.max(-1000, Math.min(1000, scoreCp));
  // Smooth sigmoid mapping so small advantages are clearly visible
  const pct = 50 + 46 * Math.tanh(clamped / 420);
  return Math.max(4, Math.min(96, pct));
}
