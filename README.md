# The Chess Study

An interactive 4-in-1 web platform to learn chess from absolute beginner fundamentals through tactics, openings, and endgames.

**Live App:** [https://uips10.github.io/the-chess-study/](https://uips10.github.io/the-chess-study/)

## Features

- **Guided Interactive Lessons**: 6 structured units (20 multi-step lessons) covering piece movement, special rules (`castling`, `en passant`, `promotion`), check & checkmate, tactical motifs, opening principles, and winning endgames.
- **Tactical Puzzles Trainer**: 28 curated puzzles across 7 themes with adaptive Elo puzzle rating, streak tracking, progressive hints, and solution playback.
- **Play vs AI Coach**: Spar against 4 calibrated bots (~400 to ~1600 ELO) with real-time move ratings, plain-English explanations, Blunder Shield takeback prompts, threat highlights, and post-game accuracy review.
- **Opening & Analysis Sandbox**: Live Opening Explorer (22 ECO lines), engine evaluation bar, best-move arrows, square-control heatmap, study presets, and FEN/PGN tools.
- **Local-First & Mobile Responsive**: Works seamlessly on desktop and phone browsers with zero sign-up (`localStorage` persistence + JSON export/import backup).

## Local Development

```bash
npm install
npm run dev      # Start local dev server
npm test         # Run 96 automated Vitest checks
npm run build    # Build single-file bundle to dist/index.html
```
