import { Chess } from 'chess.js';

export const PIECE_VALUES = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000
};

export const PIECE_MATERIAL = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0
};

export const PIECE_NAMES = {
  p: 'Pawn',
  n: 'Knight',
  b: 'Bishop',
  r: 'Rook',
  q: 'Queen',
  k: 'King'
};

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
export const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export const ALL_SQUARES = [];
for (const rank of RANKS) {
  for (const file of FILES) {
    ALL_SQUARES.push(`${file}${rank}`);
  }
}

export const CENTER_SQUARES = new Set(['d4', 'd5', 'e4', 'e5']);
export const EXTENDED_CENTER = new Set([
  'c3', 'd3', 'e3', 'f3',
  'c4', 'd4', 'e4', 'f4',
  'c5', 'd5', 'e5', 'f5',
  'c6', 'd6', 'e6', 'f6'
]);

const KNIGHT_OFFSETS = [
  [-2, -1], [-2, 1], [-1, -2], [-1, 2],
  [1, -2], [1, 2], [2, -1], [2, 1]
];

const KING_OFFSETS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1]
];

const ORTHO_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const DIAG_DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

export function createChess(fen) {
  return fen ? new Chess(fen) : new Chess();
}

export function squareToCoords(square) {
  const file = FILES.indexOf(square[0]);
  const rank = RANKS.indexOf(square[1]);
  return { row: rank, col: file };
}

export function coordsToSquare(row, col) {
  if (row < 0 || row > 7 || col < 0 || col > 7) return null;
  return `${FILES[col]}${RANKS[row]}`;
}

export function oppositeColor(color) {
  return color === 'w' ? 'b' : 'w';
}

/**
 * Returns every piece of `byColor` currently attacking `targetSquare`
 * using exact board geometry (independent of turn or pins).
 */
