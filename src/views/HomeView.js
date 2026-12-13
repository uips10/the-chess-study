import { CURRICULUM_UNITS, getAllLessons, getNextRecommendedLesson } from '../data/curriculum.js';
import { PUZZLES } from '../data/puzzles.js';
import { getRankInfo } from '../state/store.js';

export function mountHomeView(container, { store, navigate }) {
  function render() {
    const state = store.getState();
    const allLessons = getAllLessons();
    const doneSet = new Set(state.completedLessons);
    const nextLesson = getNextRecommendedLesson(state.completedLessons);
    const lessonPct = Math.round((state.completedLessons.length / allLessons.length) * 100);
    const rank = getRankInfo(state.xp);

    container.innerHTML = `
      <div class="home-view">
        <section class="paper-card home-hero">
          <div>
            <div class="home-eyebrow">Your Guided Path</div>
            <h1>Learn chess with clarity, one principle at a time.</h1>
            <p class="home-lead">
              Start with how each piece moves, sharpen your tactical vision on curated puzzles,
              and practice full games alongside an explaining AI coach.
            </p>
            <div class="hero-actions">
              <button type="button" class="btn btn-primary" id="home-continue-btn">
                ${state.completedLessons.length === 0 ? 'Start Lesson 1' : 'Continue'}: ${nextLesson.title}
              </button>
              <button type="button" class="btn btn-secondary" id="home-play-coach-btn">
                Play vs AI Coach
              </button>
              <button type="button" class="btn btn-ghost" id="home-warmup-puzzle-btn">
                Daily Puzzle Warmup
              </button>
            </div>
          </div>

          <div class="hero-progress-box">
            <div class="rank-row">
              <div>
                <div class="unit-num">Club Standing</div>
                <div class="rank-title">${rank.current.name}</div>
              </div>
              <span class="xp-meta">${state.xp} XP${rank.next ? ` / ${rank.next.minXp}` : ''}</span>
            </div>
            <div class="progress-track" aria-label="Rank progress">
              <div class="progress-fill" style="width: ${rank.progressPct}%"></div>
            </div>
            <div class="stat-strip">
              <div class="stat-cell">
                <span class="stat-value">${state.completedLessons.length}/${allLessons.length}</span>
                <span class="stat-label">Lessons (${lessonPct}%)</span>
              </div>
              <div class="stat-cell">
                <span class="stat-value">${state.puzzleRating}</span>
                <span class="stat-label">Puzzle Rating</span>
              </div>
              <div class="stat-cell">
                <span class="stat-value">${state.gamesPlayed}</span>
                <span class="stat-label">Coach Games</span>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div class="home-section-head">
            <h2>Four Ways to Study</h2>
            <span class="xp-meta">Open access — follow the path or jump anywhere</span>
          </div>
          <div class="mode-grid">
            <button type="button" class="paper-card mode-card" id="mode-card-lessons">
              <div>
                <div class="mode-card-kicker">01 · Curriculum</div>
                <h3>Guided Lessons</h3>
                <p>Six progressive units from piece movement and special rules through tactics, openings, and endgames.</p>
              </div>
              <div class="mode-card-foot">
                <span>${state.completedLessons.length} of ${allLessons.length} completed</span>
                <span>Open →</span>
              </div>
            </button>

            <button type="button" class="paper-card mode-card" id="mode-card-puzzles">
              <div>
                <div class="mode-card-kicker">02 · Pattern Training</div>
                <h3>Tactical Puzzles</h3>
                <p>Practice checkmates, forks, pins, skewers, and pawn breakthroughs with progressive hints and Elo rating.</p>
              </div>
              <div class="mode-card-foot">
                <span>${state.solvedPuzzles.length} of ${PUZZLES.length} solved</span>
                <span>Train →</span>
              </div>
            </button>

            <button type="button" class="paper-card mode-card" id="mode-card-play">
              <div>
                <div class="mode-card-kicker">03 · Sparring</div>
                <h3>Play vs AI Coach</h3>
                <p>Face four tiered bots with real-time move feedback, plain-English coaching, Blunder Shield, and post-game review.</p>
              </div>
              <div class="mode-card-foot">
                <span>${state.gamesWon} wins · ${state.gamesPlayed} played</span>
                <span>Play →</span>
              </div>
            </button>

            <button type="button" class="paper-card mode-card" id="mode-card-sandbox">
              <div>
                <div class="mode-card-kicker">04 · Exploration</div>
                <h3>Opening & Analysis</h3>
                <p>Explore classic openings with ECO recognition, live evaluation bar, best-move hints, and square-control heatmap.</p>
              </div>
              <div class="mode-card-foot">
                <span>22 opening lines + heatmap</span>
                <span>Explore →</span>
              </div>
            </button>
          </div>
        </section>

        <section>
          <div class="home-section-head">
            <h2>Curriculum Roadmap</h2>
            <span class="xp-meta">6 Units · ${allLessons.length} Interactive Lessons</span>
          </div>
          <div class="units-preview-grid">
            ${CURRICULUM_UNITS.map((unit) => {
              const doneCount = unit.lessons.filter((l) => doneSet.has(l.id)).length;
              const pct = Math.round((doneCount / unit.lessons.length) * 100);
              const firstTarget = unit.lessons.find((l) => !doneSet.has(l.id)) || unit.lessons[0];
              return `
                <button type="button" class="paper-card unit-preview-card" data-jump-lesson="${firstTarget.id}">
                  <div class="unit-preview-top">
                    <span class="unit-num">UNIT ${unit.number}</span>
                    <span class="tag ${doneCount === unit.lessons.length ? 'tag-good' : 'tag-neutral'}">
                      ${doneCount}/${unit.lessons.length}
                    </span>
                  </div>
                  <h3>${unit.title}</h3>
                  <p class="bot-card-desc">${unit.subtitle}</p>
                  <div class="progress-track">
                    <div class="progress-fill" style="width: ${pct}%"></div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </section>
      </div>
    `;

    container.querySelector('#home-continue-btn').addEventListener('click', () => {
      navigate('lessons', { lessonId: nextLesson.id });
    });
    container.querySelector('#home-play-coach-btn').addEventListener('click', () => {
      navigate('play');
    });
    container.querySelector('#home-warmup-puzzle-btn').addEventListener('click', () => {
      navigate('puzzles');
    });
    container.querySelector('#mode-card-lessons').addEventListener('click', () => {
      navigate('lessons', { lessonId: nextLesson.id });
    });
    container.querySelector('#mode-card-puzzles').addEventListener('click', () => {
      navigate('puzzles');
    });
    container.querySelector('#mode-card-play').addEventListener('click', () => {
      navigate('play');
    });
    container.querySelector('#mode-card-sandbox').addEventListener('click', () => {
      navigate('sandbox');
    });

    container.querySelectorAll('[data-jump-lesson]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate('lessons', { lessonId: btn.dataset.jumpLesson });
      });
    });
  }

  const unsub = store.subscribe(render);
  render();

  return {
    destroy() {
      unsub();
    }
  };
}
