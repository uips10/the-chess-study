import { Chess } from 'chess.js';
import {
  PIECE_NAMES,
  PIECE_VALUES,
  detectTacticalMotifs,
  findHangingPieces,
  getSquareAttackers,
  oppositeColor
} from './chessRules.js';
import { analyzePosition } from './aiEngine.js';

export const BADGE_META = {
  brilliant: { label: 'Brilliant', symbol: '!!', tone: 'brilliant', weight: 100 },
  great: { label: 'Great Move', symbol: '!', tone: 'good', weight: 96 },
  good: { label: 'Good', symbol: '✓', tone: 'good', weight: 86 },
  inaccuracy: { label: 'Inaccuracy', symbol: '?!', tone: 'warn', weight: 62 },
  mistake: { label: 'Mistake', symbol: '?', tone: 'warn', weight: 35 },
  blunder: { label: 'Blunder', symbol: '??', tone: 'danger', weight: 8 }
};

const MATE_THRESHOLD = 90000;

/**
 * Evaluates a player's move and produces a move classification, concrete plain-English
 * coaching note, best alternative arrow, and Blunder Shield flag.
 */
export function analyzePlayerMove(fenBefore, movePlayed, fenAfter, moveNumber = 1) {
  const chessBefore = new Chess(fenBefore);
  const chessAfter = new Chess(fenAfter);
  const playerColor = movePlayed.color;
  const enemyColor = oppositeColor(playerColor);
  const colorSign = playerColor === 'w' ? 1 : -1;

  // Analyze position before the move to know the best benchmark (depth 1 + quiescence catches all captures & 1-move mates swiftly)
  const beforeAnalysis = analyzePosition(fenBefore, {
    depth: 1,
    quiescence: true,
    maxNodes: 2500,
    topN: 3
  });

  const bestBefore = beforeAnalysis.bestMove;
  const evalBeforeForPlayer = beforeAnalysis.scoreForMover;

  // Analyze position after the move (from opponent's turn -> negate for player's view)
  let evalAfterForPlayer;
  if (chessAfter.isCheckmate()) {
    evalAfterForPlayer = 100000;
  } else if (chessAfter.isDraw() || chessAfter.isStalemate()) {
    evalAfterForPlayer = 0;
  } else {
    const afterAnalysis = analyzePosition(fenAfter, {
      depth: 1,
      quiescence: true,
      maxNodes: 2500,
      topN: 1
    });
    evalAfterForPlayer = -afterAnalysis.scoreForMover;
  }

  const cpLoss = Math.max(0, evalBeforeForPlayer - evalAfterForPlayer);
  const playedIsBest =
    bestBefore &&
    bestBefore.from === movePlayed.from &&
    bestBefore.to === movePlayed.to &&
    (bestBefore.promotion || null) === (movePlayed.promotion || null);

  const motifs = detectTacticalMotifs(chessBefore, movePlayed, chessAfter);
  const hangingAfter = findHangingPieces(chessAfter, playerColor);
  const hangingBefore = findHangingPieces(chessBefore, playerColor);
  const newlyHanging = hangingAfter.filter(
    (h) => !hangingBefore.some((hb) => hb.square === h.square && hb.type === h.type)
  );
  const movedPieceHanging = hangingAfter.find((h) => h.square === movePlayed.to);

  // Determine classification
  let classification = 'good';
  const missedForcedMate =
    evalBeforeForPlayer > MATE_THRESHOLD && evalAfterForPlayer < MATE_THRESHOLD;
  const allowedForcedMate =
    evalBeforeForPlayer > -MATE_THRESHOLD && evalAfterForPlayer < -MATE_THRESHOLD;

  if (motifs.isCheckmate) {
    classification = 'brilliant';
  } else if (allowedForcedMate || missedForcedMate) {
    classification = 'blunder';
  } else if (cpLoss >= 230 || (movedPieceHanging && movedPieceHanging.value >= 300 && cpLoss >= 160)) {
    classification = 'blunder';
  } else if (cpLoss >= 125) {
    classification = 'mistake';
  } else if (cpLoss >= 55) {
    classification = 'inaccuracy';
  } else if (
    playedIsBest &&
    (motifs.forkTargets.length >= 2 ||
      motifs.isPromotion ||
      (motifs.isCapture && motifs.capturedValue >= 300 && !movedPieceHanging))
  ) {
    classification = 'brilliant';
  } else if (playedIsBest || cpLoss <= 18) {
    classification = 'great';
  } else {
    classification = 'good';
  }

  // Generate concrete, plain-English explanation
  const explanation = buildExplanation({
    classification,
    movePlayed,
    bestBefore,
    playedIsBest,
    motifs,
    movedPieceHanging,
    newlyHanging,
    hangingAfter,
    missedForcedMate,
    allowedForcedMate,
    chessAfter,
    enemyColor,
    moveNumber
  });

  const bestMoveHint =
    !playedIsBest && bestBefore && (classification === 'inaccuracy' || classification === 'mistake' || classification === 'blunder')
      ? {
          from: bestBefore.from,
          to: bestBefore.to,
          san: bestBefore.san
        }
      : null;

  return {
    san: movePlayed.san,
    from: movePlayed.from,
    to: movePlayed.to,
    classification,
    badge: BADGE_META[classification],
    cpLoss: Math.round(cpLoss),
    evalAfterCp: colorSign * evalAfterForPlayer,
    explanation,
    bestMoveHint,
    blunderShield: classification === 'blunder',
    hangingSquares: hangingAfter.map((h) => h.square)
  };
}