export function getSquareAttackers(chess, targetSquare, byColor) {
  const board = chess.board();
  const { row, col } = squareToCoords(targetSquare);
  const attackers = [];

  // Pawn attacks: a white pawn attacks upward (row - 1), so a white pawn attacking (row, col) sits at (row + 1, col ± 1)
  const pawnSourceRow = byColor === 'w' ? row + 1 : row - 1;
  if (pawnSourceRow >= 0 && pawnSourceRow <= 7) {
    for (const dc of [-1, 1]) {
      const pc = col + dc;
      if (pc >= 0 && pc <= 7) {
        const piece = board[pawnSourceRow][pc];
        if (piece && piece.color === byColor && piece.type === 'p') {
          attackers.push({ square: coordsToSquare(pawnSourceRow, pc), type: 'p', color: byColor });
        }
      }
    }
  }

  // Knight attacks
  for (const [dr, dc] of KNIGHT_OFFSETS) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const piece = board[r][c];
      if (piece && piece.color === byColor && piece.type === 'n') {
        attackers.push({ square: coordsToSquare(r, c), type: 'n', color: byColor });
      }
    }
  }

  // King attacks
  for (const [dr, dc] of KING_OFFSETS) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const piece = board[r][c];
      if (piece && piece.color === byColor && piece.type === 'k') {
        attackers.push({ square: coordsToSquare(r, c), type: 'k', color: byColor });
      }
    }
  }

  // Sliding orthogonal (Rook / Queen)
  for (const [dr, dc] of ORTHO_DIRS) {
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const piece = board[r][c];
      if (piece) {
        if (piece.color === byColor && (piece.type === 'r' || piece.type === 'q')) {
          attackers.push({ square: coordsToSquare(r, c), type: piece.type, color: byColor });
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Sliding diagonal (Bishop / Queen)
  for (const [dr, dc] of DIAG_DIRS) {
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const piece = board[r][c];
      if (piece) {
        if (piece.color === byColor && (piece.type === 'b' || piece.type === 'q')) {
          attackers.push({ square: coordsToSquare(r, c), type: piece.type, color: byColor });
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return attackers;
}

/**
 * Returns every square a specific piece at `fromSquare` currently attacks.
 */
export function getPieceAttackedSquares(chess, fromSquare) {
  const piece = chess.get(fromSquare);
  if (!piece) return [];
  const board = chess.board();
  const { row, col } = squareToCoords(fromSquare);
  const targets = [];

  if (piece.type === 'p') {
    const dr = piece.color === 'w' ? -1 : 1;
    for (const dc of [-1, 1]) {
      const sq = coordsToSquare(row + dr, col + dc);
      if (sq) targets.push(sq);
    }
    return targets;
  }

  if (piece.type === 'n') {
    for (const [dr, dc] of KNIGHT_OFFSETS) {
      const sq = coordsToSquare(row + dr, col + dc);
      if (sq) targets.push(sq);
    }
    return targets;
  }

  if (piece.type === 'k') {
    for (const [dr, dc] of KING_OFFSETS) {
      const sq = coordsToSquare(row + dr, col + dc);
      if (sq) targets.push(sq);
    }
    return targets;
  }

  const dirs =
    piece.type === 'r'
      ? ORTHO_DIRS
      : piece.type === 'b'
      ? DIAG_DIRS
      : [...ORTHO_DIRS, ...DIAG_DIRS];

  for (const [dr, dc] of dirs) {
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      targets.push(coordsToSquare(r, c));
      if (board[r][c]) break;
      r += dr;
      c += dc;
    }
  }

  return targets;
}

/**
 * Computes white/black control counts for all 64 squares.
 */
export function computeControlMap(chess) {
  const map = {};
  for (const sq of ALL_SQUARES) {
    const whiteAttackers = getSquareAttackers(chess, sq, 'w');
    const blackAttackers = getSquareAttackers(chess, sq, 'b');
    map[sq] = {
      white: whiteAttackers.length,
      black: blackAttackers.length,
      whiteAttackers,
      blackAttackers
    };
  }
  return map;
}

/**
 * Finds pieces belonging to `color` that are currently hanging (undefended and attacked,
 * or attacked by a strictly less valuable enemy piece).
 */
export function findHangingPieces(chess, color) {
  const enemy = oppositeColor(color);
  const board = chess.board();
  const hanging = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.color !== color || piece.type === 'k') continue;
      const sq = coordsToSquare(r, c);
      const attackers = getSquareAttackers(chess, sq, enemy);
      if (attackers.length === 0) continue;

      const defenders = getSquareAttackers(chess, sq, color);
      const lowestAttacker = attackers.reduce(
        (min, a) => (PIECE_VALUES[a.type] < PIECE_VALUES[min.type] ? a : min),
        attackers[0]
      );

      const isUndefended = defenders.length === 0;
      const attackedByCheaper = PIECE_VALUES[lowestAttacker.type] < PIECE_VALUES[piece.type];

      if (isUndefended || attackedByCheaper) {
        hanging.push({
          square: sq,
          type: piece.type,
          color: piece.color,
          value: PIECE_VALUES[piece.type],
          isUndefended,
          attackedByCheaper,
          lowestAttacker,
          attackers,
          defenders
        });
      }
    }
  }

  hanging.sort((a, b) => b.value - a.value);
  return hanging;
}

export function getKingSquare(chess, color) {
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.color === color && p.type === 'k') {
        return coordsToSquare(r, c);
      }
    }
  }
  return null;
}

const INITIAL_COUNTS = { q: 1, r: 2, b: 2, n: 2, p: 8 };

