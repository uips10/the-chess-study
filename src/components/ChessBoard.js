import { Chess } from 'chess.js';
import { FILES, RANKS, getKingSquare } from '../engine/chessRules.js';
import { getPieceSvg } from './pieces.js';

const ARROW_COLORS = {
  green: 'rgba(44, 102, 74, 0.85)',
  gold: 'rgba(182, 130, 52, 0.88)',
  red: 'rgba(184, 70, 53, 0.85)',
  blue: 'rgba(54, 104, 148, 0.84)'
};

/**
 * Reusable interactive 8x8 ChessBoard supporting:
 * - Click-to-move AND smooth pointer drag-and-drop
 * - Legal move dots & capture rings
 * - Promotion piece picker modal
 * - SVG arrow overlays (coach hints, book moves, threats)
 * - Square highlights (last move, check, lesson targets, threats, control heatmap)
 */
export class ChessBoard {
  constructor(container, options = {}) {
    this.container = container;
    this.onMove = options.onMove || (() => {});
    this.onSquareClick = options.onSquareClick || null;

    this.state = {
      fen: options.fen || new Chess().fen(),
      orientation: options.orientation || 'w',
      interactive: options.interactive !== false,
      playerColor: options.playerColor || null, // null = allow side to move
      lastMove: null, // { from, to }
      arrows: [], // [{ from, to, color: 'green'|'gold'|'red'|'blue' }]
      highlights: {}, // { e4: 'target'|'threat'|'good'|'warn'|'hint' }
      heatmap: null, // { e4: { white: n, black: n } }
      showCoordinates: options.showCoordinates !== false
    };

    this.chess = new Chess(this.state.fen);
    this.selectedSquare = null;
    this.legalTargets = [];
    this.pendingPromotion = null; // { from, to, color }
    this.dragState = null;

    this._handlePointerMove = this._handlePointerMove.bind(this);
    this._handlePointerUp = this._handlePointerUp.bind(this);
    this._mount();
    this.render();
  }

  _mount() {
    this.container.innerHTML = `
      <div class="chess-board-frame">
        <div class="chess-board-inner">
          <div class="chess-board-grid" role="grid" aria-label="Chess board"></div>
          <svg class="chess-board-arrows" viewBox="0 0 800 800" aria-hidden="true"></svg>
          <div class="chess-promotion-overlay" hidden></div>
        </div>
      </div>
    `;

    this.frameEl = this.container.querySelector('.chess-board-frame');
    this.innerEl = this.container.querySelector('.chess-board-inner');
    this.gridEl = this.container.querySelector('.chess-board-grid');
    this.arrowsEl = this.container.querySelector('.chess-board-arrows');
    this.promoEl = this.container.querySelector('.chess-promotion-overlay');

    this.gridEl.addEventListener('pointerdown', (e) => this._handlePointerDown(e));
    window.addEventListener('pointermove', this._handlePointerMove);
    window.addEventListener('pointerup', this._handlePointerUp);
  }

  destroy() {
    window.removeEventListener('pointermove', this._handlePointerMove);
    window.removeEventListener('pointerup', this._handlePointerUp);
    this._clearDragGhost();
  }

  setState(partial) {
    const fenChanged = partial.fen && partial.fen !== this.state.fen;
    this.state = { ...this.state, ...partial };
    if (partial.fen) {
      this.chess = new Chess(partial.fen);
    }
    if (fenChanged) {
      this.selectedSquare = null;
      this.legalTargets = [];
      this.pendingPromotion = null;
    }
    this.render();
  }

  getDisplayOrder() {
    const ranks = this.state.orientation === 'w' ? RANKS : [...RANKS].reverse();
    const files = this.state.orientation === 'w' ? FILES : [...FILES].reverse();
    return { ranks, files };
  }

  squareToSvgCenter(square) {
    const { ranks, files } = this.getDisplayOrder();
    const col = files.indexOf(square[0]);
    const row = ranks.indexOf(square[1]);
    return { x: col * 100 + 50, y: row * 100 + 50 };
  }

  _canMovePieceAt(square) {
    if (!this.state.interactive || this.pendingPromotion) return false;
    const piece = this.chess.get(square);
    if (!piece) return false;
    if (piece.color !== this.chess.turn()) return false;
    if (this.state.playerColor && piece.color !== this.state.playerColor) return false;
    return true;
  }

  _selectSquare(square) {
    this.selectedSquare = square;
    this.legalTargets = this.chess.moves({ square, verbose: true });
    this.render();
  }

  _clearSelection() {
    this.selectedSquare = null;
    this.legalTargets = [];
    this.render();
  }

  _attemptMove(from, to) {
    const matching = this.legalTargets.filter((m) => m.from === from && m.to === to);
    if (matching.length === 0) return false;

    const isPromotion = matching.some((m) => m.promotion);
    if (isPromotion) {
      const piece = this.chess.get(from);
      this.pendingPromotion = { from, to, color: piece ? piece.color : this.chess.turn() };
      this._renderPromotionPicker();
      return true;
    }

    this.selectedSquare = null;
    this.legalTargets = [];
    this.onMove({ from, to, promotion: null });
    return true;
  }