function buildExplanation({
  classification,
  movePlayed,
  bestBefore,
  playedIsBest,
  motifs,
  movedPieceHanging,
  newlyHanging,
  hangingAfter,
  missedForcedMate,
  allowedForcedMate,
  chessAfter,
  enemyColor,
  moveNumber
}) {
  const pieceName = PIECE_NAMES[movePlayed.piece];
  const bestText = bestBefore ? `${bestBefore.san}` : '';

  if (motifs.isCheckmate) {
    return `Checkmate with ${movePlayed.san}! The opponent's King has no legal escape.`;
  }

  if (allowedForcedMate) {
    return `Danger! ${movePlayed.san} opens the door to a forced checkmate. ${
      bestText ? `Consider ${bestText} instead to defend your King.` : 'Look for a defensive move to protect your King.'
    }`;
  }

  if (missedForcedMate && bestText) {
    return `You had a winning finish! Instead of ${movePlayed.san}, playing ${bestText} forces checkmate.`;
  }

  if (classification === 'blunder') {
    if (movedPieceHanging) {
      const attackerName = PIECE_NAMES[movedPieceHanging.lowestAttacker.type];
      const reason = movedPieceHanging.isUndefended
        ? `undefended against the ${attackerName} on ${movedPieceHanging.lowestAttacker.square}`
        : `vulnerable to the lower-value ${attackerName} on ${movedPieceHanging.lowestAttacker.square}`;
      return `Hold on — moving your ${pieceName} to ${movePlayed.to} leaves it ${reason}.${
        bestText ? ` ${bestText} keeps your position much safer.` : ''
      }`;
    }

    const biggestHanging = newlyHanging[0] || hangingAfter[0];
    if (biggestHanging) {
      const hName = PIECE_NAMES[biggestHanging.type];
      const attackerName = PIECE_NAMES[biggestHanging.lowestAttacker.type];
      return `Careful! ${movePlayed.san} leaves your ${hName} on ${biggestHanging.square} exposed to the enemy ${attackerName} on ${biggestHanging.lowestAttacker.square}.${
        bestText ? ` Playing ${bestText} avoids this loss.` : ''
      }`;
    }

    return `This drops significant material or tactical control.${
      bestText ? ` A much stronger alternative was ${bestText}.` : ''
    }`;
  }

  if (classification === 'mistake') {
    if (movedPieceHanging) {
      return `Watch out: your ${pieceName} on ${movePlayed.to} is now under attack.${
        bestText ? ` ${bestText} was more accurate.` : ''
      }`;
    }
    return `${movePlayed.san} gives away some advantage.${
      bestText ? ` Try looking at ${bestText}, which keeps better coordination.` : ''
    }`;
  }

  if (classification === 'inaccuracy') {
    return `Playable, though slightly imprecise.${
      bestText ? ` ${bestText} puts a bit more pressure on the board.` : ''
    }`;
  }

  // Positive feedback tailored to concrete chess principles
  if (motifs.forkTargets.length >= 2) {
    const names = motifs.forkTargets
      .slice(0, 2)
      .map((t) => `${PIECE_NAMES[t.type]} (${t.square})`)
      .join(' and ');
    return `Sharp fork! Your ${pieceName} on ${movePlayed.to} attacks both the ${names} at the same time.`;
  }

  if (motifs.isPromotion) {
    return `Excellent promotion! Advancing your pawn to a new ${PIECE_NAMES[movePlayed.promotion]} transforms the game.`;
  }

  if (motifs.isCastle) {
    return `Smart castling! You tucked your King safely behind a pawn shield and activated your Rook in a single move.`;
  }

  if (motifs.isCapture && motifs.capturedValue >= 300) {
    const capName = PIECE_NAMES[motifs.capturedType];
    return `Strong capture! Winning the ${capName} on ${movePlayed.to} builds a concrete material edge.`;
  }

  if (motifs.isCheck) {
    return `Active check with ${movePlayed.san}! Forcing the opponent's King to respond keeps the initiative on your side.`;
  }

  if (motifs.developsMinorPiece && moveNumber <= 10) {
    return `Classic opening principle: developing your ${pieceName} to ${movePlayed.to} brings a new piece into the fight${
      motifs.controlsCenter ? ' while influencing the center.' : '.'
    }`;
  }

  if (motifs.controlsCenter && moveNumber <= 8 && movePlayed.piece === 'p') {
    return `Good central claim! Pushing ${movePlayed.san} fights for the vital center squares and opens lines for your pieces.`;
  }

  if (playedIsBest) {
    const defenders = getSquareAttackers(chessAfter, movePlayed.to, movePlayed.color);
    const attackers = getSquareAttackers(chessAfter, movePlayed.to, enemyColor);
    if (attackers.length > 0 && defenders.length >= attackers.length) {
      return `Accurate choice! Your ${pieceName} on ${movePlayed.to} is solidly defended and improves your piece activity.`;
    }
    return `Spot on — ${movePlayed.san} matches the coach's top recommendation in this position.`;
  }

  return `Solid move. ${movePlayed.san} keeps your pieces coordinated and avoids tactical weaknesses.`;
}

