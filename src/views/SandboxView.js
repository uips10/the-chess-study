import { Chess } from 'chess.js';
import { analyzePosition, evalToWhitePercent, formatEvalScore } from '../engine/aiEngine.js';
import { computeControlMap } from '../engine/chessRules.js';
import { identifyOpening } from '../data/openings.js';
import { ChessBoard } from '../components/ChessBoard.js';
import { sound } from '../utils/sound.js';

const PRESET_POSITIONS = [
  {
    id: 'start',
    label: 'Starting Position',
    moves: []
  },
  {
    id: 'italian',
    label: 'Italian Game (1.e4 e5 2.Nf3 Nc6 3.Bc4)',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4']
  },
  {
    id: 'qg',
    label: 'Queen’s Gambit (1.d4 d5 2.c4)',
    moves: ['d4', 'd5', 'c4']
  },
  {
    id: 'london',
    label: 'London System (1.d4 d5 2.Bf4)',
    moves: ['d4', 'd5', 'Bf4']
  },
  {
    id: 'sicilian',
    label: 'Sicilian Defense (1.e4 c5 2.Nf3)',
    moves: ['e4', 'c5', 'Nf3']
  },
  {
    id: 'endgame-kq',
    label: 'Endgame: King & Queen vs King',
    fen: '8/8/3k4/8/8/8/4K3/Q7 w - - 0 1'
  },
  {
    id: 'endgame-opp',
    label: 'Endgame: King & Pawn Opposition',
    fen: '4k3/8/8/3KP3/8/8/8/8 w - - 0 1'
  }
];

