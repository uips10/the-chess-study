import { Chess } from 'chess.js';
import { PUZZLES, PUZZLE_THEMES, getPuzzlesByTheme } from '../data/puzzles.js';
import { ChessBoard } from '../components/ChessBoard.js';
import { sound } from '../utils/sound.js';

export function mountPuzzlesView(container, { store, showToast }) {
  let activeTheme = 'All';
  let currentPuzzle = null;
  let chess = null;
  let plyIndex = 0;
  let status = 'active'; // 'active' | 'solved' | 'failed'
  let hintLevel = 0; // 0 = none, 1 = piece highlight + text, 2 = exact arrow
  let usedHint = false;
  let hasFailedAttempt = false;
  let lastMove = null;
  let feedback = null;
  let ratingDelta = null;
  let replyTimer = null;
  let board = null;

  function pickNextPuzzle(theme, excludeId = null) {
    const list = getPuzzlesByTheme(theme);
    const solvedSet = new Set(store.getState().solvedPuzzles);
    const rating = store.getState().puzzleRating;

    const unsolved = list.filter((p) => !solvedSet.has(p.id) && p.id !== excludeId);
    const pool = unsolved.length > 0 ? unsolved : list.filter((p) => p.id !== excludeId);
    const candidates = pool.length > 0 ? pool : list;

    // Pick closest puzzle to user's current rating
    return [...candidates].sort((a, b) => Math.abs(a.rating - rating) - Math.abs(b.rating - rating))[0];
  }

  function loadPuzzle(puzzle) {
    if (replyTimer) clearTimeout(replyTimer);
    currentPuzzle = puzzle;
    chess = new Chess(puzzle.fen);
    plyIndex = 0;
    status = 'active';
    hintLevel = 0;
    usedHint = false;
    hasFailedAttempt = false;
    lastMove = null;
    feedback = null;
    ratingDelta = null;
    renderAll();
  }

  function handleBoardMove({ from, to, promotion }) {
    if (status !== 'active') return;
    const expectedUci = currentPuzzle.solution[plyIndex];
    const testChess = new Chess(chess.fen());
    const played = testChess.move({ from, to, promotion: promotion || undefined });
    if (!played) return;

    const playedUci = `${played.from}${played.to}${played.promotion || ''}`;
    const isFinalMove = plyIndex === currentPuzzle.solution.length - 1;
    const isExactMatch = playedUci === expectedUci;
    const isAlternateMate = isFinalMove && currentPuzzle.expectMate && testChess.isCheckmate();

    if (isExactMatch || isAlternateMate) {
      chess.move({ from, to, promotion: promotion || undefined });
      lastMove = { from: played.from, to: played.to };
      hintLevel = 0;
      plyIndex++;
      sound.playForChessMove(played, chess);

      if (plyIndex >= currentPuzzle.solution.length) {
        status = 'solved';
        const res = store.recordPuzzleResult(
          currentPuzzle.id,
          currentPuzzle.rating,
          !hasFailedAttempt,
          usedHint
        );
        ratingDelta = res.delta;
        feedback = {
          tone: 'good',
          text: `Solved! ${currentPuzzle.explanation}`
        };
        setTimeout(() => sound.playSuccess(), 130);
        if (showToast && res.xpGain > 0) {
          showToast(`Puzzle solved! +${res.xpGain} XP`);
        }
        renderAll();
      } else {
        feedback = {
          tone: 'info',
          text: `Good find (${played.san})! Keep going — calculate the follow-up...`
        };
        renderAll();

        // Play opponent's forced reply
        const oppUci = currentPuzzle.solution[plyIndex];
        replyTimer = setTimeout(() => {
          const oppFrom = oppUci.slice(0, 2);
          const oppTo = oppUci.slice(2, 4);
          const oppPromo = oppUci[4] || undefined;
          const reply = chess.move({ from: oppFrom, to: oppTo, promotion: oppPromo });
          if (reply) {
            lastMove = { from: reply.from, to: reply.to };
            plyIndex++;
            sound.playForChessMove(reply, chess);
          }
          renderAll();
        }, 380);
      }
    } else {
      sound.playError();
      if (!hasFailedAttempt) {
        hasFailedAttempt = true;
        const res = store.recordPuzzleResult(currentPuzzle.id, currentPuzzle.rating, false, usedHint);
        ratingDelta = res.delta;
      }
      feedback = {
        tone: 'danger',
        text: `${played.san} isn’t the sharpest move here. Look again for forcing checks, captures, or double attacks—or click Hint.`
      };
      renderAll();
    }
  }

  function revealSolution() {
    if (status === 'solved') return;
    if (!hasFailedAttempt) {
      hasFailedAttempt = true;
      const res = store.recordPuzzleResult(currentPuzzle.id, currentPuzzle.rating, false, true);
      ratingDelta = res.delta;
    }

    // Play out remaining moves step-by-step
    const remaining = currentPuzzle.solution.slice(plyIndex);
    status = 'failed';
    feedback = {
      tone: 'warn',
      text: `Solution: ${currentPuzzle.explanation}`
    };

    let idx = 0;
    function step() {
      if (idx >= remaining.length) {
        renderAll();
        return;
      }
      const uci = remaining[idx];
      const m = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined });
      if (m) {
        lastMove = { from: m.from, to: m.to };
        sound.playForChessMove(m, chess);
      }
      plyIndex++;
      idx++;
      renderAll();
      if (idx < remaining.length) {
        replyTimer = setTimeout(step, 500);
      }
    }
    step();
  }

  function renderFilterBar() {
    const bar = container.querySelector('#puzzle-theme-bar');
    if (!bar) return;
    bar.innerHTML = PUZZLE_THEMES.map(
      (t) => `
      <button type="button" class="filter-pill ${activeTheme === t ? 'is-active' : ''}" data-theme="${t}">
        ${t}
      </button>
    `
    ).join('');

    bar.querySelectorAll('[data-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTheme = btn.dataset.theme;
        loadPuzzle(pickNextPuzzle(activeTheme));
      });
    });
  }

  function renderPanel() {
    const panel = container.querySelector('#puzzle-panel');
    if (!panel || !currentPuzzle) return;

    const st = store.getState();
    const sideLabel = new Chess(currentPuzzle.fen).turn() === 'w' ? 'White to play' : 'Black to play';
    const deltaTag =
      ratingDelta !== null
        ? `<span class="tag ${ratingDelta >= 0 ? 'tag-good' : 'tag-danger'}">${
            ratingDelta >= 0 ? `+${ratingDelta}` : ratingDelta
          }</span>`
        : '';

    panel.innerHTML = `
      <div class="puzzle-metrics">
        <div class="metric-box">
          <div class="metric-box-val" style="display:flex;align-items:center;gap:0.4rem;">
            ${st.puzzleRating} ${deltaTag}
          </div>
          <div class="metric-box-label">Puzzle Rating</div>
        </div>
        <div class="metric-box">
          <div class="metric-box-val">${st.puzzleStreak}</div>
          <div class="metric-box-label">Streak (Best ${st.bestPuzzleStreak})</div>
        </div>
        <div class="metric-box">
          <div class="metric-box-val">${st.solvedPuzzles.length}/${PUZZLES.length}</div>
          <div class="metric-box-label">Solved</div>
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
        <span class="tag tag-brass">${currentPuzzle.theme}</span>
        <span class="xp-meta">Target Rating · ${currentPuzzle.rating}</span>
      </div>

      <div>
        <h1 style="font-size:1.5rem;margin-bottom:0.35rem;">${currentPuzzle.title}</h1>
        <p style="font-weight:600;color:var(--accent-walnut);font-size:0.92rem;">
          ${sideLabel} — Find the winning tactic!
        </p>
      </div>

      ${
        hintLevel >= 1 && status === 'active'
          ? `<div class="feedback-banner is-info"><strong>Hint:</strong> ${currentPuzzle.hintText}</div>`
          : ''
      }

      ${
        feedback
          ? `<div class="feedback-banner is-${feedback.tone}" id="puzzle-feedback">${feedback.text}</div>`
          : ''
      }

      <div class="panel-actions">
        ${
          status === 'active'
            ? `
              <button type="button" class="btn btn-secondary btn-sm" id="puzzle-hint-btn">
                ${hintLevel === 0 ? 'Hint: Highlight Piece' : 'Hint: Show Move Arrow'}
              </button>
              <button type="button" class="btn btn-ghost btn-sm" id="puzzle-solution-btn">
                Show Solution
              </button>
            `
            : `
              <button type="button" class="btn btn-good" id="puzzle-next-btn">Next Puzzle →</button>
              <button type="button" class="btn btn-ghost btn-sm" id="puzzle-retry-btn">Retry</button>
            `
        }
        ${
          status === 'active'
            ? `<button type="button" class="btn btn-ghost btn-sm" id="puzzle-skip-btn">Skip →</button>`
            : ''
        }
      </div>
    `;

    const hintBtn = panel.querySelector('#puzzle-hint-btn');
    if (hintBtn) {
      hintBtn.addEventListener('click', () => {
        usedHint = true;
        hintLevel = Math.min(2, hintLevel + 1);
        renderAll();
      });
    }

    const solBtn = panel.querySelector('#puzzle-solution-btn');
    if (solBtn) {
      solBtn.addEventListener('click', revealSolution);
    }

    const nextBtn = panel.querySelector('#puzzle-next-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        loadPuzzle(pickNextPuzzle(activeTheme, currentPuzzle.id));
      });
    }

    const retryBtn = panel.querySelector('#puzzle-retry-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => loadPuzzle(currentPuzzle));
    }

    const skipBtn = panel.querySelector('#puzzle-skip-btn');
    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        loadPuzzle(pickNextPuzzle(activeTheme, currentPuzzle.id));
      });
    }
  }

  function renderBoard() {
    if (!board || !currentPuzzle) return;
    const orientation = new Chess(currentPuzzle.fen).turn();
    const expected = currentPuzzle.solution[plyIndex];
    const highlights = {};
    const arrows = [];

    if (status === 'active' && expected) {
      if (hintLevel >= 1) {
        highlights[expected.slice(0, 2)] = 'hint';
      }
      if (hintLevel >= 2) {
        arrows.push({ from: expected.slice(0, 2), to: expected.slice(2, 4), color: 'green' });
      }
    }

    board.setState({
      fen: chess.fen(),
      orientation,
      interactive: status === 'active' && chess.turn() === orientation,
      playerColor: orientation,
      lastMove,
      highlights,
      arrows,
      showCoordinates: store.getState().preferences.showCoordinates
    });
  }

  function renderAll() {
    renderFilterBar();
    renderPanel();
    renderBoard();
  }

  container.innerHTML = `
    <div>
      <div class="theme-filter-bar" id="puzzle-theme-bar" role="tablist" aria-label="Puzzle theme filter"></div>
      <div class="workspace-layout">
        <div class="board-column">
          <div id="puzzle-board-mount" style="width:100%;display:flex;justify-content:center;"></div>
        </div>
        <section class="paper-card study-panel" id="puzzle-panel"></section>
      </div>
    </div>
  `;

  currentPuzzle = pickNextPuzzle(activeTheme);
  chess = new Chess(currentPuzzle.fen);

  board = new ChessBoard(container.querySelector('#puzzle-board-mount'), {
    fen: chess.fen(),
    orientation: chess.turn(),
    onMove: handleBoardMove
  });

  const unsub = store.subscribe(() => {
    renderBoard();
  });

  renderAll();

  return {
    destroy() {
      unsub();
      if (replyTimer) clearTimeout(replyTimer);
      if (board) board.destroy();
    }
  };
}
