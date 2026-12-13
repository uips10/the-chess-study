import { Chess } from 'chess.js';
import {
  BOTS,
  analyzePosition,
  evalToWhitePercent,
  formatEvalScore,
  getBotById,
  getBotMoveAsync
} from '../engine/aiEngine.js';
import { analyzePlayerMove, buildPostGameSummary } from '../engine/coachAnalyzer.js';
import { findHangingPieces, getGameStatus, getMaterialBalance } from '../engine/chessRules.js';
import { identifyOpening } from '../data/openings.js';
import { ChessBoard } from '../components/ChessBoard.js';
import { getPieceSvg } from '../components/pieces.js';
import { sound } from '../utils/sound.js';

export function mountPlayView(container, { store, showToast }) {
  const prefs = store.getState().preferences;

  let phase = 'setup'; // 'setup' | 'playing' | 'ended'
  let selectedBotId = 'clara';
  let chosenColor = 'w'; // 'w' | 'b' | 'random'
  let playerColor = 'w';
  let orientation = 'w';

  let chess = new Chess();
  let moveRecords = []; // [{ ply, san, from, to, color, fenBefore, fenAfter, analysis }]
  let reviewPly = null; // null = live tip, number = index in moveRecords (0-based, or -1 for start)

  let botThinking = false;
  let coachHintArrow = null;
  let coachNote = {
    badge: null,
    text: 'Choose your opponent and coaching preferences, then start a match. Your coach will explain key ideas as you play.'
  };
  let pendingBlunder = null; // { fenBefore, analysis }
  let retriedThisTurn = false;
  let liveEval = { scoreCp: 12, mateIn: null };
  let gameOutcome = null; // { outcome: 'win'|'loss'|'draw', label: string, summary }
  let board = null;
  let alive = true;

  function currentBot() {
    return getBotById(selectedBotId);
  }

  function updateEvalFromPosition(fen) {
    const res = analyzePosition(fen, { depth: 1, quiescence: false, maxNodes: 3500, topN: 1 });
    liveEval = { scoreCp: res.scoreCp, mateIn: res.mateIn };
  }

  function startNewGame() {
    playerColor =
      chosenColor === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : chosenColor;
    orientation = playerColor;
    chess = new Chess();
    moveRecords = [];
    reviewPly = null;
    botThinking = false;
    coachHintArrow = null;
    pendingBlunder = null;
    retriedThisTurn = false;
    gameOutcome = null;
    liveEval = { scoreCp: 12, mateIn: null };
    phase = 'playing';

    const bot = currentBot();
    coachNote = {
      badge: null,
      text:
        playerColor === 'w'
          ? `Match started against ${bot.name} (${bot.elo}). You have White—control the center with e4 or d4!`
          : `Match started against ${bot.name} (${bot.elo}). You have Black—${bot.name} is making the first move...`
    };

    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (playerColor === 'b') {
      triggerBotReply();
    }
  }

  function finishGame(outcome, label) {
    phase = 'ended';
    botThinking = false;
    pendingBlunder = null;
    const summary = buildPostGameSummary(moveRecords, playerColor);
    gameOutcome = { outcome, label, summary };

    const bot = currentBot();
    const res = store.recordGameResult({
      botName: bot.name,
      botElo: bot.elo,
      playerColor,
      outcome,
      accuracy: summary.accuracy,
      moves: Math.ceil(moveRecords.length / 2)
    });

    sound.playGameEnd(outcome === 'win');
    if (showToast && res.xpGain > 0) {
      showToast(`Game finished! +${res.xpGain} XP`);
    }
    renderAll();
  }

  function checkGameOver() {
    const status = getGameStatus(chess);
    if (!status.over) return false;
    let outcome = 'draw';
    if (status.winner === playerColor) outcome = 'win';
    else if (status.winner && status.winner !== 'draw') outcome = 'loss';
    finishGame(outcome, status.label);
    return true;
  }

  async function triggerBotReply() {
    if (!alive || phase !== 'playing' || chess.isGameOver()) return;
    botThinking = true;
    renderPanel();

    const sanHistory = moveRecords.map((r) => r.san);
    const botMove = await getBotMoveAsync(chess.fen(), selectedBotId, sanHistory, 380);
    if (!alive || phase !== 'playing') return;

    botThinking = false;
    if (!botMove) {
      checkGameOver();
      return;
    }

    const fenBefore = chess.fen();
    const applied = chess.move({
      from: botMove.from,
      to: botMove.to,
      promotion: botMove.promotion || undefined
    });
    if (!applied) return;

    const fenAfter = chess.fen();
    moveRecords.push({
      ply: moveRecords.length,
      san: applied.san,
      from: applied.from,
      to: applied.to,
      color: applied.color,
      fenBefore,
      fenAfter,
      analysis: null
    });

    sound.playForChessMove(applied, chess);
    retriedThisTurn = false;
    coachHintArrow = null;
    updateEvalFromPosition(fenAfter);

    if (!checkGameOver()) {
      renderAll();
    }
  }

  function handlePlayerMove({ from, to, promotion }) {
    if (phase !== 'playing' || botThinking || pendingBlunder) return;
    if (reviewPly !== null) {
      reviewPly = null;
    }
    if (chess.turn() !== playerColor) return;

    const fenBefore = chess.fen();
    const move = chess.move({ from, to, promotion: promotion || undefined });
    if (!move) return;

    const fenAfter = chess.fen();
    sound.playForChessMove(move, chess);
    coachHintArrow = null;

    const stPrefs = store.getState().preferences;
    const moveNumber = Math.floor(moveRecords.length / 2) + 1;
    let analysis = null;

    if (stPrefs.coachEnabled) {
      analysis = analyzePlayerMove(fenBefore, move, fenAfter, moveNumber);
      liveEval = { scoreCp: analysis.evalAfterCp, mateIn: null };
      coachNote = {
        badge: analysis.badge,
        text: analysis.explanation,
        bestMoveHint: analysis.bestMoveHint
      };
    } else {
      updateEvalFromPosition(fenAfter);
    }

    moveRecords.push({
      ply: moveRecords.length,
      san: move.san,
      from: move.from,
      to: move.to,
      color: move.color,
      fenBefore,
      fenAfter,
      analysis
    });

    if (checkGameOver()) return;

    // Blunder Shield pause!
    if (
      stPrefs.coachEnabled &&
      stPrefs.blunderShield &&
      analysis &&
      analysis.blunderShield &&
      !retriedThisTurn
    ) {
      pendingBlunder = { fenBefore, analysis };
      sound.playError();
      renderAll();
      return;
    }

    renderAll();
    triggerBotReply();
  }

  function retryBlunderMove() {
    if (!pendingBlunder) return;
    chess.undo();
    moveRecords.pop();
    retriedThisTurn = true;
    const hint = pendingBlunder.analysis.bestMoveHint;
    coachHintArrow = hint ? { from: hint.from, to: hint.to, color: 'green' } : null;
    coachNote = {
      badge: null,
      text: hint
        ? `Move taken back! Look closely at the position — the coach recommends considering ${hint.san}.`
        : 'Move taken back! Scan for undefended pieces before moving again.'
    };
    pendingBlunder = null;
    updateEvalFromPosition(chess.fen());
    renderAll();
  }

  function keepBlunderMove() {
    if (!pendingBlunder) return;
    pendingBlunder = null;
    renderAll();
    triggerBotReply();
  }

  function takeback() {
    if (phase !== 'playing' || botThinking) return;
    pendingBlunder = null;
    coachHintArrow = null;
    reviewPly = null;

    if (moveRecords.length === 0) return;
    // Undo back to player's turn
    if (chess.turn() === playerColor && moveRecords.length >= 2) {
      chess.undo();
      moveRecords.pop();
      chess.undo();
      moveRecords.pop();
    } else if (moveRecords.length >= 1) {
      chess.undo();
      moveRecords.pop();
    }

    updateEvalFromPosition(chess.fen());
    coachNote = { badge: null, text: 'Move undone. Take your time and look for a strong continuation.' };
    renderAll();
  }

  function requestCoachHint() {
    if (phase !== 'playing' || botThinking || chess.turn() !== playerColor) return;
    const res = analyzePosition(chess.fen(), { depth: 2, quiescence: true, maxNodes: 15000, topN: 2 });
    if (res.bestMove) {
      coachHintArrow = { from: res.bestMove.from, to: res.bestMove.to, color: 'green' };
      coachNote = {
        badge: { label: 'Coach Hint', symbol: '★', tone: 'good' },
        text: `Coach suggests ${res.bestMove.san} (from ${res.bestMove.from} to ${res.bestMove.to}). Look at how it improves piece safety or attacks a target.`
      };
      renderAll();
    }
  }

  function getDisplayPosition() {
    if (reviewPly === null) {
      const lastRec = moveRecords[moveRecords.length - 1] || null;
      return {
        fen: chess.fen(),
        lastMove: lastRec ? { from: lastRec.from, to: lastRec.to } : null,
        activeRec: lastRec
      };
    }
    if (reviewPly < 0) {
      return { fen: new Chess().fen(), lastMove: null, activeRec: null };
    }
    const rec = moveRecords[reviewPly];
    return {
      fen: rec.fenAfter,
      lastMove: { from: rec.from, to: rec.to },
      activeRec: rec
    };
  }

  function renderPlayerStrips() {
    const topEl = container.querySelector('#play-strip-top');
    const botEl = container.querySelector('#play-strip-bottom');
    if (!topEl || !botEl) return;

    const { fen } = getDisplayPosition();
    const displayChess = new Chess(fen);
    const mat = getMaterialBalance(displayChess);
    const bot = currentBot();

    const whiteInfo =
      playerColor === 'w'
        ? { name: 'You', sub: 'White', avatar: 'Y', isLight: true }
        : { name: bot.name, sub: `${bot.title} · ${bot.elo}`, avatar: bot.avatar, isLight: false };

    const blackInfo =
      playerColor === 'b'
        ? { name: 'You', sub: 'Black', avatar: 'Y', isLight: true }
        : { name: bot.name, sub: `${bot.title} · ${bot.elo}`, avatar: bot.avatar, isLight: false };

    function stripHtml(info, color) {
      const captured = color === 'w' ? mat.capturedByWhite : mat.capturedByBlack;
      const capColor = color === 'w' ? 'b' : 'w';
      const adv = color === 'w' ? mat.diff : -mat.diff;
      return `
        <div class="player-ident">
          <div class="player-avatar ${info.isLight ? 'is-light' : ''}">${info.avatar}</div>
          <div>
            <div class="player-name">${info.name}</div>
            <div class="player-sub">${info.sub}</div>
          </div>
        </div>
        <div class="captured-tray">
          ${captured
            .map((t) => `<span class="captured-piece-icon">${getPieceSvg(capColor, t)}</span>`)
            .join('')}
          ${adv > 0 ? `<span class="material-adv">+${adv}</span>` : ''}
        </div>
      `;
    }

    const topColor = orientation === 'w' ? 'b' : 'w';
    const bottomColor = orientation === 'w' ? 'w' : 'b';
    topEl.innerHTML = stripHtml(topColor === 'w' ? whiteInfo : blackInfo, topColor);
    botEl.innerHTML = stripHtml(bottomColor === 'w' ? whiteInfo : blackInfo, bottomColor);
  }

  function renderEvalBar() {
    const barEl = container.querySelector('#play-eval-bar');
    if (!barEl) return;
    const { fen } = getDisplayPosition();
    const turn = new Chess(fen).turn();
    const whitePct = evalToWhitePercent(liveEval.scoreCp, liveEval.mateIn, turn);
    const label = formatEvalScore(liveEval.scoreCp, liveEval.mateIn);
    const whiteFavored = whitePct >= 50;

    barEl.className = `eval-bar ${orientation === 'b' ? 'is-flipped' : ''}`;
    barEl.innerHTML = `
      <div class="eval-bar-white" style="height:${whitePct}%"></div>
      <span class="eval-bar-label ${whiteFavored ? 'is-white-favored' : 'is-black-favored'}">${label}</span>
    `;
  }

  function renderMoveListHtml() {
    if (moveRecords.length === 0) {
      return '<div style="padding:0.55rem;font-size:0.82rem;color:var(--ink-muted);text-align:center;">Moves will appear here in algebraic notation.</div>';
    }
    const rows = [];
    for (let i = 0; i < moveRecords.length; i += 2) {
      const wRec = moveRecords[i];
      const bRec = moveRecords[i + 1];
      const activeIdx = reviewPly === null ? moveRecords.length - 1 : reviewPly;

      const cellHtml = (rec) => {
        if (!rec) return '<span></span>';
        const isCurr = rec.ply === activeIdx;
        const sym = rec.analysis ? rec.analysis.badge.symbol : '';
        return `
          <button type="button" class="move-cell ${isCurr ? 'is-current' : ''}" data-review-ply="${rec.ply}">
            <span>${rec.san}</span>
            ${sym ? `<span class="move-badge-mini">${sym}</span>` : ''}
          </button>
        `;
      };

      rows.push(`
        <div class="move-row">
          <span class="move-num">${Math.floor(i / 2) + 1}.</span>
          ${cellHtml(wRec)}
          ${cellHtml(bRec)}
        </div>
      `);
    }
    return rows.join('');
  }

  function renderPanel() {
    const panel = container.querySelector('#play-study-panel');
    if (!panel) return;
    const stPrefs = store.getState().preferences;

    if (phase === 'setup') {
      panel.innerHTML = `
        <div>
          <span class="tag tag-brass">Sparring & Active Coaching</span>
          <h1 style="font-size:1.55rem;margin-top:0.4rem;">Play vs AI Coach</h1>
          <p style="font-size:0.88rem;color:var(--ink-secondary);margin-top:0.25rem;">
            Pick a sparring partner suited to your level. Active Coach explains your moves and catches blunders in real time.
          </p>
        </div>

        <div>
          <div class="unit-group-title" style="padding:0;margin-bottom:0.45rem;">Choose Opponent</div>
          <div class="bot-grid">
            ${BOTS.map(
              (b) => `
              <button type="button" class="bot-card ${selectedBotId === b.id ? 'is-selected' : ''}" data-bot-id="${b.id}">
                <div class="bot-card-head">
                  <span class="bot-card-name">${b.name}</span>
                  <span class="bot-card-elo">~${b.elo}</span>
                </div>
                <span class="tag tag-neutral" style="align-self:flex-start;">${b.title}</span>
                <p class="bot-card-desc">${b.tagline}</p>
              </button>
            `
            ).join('')}
          </div>
        </div>

        <div>
          <div class="unit-group-title" style="padding:0;margin-bottom:0.45rem;">Play As</div>
          <div class="color-selector">
            <button type="button" class="color-choice ${chosenColor === 'w' ? 'is-selected' : ''}" data-color="w">White</button>
            <button type="button" class="color-choice ${chosenColor === 'random' ? 'is-selected' : ''}" data-color="random">Random</button>
            <button type="button" class="color-choice ${chosenColor === 'b' ? 'is-selected' : ''}" data-color="b">Black</button>
          </div>
        </div>

        <div>
          <div class="toggle-row">
            <span><strong>Active Coach Mode</strong> — live move ratings & explanations</span>
            <input type="checkbox" class="toggle-switch" id="setup-coach-toggle" ${stPrefs.coachEnabled ? 'checked' : ''} />
          </div>
          <div class="toggle-row">
            <span><strong>Blunder Shield</strong> — pause & let you retry major blunders</span>
            <input type="checkbox" class="toggle-switch" id="setup-shield-toggle" ${stPrefs.blunderShield ? 'checked' : ''} />
          </div>
        </div>

        <button type="button" class="btn btn-primary" id="start-match-btn" style="width:100%;padding:0.8rem;">
          Start Match vs ${currentBot().name}
        </button>
      `;

      panel.querySelectorAll('[data-bot-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedBotId = btn.dataset.botId;
          renderPanel();
        });
      });

      panel.querySelectorAll('[data-color]').forEach((btn) => {
        btn.addEventListener('click', () => {
          chosenColor = btn.dataset.color;
          renderPanel();
        });
      });

      panel.querySelector('#setup-coach-toggle').addEventListener('change', (e) => {
        store.setPreference('coachEnabled', e.target.checked);
      });
      panel.querySelector('#setup-shield-toggle').addEventListener('change', (e) => {
        store.setPreference('blunderShield', e.target.checked);
      });
      panel.querySelector('#start-match-btn').addEventListener('click', startNewGame);
      return;
    }

    // Active Game or Post-Game Review Panel
    const sanHistory = moveRecords.map((r) => r.san);
    const opening = identifyOpening(sanHistory);
    const { activeRec } = getDisplayPosition();
    const displayNote =
      reviewPly !== null && activeRec && activeRec.analysis
        ? {
            badge: activeRec.analysis.badge,
            text: activeRec.analysis.explanation,
            bestMoveHint: activeRec.analysis.bestMoveHint
          }
        : coachNote;

    panel.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
        <div>
          <span class="tag tag-brass">${opening.eco}</span>
          <strong style="margin-left:0.35rem;font-size:0.9rem;">${opening.name}</strong>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="play-new-setup-btn">New Match</button>
      </div>

      ${
        phase === 'ended' && gameOutcome
          ? `
        <div class="review-summary-card" id="post-game-summary">
          <div class="accuracy-headline">
            <div>
              <div class="unit-num">Match Complete</div>
              <h2 style="font-size:1.25rem;">${gameOutcome.label}</h2>
            </div>
            <div style="text-align:right;">
              <div class="accuracy-score">${gameOutcome.summary.accuracy}%</div>
              <div class="stat-label">Accuracy</div>
            </div>
          </div>
          <div class="badge-tally-grid">
            <span class="tag tag-brilliant">Brilliant: ${gameOutcome.summary.counts.brilliant}</span>
            <span class="tag tag-good">Great/Good: ${gameOutcome.summary.counts.great + gameOutcome.summary.counts.good}</span>
            <span class="tag tag-warn">Inacc/Mist: ${gameOutcome.summary.counts.inaccuracy + gameOutcome.summary.counts.mistake}</span>
            <span class="tag tag-danger">Blunders: ${gameOutcome.summary.counts.blunder}</span>
          </div>
          ${
            gameOutcome.summary.keyMoments.length > 0
              ? `
            <div style="display:flex;flex-direction:column;gap:0.35rem;">
              <div class="coach-title">Key Moments (Click to Inspect)</div>
              ${gameOutcome.summary.keyMoments
                .map(
                  (m) => `
                <button type="button" class="key-moment-btn" data-jump-ply="${m.ply}">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong>Move ${Math.floor(m.ply / 2) + 1}: ${m.san}</strong>
                    <span class="tag tag-${m.analysis.badge.tone}">${m.analysis.badge.label}</span>
                  </div>
                  <span style="color:var(--ink-secondary);">${m.analysis.explanation}</span>
                </button>
              `
                )
                .join('')}
            </div>
          `
              : ''
          }
          <div class="panel-actions">
            <button type="button" class="btn btn-primary btn-sm" id="play-rematch-btn">Rematch</button>
            <button type="button" class="btn btn-secondary btn-sm" id="play-copy-pgn-btn">Copy PGN</button>
          </div>
        </div>
      `
          : ''
      }

      ${
        pendingBlunder
          ? `
        <div class="blunder-shield-box" id="blunder-shield-banner">
          <div class="blunder-shield-title">Blunder Shield — Take another look?</div>
          <p style="font-size:0.88rem;color:#6c2217;">${pendingBlunder.analysis.explanation}</p>
          <div class="panel-actions">
            <button type="button" class="btn btn-primary btn-sm" id="shield-retry-btn">Retry Move</button>
            <button type="button" class="btn btn-ghost btn-sm" id="shield-keep-btn">Keep Move Anyway</button>
          </div>
        </div>
      `
          : `
        <div class="coach-card" id="active-coach-card">
          <div class="coach-card-head">
            <span class="coach-title">${botThinking ? `${currentBot().name} is thinking...` : 'Active Coach'}</span>
            ${
              displayNote.badge
                ? `<span class="tag tag-${displayNote.badge.tone}">${displayNote.badge.label} ${displayNote.badge.symbol}</span>`
                : ''
            }
          </div>
          <p class="coach-message">${displayNote.text}</p>
        </div>
      `
      }

      ${
        phase === 'playing'
          ? `
        <div class="panel-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="play-hint-btn" ${
            botThinking || pendingBlunder ? 'disabled' : ''
          }>Coach Hint</button>
          <button type="button" class="btn btn-ghost btn-sm ${stPrefs.showThreats ? 'is-active' : ''}" id="play-threats-btn">
            ${stPrefs.showThreats ? 'Threats: On' : 'Show Threats'}
          </button>
          <button type="button" class="btn btn-ghost btn-sm" id="play-takeback-btn" ${
            botThinking || moveRecords.length === 0 ? 'disabled' : ''
          }>Takeback</button>
          <button type="button" class="btn btn-ghost btn-sm" id="play-flip-btn">Flip</button>
          <button type="button" class="btn btn-danger-soft btn-sm" id="play-resign-btn">Resign</button>
        </div>
      `
          : ''
      }

      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.35rem;">
          <span class="coach-title">Move History</span>
          ${
            reviewPly !== null
              ? `<button type="button" class="btn btn-ghost btn-sm" id="play-back-live-btn">Back to Latest</button>`
              : ''
          }
        </div>
        <div class="move-list-box" id="play-move-list">${renderMoveListHtml()}</div>
      </div>

      <div style="border-top:1px solid var(--border-subtle);padding-top:0.5rem;">
        <div class="toggle-row" style="padding:0.3rem 0;">
          <span style="font-size:0.82rem;">Active Coach Explanations</span>
          <input type="checkbox" class="toggle-switch" id="live-coach-toggle" ${stPrefs.coachEnabled ? 'checked' : ''} />
        </div>
        <div class="toggle-row" style="padding:0.3rem 0;">
          <span style="font-size:0.82rem;">Blunder Shield Prompts</span>
          <input type="checkbox" class="toggle-switch" id="live-shield-toggle" ${stPrefs.blunderShield ? 'checked' : ''} />
        </div>
      </div>
    `;

    // Bind events
    const newSetupBtn = panel.querySelector('#play-new-setup-btn');
    if (newSetupBtn) {
      newSetupBtn.addEventListener('click', () => {
        phase = 'setup';
        pendingBlunder = null;
        botThinking = false;
        renderAll();
      });
    }

    const shieldRetry = panel.querySelector('#shield-retry-btn');
    if (shieldRetry) shieldRetry.addEventListener('click', retryBlunderMove);

    const shieldKeep = panel.querySelector('#shield-keep-btn');
    if (shieldKeep) shieldKeep.addEventListener('click', keepBlunderMove);

    const hintBtn = panel.querySelector('#play-hint-btn');
    if (hintBtn) hintBtn.addEventListener('click', requestCoachHint);

    const threatsBtn = panel.querySelector('#play-threats-btn');
    if (threatsBtn) {
      threatsBtn.addEventListener('click', () => {
        store.setPreference('showThreats', !store.getState().preferences.showThreats);
        renderAll();
      });
    }

    const takebackBtn = panel.querySelector('#play-takeback-btn');
    if (takebackBtn) takebackBtn.addEventListener('click', takeback);

    const flipBtn = panel.querySelector('#play-flip-btn');
    if (flipBtn) {
      flipBtn.addEventListener('click', () => {
        orientation = orientation === 'w' ? 'b' : 'w';
        renderAll();
      });
    }

    const resignBtn = panel.querySelector('#play-resign-btn');
    if (resignBtn) {
      resignBtn.addEventListener('click', () => {
        finishGame('loss', 'You resigned');
      });
    }

    const rematchBtn = panel.querySelector('#play-rematch-btn');
    if (rematchBtn) rematchBtn.addEventListener('click', startNewGame);

    const copyPgnBtn = panel.querySelector('#play-copy-pgn-btn');
    if (copyPgnBtn) {
      copyPgnBtn.addEventListener('click', () => {
        const pgn = chess.pgn();
        if (navigator.clipboard) {
          navigator.clipboard.writeText(pgn).catch(() => {});
        }
        if (showToast) showToast('Game PGN copied to clipboard!');
      });
    }

    const backLive = panel.querySelector('#play-back-live-btn');
    if (backLive) {
      backLive.addEventListener('click', () => {
        reviewPly = null;
        renderAll();
      });
    }

    panel.querySelectorAll('[data-review-ply], [data-jump-ply]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ply = parseInt(btn.dataset.reviewPly ?? btn.dataset.jumpPly, 10);
        reviewPly = ply;
        renderAll();
      });
    });

    const liveCoachToggle = panel.querySelector('#live-coach-toggle');
    if (liveCoachToggle) {
      liveCoachToggle.addEventListener('change', (e) => {
        store.setPreference('coachEnabled', e.target.checked);
      });
    }

    const liveShieldToggle = panel.querySelector('#live-shield-toggle');
    if (liveShieldToggle) {
      liveShieldToggle.addEventListener('change', (e) => {
        store.setPreference('blunderShield', e.target.checked);
      });
    }

    const moveListEl = panel.querySelector('#play-move-list');
    if (moveListEl && reviewPly === null) {
      moveListEl.scrollTop = moveListEl.scrollHeight;
    }
  }

  function renderBoard() {
    if (!board) return;
    const { fen, lastMove, activeRec } = getDisplayPosition();
    const stPrefs = store.getState().preferences;

    const highlights = {};
    const arrows = [];

    if (stPrefs.showThreats && phase === 'playing' && reviewPly === null) {
      const displayChess = new Chess(fen);
      const hanging = findHangingPieces(displayChess, playerColor);
      for (const h of hanging) {
        highlights[h.square] = 'threat';
      }
    }

    if (coachHintArrow && reviewPly === null) {
      arrows.push(coachHintArrow);
    } else if (reviewPly !== null && activeRec && activeRec.analysis && activeRec.analysis.bestMoveHint) {
      const bm = activeRec.analysis.bestMoveHint;
      arrows.push({ from: bm.from, to: bm.to, color: 'green' });
    } else if (pendingBlunder && pendingBlunder.analysis.bestMoveHint) {
      const bm = pendingBlunder.analysis.bestMoveHint;
      arrows.push({ from: bm.from, to: bm.to, color: 'green' });
    }

    board.setState({
      fen,
      orientation,
      interactive:
        phase === 'playing' &&
        !botThinking &&
        !pendingBlunder &&
        reviewPly === null &&
        chess.turn() === playerColor,
      playerColor,
      lastMove,
      arrows,
      highlights,
      showCoordinates: stPrefs.showCoordinates
    });
  }

  function renderAll() {
    renderPlayerStrips();
    renderEvalBar();
    renderPanel();
    renderBoard();
  }

  container.innerHTML = `
    <div class="workspace-layout">
      <div class="board-column">
        <div class="player-strip" id="play-strip-top"></div>
        <div class="board-with-eval">
          <div class="eval-bar" id="play-eval-bar" aria-label="Position evaluation"></div>
          <div id="play-board-mount"></div>
        </div>
        <div class="player-strip" id="play-strip-bottom"></div>
      </div>
      <section class="paper-card study-panel" id="play-study-panel"></section>
    </div>
  `;

  board = new ChessBoard(container.querySelector('#play-board-mount'), {
    fen: chess.fen(),
    orientation,
    interactive: false,
    onMove: handlePlayerMove
  });

  const unsub = store.subscribe(() => {
    renderBoard();
  });

  renderAll();

  return {
    destroy() {
      alive = false;
      unsub();
      if (board) board.destroy();
    }
  };
}