export function mountSandboxView(container, { store, showToast }) {
  let startFen = new Chess().fen();
  let history = []; // [{ san, from, to, fen }]
  let cursor = -1; // -1 = startFen, 0..history.length-1 = move index
  let orientation = 'w';
  let showBestArrow = true;
  let showBookArrows = true;
  let showHeatmap = false;
  let selectedPresetId = '';
  let analysis = null;
  let board = null;

  function getCurrentFen() {
    if (cursor < 0 || history.length === 0) return startFen;
    return history[cursor].fen;
  }

  function getCurrentSanHistory() {
    if (cursor < 0) return [];
    return history.slice(0, cursor + 1).map((h) => h.san);
  }

  function recomputeAnalysis() {
    const fen = getCurrentFen();
    analysis = analyzePosition(fen, {
      depth: 1,
      quiescence: true,
      maxNodes: 2500,
      topN: 3
    });
  }

  function playMoveOnSandbox(moveInput) {
    const chess = new Chess(getCurrentFen());
    const move = chess.move(moveInput);
    if (!move) return false;

    // Truncate any future branch if scrubbing in the middle
    history = history.slice(0, cursor + 1);
    history.push({
      san: move.san,
      from: move.from,
      to: move.to,
      fen: chess.fen()
    });
    cursor = history.length - 1;
    sound.playForChessMove(move, chess);
    recomputeAnalysis();
    renderAll();
    return true;
  }

  function loadPreset(presetId) {
    const preset = PRESET_POSITIONS.find((p) => p.id === presetId);
    if (!preset) return;
    selectedPresetId = presetId === 'start' ? '' : presetId;
    if (preset.fen) {
      startFen = preset.fen;
      history = [];
      cursor = -1;
    } else {
      const c = new Chess();
      startFen = c.fen();
      history = [];
      for (const san of preset.moves) {
        const m = c.move(san);
        if (m) {
          history.push({ san: m.san, from: m.from, to: m.to, fen: c.fen() });
        }
      }
      cursor = history.length - 1;
    }
    recomputeAnalysis();
    renderAll();
  }

  function loadCustomFen(fenStr) {
    try {
      const test = new Chess(fenStr.trim());
      startFen = test.fen();
      selectedPresetId = '';
      history = [];
      cursor = -1;
      recomputeAnalysis();
      renderAll();
      if (showToast) showToast('Custom FEN position loaded.');
    } catch {
      if (showToast) showToast('Invalid FEN string — please check the format.');
    }
  }

  function renderEvalBar() {
    const barEl = container.querySelector('#sandbox-eval-bar');
    if (!barEl || !analysis) return;
    const turn = new Chess(getCurrentFen()).turn();
    const whitePct = evalToWhitePercent(analysis.scoreCp, analysis.mateIn, turn);
    const label = formatEvalScore(analysis.scoreCp, analysis.mateIn);
    const whiteFavored = whitePct >= 50;

    barEl.className = `eval-bar ${orientation === 'b' ? 'is-flipped' : ''}`;
    barEl.innerHTML = `
      <div class="eval-bar-white" style="height:${whitePct}%"></div>
      <span class="eval-bar-label ${whiteFavored ? 'is-white-favored' : 'is-black-favored'}">${label}</span>
    `;
  }

  function renderPanel() {
    const panel = container.querySelector('#sandbox-panel');
    if (!panel) return;
    const fen = getCurrentFen();
    const isStandardStart = startFen === new Chess().fen();
    const sanHistory = getCurrentSanHistory();
    const opening = isStandardStart ? identifyOpening(sanHistory) : null;
    const best = analysis?.bestMove;

    panel.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
        <div>
          <span class="tag tag-brass">Interactive Lab</span>
          <h1 style="font-size:1.45rem;margin-top:0.25rem;">Opening & Analysis Board</h1>
        </div>
        <div style="display:flex;gap:0.35rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="sb-flip-btn">Flip</button>
          <button type="button" class="btn btn-ghost btn-sm" id="sb-reset-btn">Reset</button>
        </div>
      </div>

      <div>
        <label for="sb-preset-select" class="coach-title" style="display:block;margin-bottom:0.35rem;">Load Study Position</label>
        <select id="sb-preset-select" class="theme-select" style="width:100%;">
          <option value="" ${selectedPresetId === '' ? 'selected' : ''}>Choose an opening or endgame preset...</option>
          ${PRESET_POSITIONS.map((p) => `<option value="${p.id}" ${selectedPresetId === p.id ? 'selected' : ''}>${p.label}</option>`).join('')}
        </select>
      </div>

      ${
        opening
          ? `
        <div class="opening-card" id="opening-explorer-card">
          <div class="opening-header">
            <strong style="font-family:var(--font-serif);font-size:1.05rem;">${opening.name}</strong>
            <span class="eco-code">${opening.eco}</span>
          </div>
          <p style="font-size:0.84rem;color:var(--ink-secondary);">${opening.plan}</p>
          ${
            opening.continuations.length > 0
              ? `
            <div class="book-move-list">
              ${opening.continuations
                .map(
                  (c) => `
                <button type="button" class="book-move-btn" data-book-san="${c.san}">
                  <span class="book-move-san">${c.san}</span>
                  <span class="book-move-idea">${c.idea}</span>
                </button>
              `
                )
                .join('')}
            </div>
          `
              : ''
          }
        </div>
      `
          : ''
      }

      <div class="coach-card">
        <div class="coach-card-head">
          <span class="coach-title">Engine Evaluation</span>
          <span class="tag tag-neutral" style="font-family:var(--font-mono);">${formatEvalScore(
            analysis.scoreCp,
            analysis.mateIn
          )}</span>
        </div>
        <p style="font-size:0.86rem;color:var(--ink-secondary);">
          ${
            best
              ? `Top engine idea: <strong style="font-family:var(--font-mono);color:var(--ink-primary);">${best.san}</strong> (${best.from} → ${best.to})`
              : 'Position is game over.'
          }
        </p>
        <div class="panel-actions">
          <button type="button" class="btn btn-ghost btn-sm ${showBestArrow ? 'is-active' : ''}" id="sb-toggle-best">
            Best Move Arrow: ${showBestArrow ? 'On' : 'Off'}
          </button>
          <button type="button" class="btn btn-ghost btn-sm ${showBookArrows ? 'is-active' : ''}" id="sb-toggle-book">
            Book Arrows: ${showBookArrows ? 'On' : 'Off'}
          </button>
          <button type="button" class="btn btn-ghost btn-sm ${showHeatmap ? 'is-active' : ''}" id="sb-toggle-heatmap">
            Control Heatmap: ${showHeatmap ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      <div>
        <div class="scrub-bar" style="margin-bottom:0.45rem;">
          <button type="button" class="btn btn-secondary btn-sm" id="sb-first" ${cursor < 0 ? 'disabled' : ''}>|&lt;</button>
          <button type="button" class="btn btn-secondary btn-sm" id="sb-prev" ${cursor < 0 ? 'disabled' : ''}>&lt;</button>
          <button type="button" class="btn btn-secondary btn-sm" id="sb-next" ${cursor >= history.length - 1 ? 'disabled' : ''}>&gt;</button>
          <button type="button" class="btn btn-secondary btn-sm" id="sb-last" ${cursor >= history.length - 1 ? 'disabled' : ''}>&gt;|</button>
        </div>
        <div class="move-list-box" style="max-height:130px;">
          ${
            history.length === 0
              ? '<div style="padding:0.45rem;font-size:0.82rem;color:var(--ink-muted);text-align:center;">Play moves on the board or click an Opening Explorer line.</div>'
              : history
                  .map(
                    (h, idx) =>
                      `${idx % 2 === 0 ? `<span class="move-num" style="margin-right:3px;">${Math.floor(idx / 2) + 1}.</span>` : ''}<button type="button" class="move-cell ${
                        idx === cursor ? 'is-current' : ''
                      }" style="display:inline-flex;margin-right:4px;" data-sb-cursor="${idx}">${h.san}</button>`
                  )
                  .join('')
          }
        </div>
      </div>

      <div>
        <div class="coach-title" style="margin-bottom:0.35rem;">FEN Position & Export</div>
        <div class="fen-input-row">
          <input type="text" class="fen-input" id="sb-fen-input" value="${fen}" aria-label="FEN string" />
          <button type="button" class="btn btn-secondary btn-sm" id="sb-load-fen">Load</button>
          <button type="button" class="btn btn-ghost btn-sm" id="sb-copy-fen">Copy</button>
        </div>
      </div>
    `;

    panel.querySelector('#sb-flip-btn').addEventListener('click', () => {
      orientation = orientation === 'w' ? 'b' : 'w';
      renderAll();
    });

    panel.querySelector('#sb-reset-btn').addEventListener('click', () => loadPreset('start'));

    panel.querySelector('#sb-preset-select').addEventListener('change', (e) => {
      if (e.target.value) loadPreset(e.target.value);
    });

    panel.querySelectorAll('[data-book-san]').forEach((btn) => {
      btn.addEventListener('click', () => playMoveOnSandbox(btn.dataset.bookSan));
    });

    panel.querySelector('#sb-toggle-best').addEventListener('click', () => {
      showBestArrow = !showBestArrow;
      renderAll();
    });
    panel.querySelector('#sb-toggle-book').addEventListener('click', () => {
      showBookArrows = !showBookArrows;
      renderAll();
    });
    panel.querySelector('#sb-toggle-heatmap').addEventListener('click', () => {
      showHeatmap = !showHeatmap;
      renderAll();
    });

    panel.querySelector('#sb-first').addEventListener('click', () => {
      cursor = -1;
      recomputeAnalysis();
      renderAll();
    });
    panel.querySelector('#sb-prev').addEventListener('click', () => {
      cursor = Math.max(-1, cursor - 1);
      recomputeAnalysis();
      renderAll();
    });
    panel.querySelector('#sb-next').addEventListener('click', () => {
      cursor = Math.min(history.length - 1, cursor + 1);
      recomputeAnalysis();
      renderAll();
    });
    panel.querySelector('#sb-last').addEventListener('click', () => {
      cursor = history.length - 1;
      recomputeAnalysis();
      renderAll();
    });

    panel.querySelectorAll('[data-sb-cursor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cursor = parseInt(btn.dataset.sbCursor, 10);
        recomputeAnalysis();
        renderAll();
      });
    });

    panel.querySelector('#sb-load-fen').addEventListener('click', () => {
      loadCustomFen(panel.querySelector('#sb-fen-input').value);
    });

    panel.querySelector('#sb-copy-fen').addEventListener('click', () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(fen).catch(() => {});
      }
      if (showToast) showToast('FEN copied to clipboard!');
    });
  }

  function renderBoard() {
    if (!board) return;
    const fen = getCurrentFen();
    const chess = new Chess(fen);
    const lastRec = cursor >= 0 ? history[cursor] : null;

    const arrows = [];
    if (showBookArrows && startFen === new Chess().fen()) {
      const opening = identifyOpening(getCurrentSanHistory());
      for (const cont of opening.continuations.slice(0, 2)) {
        const probe = new Chess(fen);
        const m = probe.move(cont.san);
        if (m) {
          arrows.push({ from: m.from, to: m.to, color: 'gold' });
        }
      }
    }
    if (showBestArrow && analysis?.bestMove) {
      arrows.push({
        from: analysis.bestMove.from,
        to: analysis.bestMove.to,
        color: 'green'
      });
    }

    const heatmap = showHeatmap ? computeControlMap(chess) : null;

    board.setState({
      fen,
      orientation,
      interactive: true,
      playerColor: null,
      lastMove: lastRec ? { from: lastRec.from, to: lastRec.to } : null,
      arrows,
      heatmap,
      showCoordinates: store.getState().preferences.showCoordinates
    });
  }

  function renderAll() {
    renderEvalBar();
    renderPanel();
    renderBoard();
  }

  container.innerHTML = `
    <div class="workspace-layout">
      <div class="board-column">
        <div class="board-with-eval">
          <div class="eval-bar" id="sandbox-eval-bar" aria-label="Sandbox evaluation"></div>
          <div id="sandbox-board-mount"></div>
        </div>
      </div>
      <section class="paper-card study-panel" id="sandbox-panel"></section>
    </div>
  `;

  recomputeAnalysis();

  board = new ChessBoard(container.querySelector('#sandbox-board-mount'), {
    fen: getCurrentFen(),
    orientation,
    onMove: ({ from, to, promotion }) =>
      playMoveOnSandbox({ from, to, promotion: promotion || undefined })
  });

  const unsub = store.subscribe(() => renderBoard());
  renderAll();

  return {
    destroy() {
      unsub();
      if (board) board.destroy();
    }
  };
}
