import { Chess } from 'chess.js';
import {
  CURRICULUM_UNITS,
  getAllLessons,
  getLessonById,
  getNextRecommendedLesson
} from '../data/curriculum.js';
import { ChessBoard } from '../components/ChessBoard.js';
import { sound } from '../utils/sound.js';

export function mountLessonsView(container, { store, params = {}, showToast }) {
  const allLessons = getAllLessons();
  const initialLesson = params.lessonId
    ? getLessonById(params.lessonId)
    : getNextRecommendedLesson(store.getState().completedLessons);

  let activeLessonId = initialLesson.id;
  let stepIndex = 0;
  let stepSolved = false;
  let showHint = false;
  let feedback = null; // { tone: 'good'|'warn'|'info', text: string }
  let currentFen = initialLesson.steps[0].fen;
  let lastMove = null;
  let board = null;

  function getActiveLesson() {
    return getLessonById(activeLessonId);
  }

  function getActiveStep() {
    const lesson = getActiveLesson();
    return lesson.steps[stepIndex] || lesson.steps[0];
  }

  function loadStep(lessonId, idx) {
    activeLessonId = lessonId;
    stepIndex = idx;
    stepSolved = false;
    showHint = false;
    feedback = null;
    const step = getActiveStep();
    currentFen = step.fen;
    lastMove = null;
    renderAll();
  }

  function handleBoardMove({ from, to, promotion }) {
    if (stepSolved) return;
    const step = getActiveStep();
    const chess = new Chess(currentFen);
    const move = chess.move({ from, to, promotion: promotion || undefined });
    if (!move) return;

    const uci = `${move.from}${move.to}${move.promotion || ''}`;
    const isExpected =
      step.expectedMoves.includes(uci) ||
      (step.acceptAnyCheckmate && chess.isCheckmate());

    if (isExpected) {
      currentFen = chess.fen();
      lastMove = { from: move.from, to: move.to };
      stepSolved = true;
      showHint = false;
      feedback = { tone: 'good', text: step.successText };

      const lesson = getActiveLesson();
      store.recordLessonStep(lesson.id, stepIndex + 1);

      if (stepIndex === lesson.steps.length - 1) {
        const res = store.completeLesson(lesson.id);
        sound.playSuccess();
        if (!res.alreadyDone && res.xpGain > 0 && showToast) {
          showToast(`Lesson complete! +${res.xpGain} XP`);
        }
      } else {
        sound.playForChessMove(move, chess);
        setTimeout(() => sound.playSuccess(), 120);
      }
      renderAll();
    } else {
      sound.playError();
      const stalemateNote = chess.isStalemate()
        ? ' Careful—that causes a Stalemate draw! '
        : ' ';
      feedback = {
        tone: 'warn',
        text: `Not quite (${move.san}).${stalemateNote}Try another move, or click Show Hint for a visual guide.`
      };
      // Reset back to step FEN after brief visual feedback so user can retry immediately
      currentFen = step.fen;
      lastMove = null;
      renderAll();
    }
  }

  function renderSidebar() {
    const sidebarEl = container.querySelector('#lessons-sidebar');
    if (!sidebarEl) return;
    const doneSet = new Set(store.getState().completedLessons);

    sidebarEl.innerHTML = CURRICULUM_UNITS.map(
      (unit) => `
      <div>
        <div class="unit-group-title">Unit ${unit.number} · ${unit.title}</div>
        <div class="lesson-nav-list">
          ${unit.lessons
            .map((l) => {
              const isDone = doneSet.has(l.id);
              const isActive = l.id === activeLessonId;
              return `
                <button
                  type="button"
                  class="lesson-nav-item ${isActive ? 'is-active' : ''}"
                  data-lesson-id="${l.id}"
                >
                  <span>${l.title}</span>
                  <span class="lesson-check ${isDone ? 'is-done' : ''}" aria-label="${
                    isDone ? 'Completed' : 'Not completed'
                  }">✓</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    `
    ).join('');

    sidebarEl.querySelectorAll('[data-lesson-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        loadStep(btn.dataset.lessonId, 0);
      });
    });
  }

  function renderStudyPanel() {
    const panelEl = container.querySelector('#lesson-study-panel');
    if (!panelEl) return;
    const lesson = getActiveLesson();
    const step = getActiveStep();
    const isLastStep = stepIndex === lesson.steps.length - 1;
    const currentIdx = allLessons.findIndex((l) => l.id === lesson.id);
    const nextLesson = allLessons[currentIdx + 1] || null;
    const isLessonDone = store.getState().completedLessons.includes(lesson.id);

    panelEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
        <span class="tag tag-brass">Unit ${lesson.unitNumber} · ${lesson.duration}</span>
        ${isLessonDone ? '<span class="tag tag-good">Completed</span>' : ''}
      </div>

      <div>
        <h1 style="font-size:1.55rem;margin-bottom:0.35rem;">${lesson.title}</h1>
        <p style="font-size:0.86rem;color:var(--ink-muted);">${lesson.summary}</p>
      </div>

      <div>
        <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--ink-muted);margin-bottom:0.35rem;">
          <span>Drill ${stepIndex + 1} of ${lesson.steps.length}: <strong style="color:var(--ink-primary);">${step.title}</strong></span>
          <span>${step.orientation === 'w' ? 'White to play' : 'Black to play'}</span>
        </div>
        <div class="step-pips">
          ${lesson.steps
            .map((_, i) => {
              const cls =
                i < stepIndex || (i === stepIndex && stepSolved)
                  ? 'is-done'
                  : i === stepIndex
                  ? 'is-current'
                  : '';
              return `<div class="step-pip ${cls}"></div>`;
            })
            .join('')}
        </div>
      </div>

      <p class="lesson-instruction">${step.instruction}</p>

      ${
        showHint && !stepSolved
          ? `<div class="feedback-banner is-info"><strong>Coach Hint:</strong> ${step.hint}</div>`
          : ''
      }

      ${
        feedback
          ? `<div class="feedback-banner is-${feedback.tone}" id="lesson-feedback">${feedback.text}</div>`
          : ''
      }

      <div class="panel-actions" style="margin-top:0.25rem;">
        ${
          stepSolved
            ? !isLastStep
              ? `<button type="button" class="btn btn-good" id="lesson-next-step-btn">Next Drill →</button>`
              : nextLesson
              ? `<button type="button" class="btn btn-good" id="lesson-next-lesson-btn">Next Lesson: ${nextLesson.title} →</button>`
              : `<button type="button" class="btn btn-good" id="lesson-restart-btn">Curriculum Mastered! Replay</button>`
            : `<button type="button" class="btn btn-secondary btn-sm" id="lesson-hint-btn">Show Hint</button>`
        }
        <button type="button" class="btn btn-ghost btn-sm" id="lesson-reset-step-btn">Reset Board</button>
        ${
          stepIndex > 0
            ? `<button type="button" class="btn btn-ghost btn-sm" id="lesson-prev-step-btn">← Prev Drill</button>`
            : ''
        }
      </div>
    `;

    const hintBtn = panelEl.querySelector('#lesson-hint-btn');
    if (hintBtn) {
      hintBtn.addEventListener('click', () => {
        showHint = true;
        renderAll();
      });
    }

    const resetBtn = panelEl.querySelector('#lesson-reset-step-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        loadStep(activeLessonId, stepIndex);
      });
    }

    const prevBtn = panelEl.querySelector('#lesson-prev-step-btn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        loadStep(activeLessonId, Math.max(0, stepIndex - 1));
      });
    }

    const nextStepBtn = panelEl.querySelector('#lesson-next-step-btn');
    if (nextStepBtn) {
      nextStepBtn.addEventListener('click', () => {
        loadStep(activeLessonId, stepIndex + 1);
      });
    }

    const nextLessonBtn = panelEl.querySelector('#lesson-next-lesson-btn');
    if (nextLessonBtn && nextLesson) {
      nextLessonBtn.addEventListener('click', () => {
        loadStep(nextLesson.id, 0);
      });
    }

    const restartBtn = panelEl.querySelector('#lesson-restart-btn');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        loadStep(allLessons[0].id, 0);
      });
    }
  }

  function renderBoard() {
    if (!board) return;
    const step = getActiveStep();
    const prefs = store.getState().preferences;
    const arrows = showHint && !stepSolved && step.hintArrow ? [step.hintArrow] : [];
    const highlights = stepSolved ? {} : step.highlights || {};

    board.setState({
      fen: currentFen,
      orientation: step.orientation || 'w',
      interactive: !stepSolved,
      playerColor: step.orientation || 'w',
      lastMove,
      arrows,
      highlights,
      showCoordinates: prefs.showCoordinates
    });
  }

  function renderAll() {
    renderSidebar();
    renderStudyPanel();
    renderBoard();
  }

  container.innerHTML = `
    <div class="workspace-layout with-sidebar">
      <aside class="paper-card curriculum-sidebar" id="lessons-sidebar" aria-label="Curriculum lessons"></aside>
      <div class="board-column">
        <div id="lesson-board-mount" style="width:100%;display:flex;justify-content:center;"></div>
      </div>
      <section class="paper-card study-panel" id="lesson-study-panel"></section>
    </div>
  `;

  board = new ChessBoard(container.querySelector('#lesson-board-mount'), {
    fen: currentFen,
    orientation: getActiveStep().orientation || 'w',
    onMove: handleBoardMove
  });

  const unsub = store.subscribe(() => {
    renderSidebar();
    renderBoard();
  });

  renderAll();

  return {
    destroy() {
      unsub();
      if (board) board.destroy();
    }
  };
}