export function getMaterialBalance(chess) {
  const board = chess.board();
  const counts = {
    w: { q: 0, r: 0, b: 0, n: 0, p: 0 },
    b: { q: 0, r: 0, b: 0, n: 0, p: 0 }
  };

  let whiteScore = 0;
  let blackScore = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p || p.type === 'k') continue;
      counts[p.color][p.type]++;
      if (p.color === 'w') whiteScore += PIECE_MATERIAL[p.type];
      else blackScore += PIECE_MATERIAL[p.type];
    }
  }

  const capturedByWhite = [];
  const capturedByBlack = [];
  for (const type of ['q', 'r', 'b', 'n', 'p']) {
    const missingBlack = Math.max(0, INITIAL_COUNTS[type] - counts.b[type]);
    const missingWhite = Math.max(0, INITIAL_COUNTS[type] - counts.w[type]);
    for (let i = 0; i < missingBlack; i++) capturedByWhite.push(type);
    for (let i = 0; i < missingWhite; i++) capturedByBlack.push(type);
  }

  return {
    whiteScore,
    blackScore,
    diff: whiteScore - blackScore,
    capturedByWhite,
    capturedByBlack
  };
}

/**
 * Inspects a move for concrete teaching motifs (fork, check, castling, development, center control, etc.).
 */
export function detectTacticalMotifs(chessBefore, move, chessAfter) {
  const moverColor = move.color;
  const enemyColor = oppositeColor(moverColor);
  const attackedSquares = getPieceAttackedSquares(chessAfter, move.to);

  // Fork detection: the moved piece now attacks 2+ valuable or undefended enemy pieces
  const forkTargets = [];
  for (const sq of attackedSquares) {
    const target = chessAfter.get(sq);
    if (!target || target.color !== enemyColor) continue;
    const isValuable =
      target.type === 'k' ||
      PIECE_VALUES[target.type] > PIECE_VALUES[move.piece] ||
      (PIECE_VALUES[target.type] >= 300 && getSquareAttackers(chessAfter, sq, enemyColor).length === 0);
    if (isValuable) {
      forkTargets.push({ square: sq, type: target.type });
    }
  }

  const backRank = moverColor === 'w' ? '1' : '8';
  const developsMinorPiece =
    (move.piece === 'n' || move.piece === 'b') &&
    move.from[1] === backRank &&
    move.to[1] !== backRank;

  const controlsCenter =
    CENTER_SQUARES.has(move.to) ||
    attackedSquares.some((sq) => CENTER_SQUARES.has(sq));

  return {
    isCheckmate: chessAfter.isCheckmate(),
    isCheck: chessAfter.isCheck(),
    isCapture: Boolean(move.captured),
    isCastle: move.flags.includes('k') || move.flags.includes('q'),
    isKingsideCastle: move.flags.includes('k'),
    isQueensideCastle: move.flags.includes('q'),
    isPromotion: Boolean(move.promotion),
    isEnPassant: move.flags.includes('e'),
    capturedType: move.captured || null,
    capturedValue: move.captured ? PIECE_VALUES[move.captured] : 0,
    movedPieceValue: PIECE_VALUES[move.piece],
    forkTargets: forkTargets.length >= 2 ? forkTargets : [],
    developsMinorPiece,
    controlsCenter
  };
}

export function getGameStatus(chess) {
  if (!chess.isGameOver()) {
    return {
      over: false,
      winner: null,
      reason: null,
      label: chess.turn() === 'w' ? 'White to move' : 'Black to move'
    };
  }

  if (chess.isCheckmate()) {
    const winner = oppositeColor(chess.turn());
    return {
      over: true,
      winner,
      reason: 'checkmate',
      label: `Checkmate — ${winner === 'w' ? 'White' : 'Black'} wins`
    };
  }

  if (chess.isStalemate()) {
    return {
      over: true,
      winner: 'draw',
      reason: 'stalemate',
      label: 'Draw by Stalemate'
    };
  }

  if (chess.isInsufficientMaterial()) {
    return {
      over: true,
      winner: 'draw',
      reason: 'insufficient',
      label: 'Draw — Insufficient Material'
    };
  }

  if (chess.isThreefoldRepetition()) {
    return {
      over: true,
      winner: 'draw',
      reason: 'repetition',
      label: 'Draw by Repetition'
    };
  }

  return {
    over: true,
    winner: 'draw',
    reason: 'draw',
    label: 'Draw'
  };
}