/**
 * Summarizes a finished game with accuracy score, move badge breakdown, and top turning points.
 */
export function buildPostGameSummary(moveRecords, playerColor) {
  const playerMoves = moveRecords.filter((r) => r.color === playerColor && r.analysis);
  const counts = {
    brilliant: 0,
    great: 0,
    good: 0,
    inaccuracy: 0,
    mistake: 0,
    blunder: 0
  };

  let weightedSum = 0;
  for (const rec of playerMoves) {
    const cls = rec.analysis.classification;
    if (counts[cls] !== undefined) counts[cls]++;
    weightedSum += BADGE_META[cls]?.weight ?? 75;
  }

  const accuracy =
    playerMoves.length > 0 ? Math.round(weightedSum / playerMoves.length) : 100;

  // Highlight up to 5 key moments (blunders, mistakes, brilliant moves)
  const keyMoments = playerMoves
    .filter((r) => ['blunder', 'mistake', 'brilliant'].includes(r.analysis.classification))
    .sort((a, b) => {
      const priority = { blunder: 3, brilliant: 2, mistake: 1 };
      const diff = (priority[b.analysis.classification] || 0) - (priority[a.analysis.classification] || 0);
      if (diff !== 0) return diff;
      return (b.analysis.cpLoss || 0) - (a.analysis.cpLoss || 0);
    })
    .slice(0, 5);

  return {
    totalPlayerMoves: playerMoves.length,
    accuracy,
    counts,
    keyMoments
  };
}