  _handlePointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const sqEl = e.target.closest('[data-square]');
    if (!sqEl) return;
    const square = sqEl.dataset.square;

    if (this.onSquareClick) {
      this.onSquareClick(square);
    }

    if (!this.state.interactive || this.pendingPromotion) return;

    // If a piece is already selected and user clicks a legal destination, complete the move
    if (this.selectedSquare && this.legalTargets.some((m) => m.to === square)) {
      this._attemptMove(this.selectedSquare, square);
      return;
    }

    // Otherwise check if user pressed on a movable piece
    if (this._canMovePieceAt(square)) {
      const wasSame = this.selectedSquare === square;
      this._selectSquare(square);

      const piece = this.chess.get(square);
      const rect = sqEl.getBoundingClientRect();
      this.dragState = {
        from: square,
        piece,
        startX: e.clientX,
        startY: e.clientY,
        squareSize: rect.width,
        dragging: false,
        wasSame,
        ghostEl: null
      };
    } else {
      this._clearSelection();
    }
  }

  _handlePointerMove(e) {
    if (!this.dragState) return;
    const dx = e.clientX - this.dragState.startX;
    const dy = e.clientY - this.dragState.startY;

    if (!this.dragState.dragging && Math.hypot(dx, dy) > 6) {
      this.dragState.dragging = true;
      const ghost = document.createElement('div');
      ghost.className = 'chess-drag-ghost';
      ghost.style.width = `${this.dragState.squareSize}px`;
      ghost.style.height = `${this.dragState.squareSize}px`;
      ghost.innerHTML = getPieceSvg(this.dragState.piece.color, this.dragState.piece.type);
      document.body.appendChild(ghost);
      this.dragState.ghostEl = ghost;

      const srcEl = this.gridEl.querySelector(`[data-square="${this.dragState.from}"] .chess-piece`);
      if (srcEl) srcEl.classList.add('is-dragging-source');
    }

    if (this.dragState.dragging && this.dragState.ghostEl) {
      this.dragState.ghostEl.style.transform = `translate(${e.clientX - this.dragState.squareSize / 2}px, ${
        e.clientY - this.dragState.squareSize / 2
      }px)`;
    }
  }

  _handlePointerUp(e) {
    if (!this.dragState) return;
    const ds = this.dragState;
    this.dragState = null;
    this._clearDragGhost(ds.ghostEl);

    const srcEl = this.gridEl.querySelector(`[data-square="${ds.from}"] .chess-piece`);
    if (srcEl) srcEl.classList.remove('is-dragging-source');

    if (ds.dragging) {
      const targetEl = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-square]');
      const targetSquare = targetEl?.dataset.square;
      if (targetSquare && targetSquare !== ds.from) {
        const moved = this._attemptMove(ds.from, targetSquare);
        if (!moved) {
          this.render();
        }
      } else {
        this.render();
      }
    } else if (ds.wasSame) {
      this._clearSelection();
    }
  }

  _clearDragGhost(el) {
    if (el && el.parentNode) {
      el.parentNode.removeChild(el);
    }
    document.querySelectorAll('.chess-drag-ghost').forEach((node) => node.remove());
  }

  _renderPromotionPicker() {
    if (!this.pendingPromotion) {
      this.promoEl.hidden = true;
      this.promoEl.innerHTML = '';
      return;
    }

    const { from, to, color } = this.pendingPromotion;
    const choices = [
      { type: 'q', label: 'Queen' },
      { type: 'r', label: 'Rook' },
      { type: 'b', label: 'Bishop' },
      { type: 'n', label: 'Knight' }
    ];

    this.promoEl.hidden = false;
    this.promoEl.innerHTML = `
      <div class="promotion-card" role="dialog" aria-label="Choose promotion piece">
        <div class="promotion-title">Promote Pawn</div>
        <div class="promotion-options">
          ${choices
            .map(
              (c) => `
            <button type="button" class="promotion-btn" data-promo="${c.type}" aria-label="${c.label}" title="${c.label}">
              ${getPieceSvg(color, c.type)}
              <span>${c.label}</span>
            </button>
          `
            )
            .join('')}
        </div>
        <button type="button" class="promotion-cancel">Cancel</button>
      </div>
    `;

    this.promoEl.querySelectorAll('[data-promo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const promo = btn.dataset.promo;
        this.pendingPromotion = null;
        this.promoEl.hidden = true;
        this.selectedSquare = null;
        this.legalTargets = [];
        this.onMove({ from, to, promotion: promo });
      });
    });

    this.promoEl.querySelector('.promotion-cancel').addEventListener('click', () => {
      this.pendingPromotion = null;
      this.promoEl.hidden = true;
      this._clearSelection();
    });
  }

  render() {
    const { ranks, files } = this.getDisplayOrder();
    const { lastMove, highlights, heatmap, showCoordinates } = this.state;
    const inCheck = this.chess.isCheck();
    const checkKingSq = inCheck ? getKingSquare(this.chess, this.chess.turn()) : null;
    const legalDestSet = new Set(this.legalTargets.map((m) => m.to));

    const fragments = [];
    for (let rIdx = 0; rIdx < 8; rIdx++) {
      for (let fIdx = 0; fIdx < 8; fIdx++) {
        const file = files[fIdx];
        const rank = ranks[rIdx];
        const sq = `${file}${rank}`;
        const fileNum = FILES.indexOf(file);
        const rankNum = parseInt(rank, 10);
        const isLight = (fileNum + rankNum) % 2 === 1;

        const piece = this.chess.get(sq);
        const classes = ['chess-square', isLight ? 'is-light' : 'is-dark'];

        if (lastMove && (lastMove.from === sq || lastMove.to === sq)) {
          classes.push('is-last-move');
        }
        if (this.selectedSquare === sq) {
          classes.push('is-selected');
        }
        if (checkKingSq === sq) {
          classes.push('is-in-check');
        }
        if (highlights && highlights[sq]) {
          classes.push(`is-hl-${highlights[sq]}`);
        }
        if (this._canMovePieceAt(sq)) {
          classes.push('is-movable');
        }

        // Optional Square Control Heatmap
        let heatBadge = '';
        if (heatmap && heatmap[sq]) {
          const { white, black } = heatmap[sq];
          if (white > black) {
            classes.push('is-heat-white');
            heatBadge = `<span class="heat-pip heat-w" title="White controls (${white} vs ${black})">+${white - black}</span>`;
          } else if (black > white) {
            classes.push('is-heat-black');
            heatBadge = `<span class="heat-pip heat-b" title="Black controls (${black} vs ${white})">-${black - white}</span>`;
          } else if (white > 0 && black > 0) {
            classes.push('is-heat-contested');
            heatBadge = `<span class="heat-pip heat-c" title="Contested (${white} vs ${black})">=</span>`;
          }
        }

        const isLegalTarget = legalDestSet.has(sq);
        const targetIndicator = isLegalTarget
          ? piece
            ? '<span class="legal-capture-ring" aria-hidden="true"></span>'
            : '<span class="legal-dot" aria-hidden="true"></span>'
          : '';

        const rankCoord =
          showCoordinates && fIdx === 0
            ? `<span class="coord coord-rank">${rank}</span>`
            : '';
        const fileCoord =
          showCoordinates && rIdx === 7
            ? `<span class="coord coord-file">${file}</span>`
            : '';

        const pieceMarkup = piece
          ? `<div class="chess-piece" data-piece="${piece.color}${piece.type}">${getPieceSvg(piece.color, piece.type)}</div>`
          : '';

        fragments.push(`
          <div class="${classes.join(' ')}" data-square="${sq}" role="gridcell" aria-label="${sq}">
            ${rankCoord}
            ${fileCoord}
            ${heatBadge}
            ${pieceMarkup}
            ${targetIndicator}
          </div>
        `);
      }
    }

    this.gridEl.innerHTML = fragments.join('');
    this._renderArrows();
    if (!this.pendingPromotion) {
      this.promoEl.hidden = true;
    }
  }

  _renderArrows() {
    const arrows = this.state.arrows || [];
    if (arrows.length === 0) {
      this.arrowsEl.innerHTML = '';
      return;
    }

    const parts = arrows.map((arrow) => {
      const from = this.squareToSvgCenter(arrow.from);
      const to = this.squareToSvgCenter(arrow.to);
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const len = Math.hypot(dx, dy);
      if (len < 1) return '';

      const ux = dx / len;
      const uy = dy / len;
      const startX = from.x + ux * 18;
      const startY = from.y + uy * 18;
      const headLen = 30;
      const headWidth = 24;
      const endX = to.x - ux * headLen;
      const endY = to.y - uy * headLen;

      const tipX = to.x - ux * 6;
      const tipY = to.y - uy * 6;
      const leftX = endX - uy * (headWidth / 2);
      const leftY = endY + ux * (headWidth / 2);
      const rightX = endX + uy * (headWidth / 2);
      const rightY = endY - ux * (headWidth / 2);

      const fill = ARROW_COLORS[arrow.color] || ARROW_COLORS.green;

      return `
        <g class="board-arrow-item">
          <line x1="${startX}" y1="${startY}" x2="${endX}" y2="${endY}" stroke="${fill}" stroke-width="14" stroke-linecap="round" />
          <polygon points="${tipX},${tipY} ${leftX},${leftY} ${rightX},${rightY}" fill="${fill}" />
        </g>
      `;
    });

    this.arrowsEl.innerHTML = parts.join('');
  }
}
