/**
 * Procedural Web Audio API sound synthesizer for warm wooden chess interactions.
 * Zero external audio assets needed; gracefully no-ops when muted or unsupported.
 */

class ChessSoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  _getCtx() {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _woodTap(offsetSec = 0, pitch = 190, gainPeak = 0.24, duration = 0.065) {
    const ctx = this._getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + offsetSec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.48, now + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(920, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  _tone(offsetSec, freq, gainPeak = 0.12, duration = 0.22, type = 'sine') {
    const ctx = this._getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + offsetSec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playMove() {
    this._woodTap(0, 185, 0.22, 0.06);
  }

  playCapture() {
    this._woodTap(0, 260, 0.28, 0.055);
    this._woodTap(0.028, 145, 0.22, 0.075);
  }

  playCastle() {
    this._woodTap(0, 185, 0.2, 0.055);
    this._woodTap(0.09, 210, 0.22, 0.06);
  }

  playCheck() {
    this._woodTap(0, 220, 0.22, 0.06);
    this._tone(0.02, 660, 0.09, 0.18, 'triangle');
  }

  playSuccess() {
    this._tone(0, 523.25, 0.11, 0.2, 'triangle');
    this._tone(0.11, 659.25, 0.11, 0.22, 'triangle');
    this._tone(0.22, 783.99, 0.12, 0.34, 'triangle');
  }

  playError() {
    this._tone(0, 185, 0.13, 0.14, 'sine');
    this._tone(0.1, 148, 0.12, 0.18, 'sine');
  }

  playGameEnd(won) {
    if (won) {
      this.playSuccess();
    } else {
      this._tone(0, 392, 0.1, 0.22, 'triangle');
      this._tone(0.16, 329.63, 0.1, 0.3, 'triangle');
    }
  }

  playForChessMove(move, chessAfter) {
    if (!move) return;
    if (chessAfter && chessAfter.isCheck()) {
      this.playCheck();
    } else if (move.flags && (move.flags.includes('k') || move.flags.includes('q'))) {
      this.playCastle();
    } else if (move.captured) {
      this.playCapture();
    } else {
      this.playMove();
    }
  }
}

export const sound = new ChessSoundEngine();
