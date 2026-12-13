/**
 * Structured 6-unit chess curriculum (20 interactive multi-step lessons).
 * Every FEN and UCI move sequence is programmatically verified in tests/curriculum.test.js.
 */

export const CURRICULUM_UNITS = [
  {
    id: 'unit-1',
    number: 1,
    title: 'The Board & How Pieces Move',
    subtitle: 'Master how every piece travels, captures, and controls space.',
    lessons: [
      {
        id: 'u1-rook',
        title: 'The Rook',
        duration: '3 min',
        summary: 'Moves any number of squares horizontally along ranks or vertically along files.',
        steps: [
          {
            title: 'Straight-Line Power',
            instruction:
              'The Rook glides straight up, down, left, or right as far as the path is clear. Move your Rook on a1 all the way up to capture the undefended black pawn on a7.',
            fen: '6k1/p7/8/8/8/8/8/R5K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['a1a7'],
            hint: 'Click or drag the Rook on a1 straight up the a-file to a7.',
            hintArrow: { from: 'a1', to: 'a7', color: 'green' },
            highlights: { a7: 'target' },
            successText: 'Clean capture! Rooks love open files where no pawns block their vertical highway.'
          },
          {
            title: 'Switching Files',
            instruction:
              'Rooks cannot jump over pieces, so sometimes you must slide horizontally across a rank. Capture the black Knight on g4 with your Rook on b4.',
            fen: '6k1/8/8/8/1R4n1/8/8/6K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['b4g4'],
            hint: 'Slide your Rook from b4 straight across the 4th rank to g4.',
            hintArrow: { from: 'b4', to: 'g4', color: 'green' },
            highlights: { g4: 'target' },
            successText: 'Well done! Moving across a rank lets a Rook swing swiftly from one wing to the other.'
          },
          {
            title: 'Seizing the 7th Rank',
            instruction:
              'The black Bishop on h7 is undefended, but your Rook on d2 is not lined up with it yet. Move your Rook up to d7 to seize the 7th rank and line up directly against the Bishop.',
            fen: '6k1/7b/8/8/8/8/3R4/6K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['d2d7'],
            hint: 'Place your Rook on d7 so it aims straight across the 7th rank at h7.',
            hintArrow: { from: 'd2', to: 'd7', color: 'green' },
            highlights: { d7: 'target', h7: 'warn' },
            successText: 'Great instinct! Placing a Rook on the 7th rank is a classic master technique because it attacks targets along the enemy base.'
          }
        ]
      },
      {
        id: 'u1-bishop',
        title: 'The Bishop',
        duration: '3 min',
        summary: 'Glides diagonally across the board and stays on its starting square color forever.',
        steps: [
          {
            title: 'Long-Range Diagonal',
            instruction:
              'Each Bishop stays exclusively on light or dark squares for the entire game. Swoop your dark-squared Bishop from b2 across the long diagonal to capture the Rook on g7.',
            fen: '4k3/6r1/8/8/8/8/1B6/4K3 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['b2g7'],
            hint: 'Follow the dark diagonal from b2 straight up to g7.',
            hintArrow: { from: 'b2', to: 'g7', color: 'green' },
            highlights: { g7: 'target' },
            successText: 'Bullseye! Bishops thrive on open diagonals, slicing cleanly across the entire board.'
          },
          {
            title: 'Picking the Right Diagonal',
            instruction:
              'Capture the undefended Knight on a6 using your light-squared Bishop on e2.',
            fen: '6k1/8/n7/8/8/8/4B3/6K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['e2a6'],
            hint: 'Move your Bishop diagonally up-left from e2 to a6.',
            hintArrow: { from: 'e2', to: 'a6', color: 'green' },
            highlights: { a6: 'target' },
            successText: 'Exact! Notice how your Bishop never leaves light squares—every square from e2 to a6 is light.'
          },
          {
            title: 'Aiming at the Weakest Square',
            instruction:
              'In the opening, f7 is often Black’s most vulnerable pawn because only the King guards it. Develop your Bishop from f1 to c4 so it points straight at f7.',
            fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
            orientation: 'w',
            expectedMoves: ['f1c4'],
            hint: 'Bring the Bishop on f1 out to c4.',
            hintArrow: { from: 'f1', to: 'c4', color: 'green' },
            highlights: { c4: 'target', f7: 'warn' },
            successText: 'Classic placement! From c4, the Bishop controls the center and eyes Black’s f7 square.'
          }
        ]
      },
      {
        id: 'u1-queen',
        title: 'The Queen',
        duration: '3 min',
        summary: 'Combines the movement of a Rook and a Bishop—your most powerful attacking piece.',
        steps: [
          {
            title: 'Rook + Bishop Combined',
            instruction:
              'The Queen moves any number of clear squares horizontally, vertically, or diagonally. Capture the black Rook on h6 diagonally from d2.',
            fen: '6k1/8/7r/8/8/8/3Q4/6K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['d2h6'],
            hint: 'Slide the Queen diagonally from d2 up to h6.',
            hintArrow: { from: 'd2', to: 'h6', color: 'green' },
            highlights: { h6: 'target' },
            successText: 'Effortless! The Queen’s versatility lets her threaten targets on files, ranks, and diagonals at once.'
          },
          {
            title: 'Capture Safely',
            instruction:
              'Black has a pawn on d6 (defended by the Rook on d8) and an undefended Bishop on g5. Because your Queen is worth 9 points, never trade her for a pawn! Capture the free Bishop on g5.',
            fen: '3r2k1/8/3p4/6b1/8/8/3Q4/6K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['d2g5'],
            hint: 'Avoid d6 (guarded by the d8 Rook). Capture the free Bishop on g5 instead.',
            hintArrow: { from: 'd2', to: 'g5', color: 'green' },
            highlights: { g5: 'target', d6: 'threat' },
            successText: 'Smart judgment! Protecting your Queen while picking off undefended pieces wins games.'
          },
          {
            title: 'Double Threat',
            instruction:
              'Move your Queen from d1 to d5 to give check to the black King on g8 along the diagonal AND attack the undefended Rook on a8 at the exact same time.',
            fen: 'r5k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['d1d5'],
            hint: 'Slide your Queen straight up to d5—from there she checks g8 diagonally and aims straight at a8!',
            hintArrow: { from: 'd1', to: 'd5', color: 'green' },
            highlights: { d5: 'target', a8: 'warn', g8: 'warn' },
            successText: 'Brilliant! Because Black must answer the check, you win the Rook on a8 on the very next turn.'
          }
        ]
      },
      {
        id: 'u1-king',
        title: 'The King',
        duration: '3 min',
        summary: 'Steps one square in any direction, can never step into check, and becomes a fighter in the endgame.',
        steps: [
          {
            title: 'One Square at a Time',
            instruction:
              'The King moves one square in any direction—horizontally, vertically, or diagonally. Step diagonally to capture the undefended black pawn on e5.',
            fen: '7k/8/8/4p3/3K4/8/8/8 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['d4e5'],
            hint: 'Move your King one square diagonally from d4 to e5.',
            hintArrow: { from: 'd4', to: 'e5', color: 'green' },
            highlights: { e5: 'target' },
            successText: 'Nicely done! In the endgame, an active King gobbling up pawns is a decisive weapon.'
          },
          {
            title: 'Respecting Attacked Squares',
            instruction:
              'A King may NEVER move onto a square controlled by an enemy piece. Black’s Rook on g2 cuts off the entire 2nd rank. Step your King safely along the 1st rank to d1 or f1.',
            fen: '7k/8/8/8/8/8/6r1/4K3 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['e1d1', 'e1f1'],
            hint: 'The entire 2nd rank (d2, e2, f2) is controlled by Black’s Rook. Step sideways on the 1st rank to d1 or f1.',
            hintArrow: { from: 'e1', to: 'f1', color: 'green' },
            highlights: { d2: 'threat', e2: 'threat', f2: 'threat', f1: 'target' },
            successText: 'Correct! Notice how the legal move dots automatically prevented you from stepping onto the guarded 2nd rank.'
          },
          {
            title: 'Stopping a Passed Pawn',
            instruction:
              'Black’s pawn on c3 is racing to promote, and it is undefended. Capture it with your King on d2!',
            fen: '7k/8/8/8/8/2p5/3K4/8 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['d2c3'],
            hint: 'Step your King diagonally up-left from d2 to capture on c3.',
            hintArrow: { from: 'd2', to: 'c3', color: 'green' },
            highlights: { c3: 'target' },
            successText: 'Danger neutralized! Always remember your King can capture enemy pieces as long as they aren’t protected.'
          }
        ]
      },
      {
        id: 'u1-knight',
        title: 'The Knight',
        duration: '4 min',
        summary: 'Moves in an L-shape (2 squares + 1 sideways) and is the ONLY piece that can jump over others.',
        steps: [
          {
            title: 'The L-Shaped Leap',
            instruction:
              'The Knight hops two squares in one direction and one square to the side—and always lands on the opposite square color from where it started. Leap from d4 to capture the Bishop on f5.',
            fen: '6k1/8/8/5b2/3N4/8/8/6K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['d4f5'],
            hint: 'Two squares right to f4, then one square up to f5.',
            hintArrow: { from: 'd4', to: 'f5', color: 'green' },
            highlights: { f5: 'target' },
            successText: 'Spot on! Notice d4 is a light square and f5 is a dark square—Knights flip color on every single move.'
          },
          {
            title: 'Jumping Over Traffic',
            instruction:
              'Even from the starting position when pawns block every other piece, the Knight can leap straight over them! Develop your kingside Knight from g1 to f3.',
            fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
            orientation: 'w',
            expectedMoves: ['g1f3'],
            hint: 'Jump your Knight from g1 over the pawns to f3.',
            hintArrow: { from: 'g1', to: 'f3', color: 'green' },
            highlights: { f3: 'target' },
            successText: 'Great move! Nf3 is one of the strongest opening moves in chess—it controls d4 and e5 right away.'
          },
          {
            title: 'Attacking Two Pieces at Once',
            instruction:
              'Knights excel at sneaking into enemy territory to attack two valuable pieces at once. Jump your Knight from e5 to f7 to simultaneously target Black’s Queen on d8 and Rook on h8!',
            fen: '3q1k1r/ppp2ppp/8/4N3/8/8/PPP2PPP/6K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['e5f7'],
            hint: 'Hop from e5 to f7—an L-shape that hits both the Queen on d8 and the Rook on h8!',
            hintArrow: { from: 'e5', to: 'f7', color: 'green' },
            highlights: { f7: 'target', d8: 'warn', h8: 'warn' },
            successText: 'Masterful Knight fork! Because Black cannot save both the Queen and the Rook, you win major material.'
          }
        ]
      },
      {
        id: 'u1-pawn',
        title: 'The Pawn',
        duration: '4 min',
        summary: 'Advances straight forward, captures diagonally, can step two squares on its first move, and promotes on the far rank.',
        steps: [
          {
            title: 'The Two-Square Opening Stride',
            instruction:
              'On its very first move from the 2nd rank (7th for Black), a pawn may advance either one or two squares. Push your king’s pawn two squares forward from e2 to e4 to claim the center.',
            fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
            orientation: 'w',
            expectedMoves: ['e2e4'],
            hint: 'Drag or click the pawn on e2 and move it to e4.',
            hintArrow: { from: 'e2', to: 'e4', color: 'green' },
            highlights: { e4: 'target' },
            successText: 'The most popular first move in chess history! 1.e4 stakes a claim in the center and opens lines for both your Queen and light-squared Bishop.'
          },
          {
            title: 'Diagonal Capture',
            instruction:
              'Pawns walk straight forward, but they capture ONE square diagonally forward. Capture Black’s pawn on d5 with your pawn on e4.',
            fen: '6k1/ppp2ppp/8/3p4/4P3/8/PPP2PPP/6K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['e4d5'],
            hint: 'Capture diagonally from e4 onto d5.',
            hintArrow: { from: 'e4', to: 'd5', color: 'green' },
            highlights: { d5: 'target' },
            successText: 'Exactly right! Remember: if an enemy piece sits directly in front of your pawn, your pawn is blocked and cannot capture straight ahead.'
          },
          {
            title: 'Pawn Chains & Defense',
            instruction:
              'Pawns are strongest when they protect each other diagonally. Your e4 pawn is attacked by Black’s Knight on f6—push your d2 pawn one square to d3 to defend e4!',
            fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 3',
            orientation: 'w',
            expectedMoves: ['d2d3'],
            hint: 'Push d2 to d3 so it diagonally guards your e4 pawn.',
            hintArrow: { from: 'd2', to: 'd3', color: 'green' },
            highlights: { d3: 'target', e4: 'good' },
            successText: 'Solid structure! The d3 pawn now guards e4 while keeping your center intact.'
          }
        ]
      }
    ]
  },
  {
    id: 'unit-2',
    number: 2,
    title: 'Special Rules',
    subtitle: 'Learn the three special moves that surprise beginners and define real chess.',
    lessons: [
      {
        id: 'u2-castling',
        title: 'Castling',
        duration: '3 min',
        summary: 'Move your King two squares toward a Rook and swing the Rook over to protect the King.',
        steps: [
          {
            title: 'Kingside Castling (O-O)',
            instruction:
              'Castling is the ONLY move where two pieces move at once! Move your King two squares right from e1 to g1—the h1 Rook automatically hops over to f1.',
            fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
            orientation: 'w',
            expectedMoves: ['e1g1'],
            hint: 'Move the King on e1 two squares right to g1.',
            hintArrow: { from: 'e1', to: 'g1', color: 'green' },
            highlights: { g1: 'target' },
            successText: 'Beautiful! Your King is now tucked behind three pawns and your Rook is ready for central action.'
          },
          {
            title: 'Queenside Castling (O-O-O)',
            instruction:
              'You can also castle toward the Queenside when the b1, c1, and d1 squares are empty. Move your King two squares left from e1 to c1.',
            fen: 'r3k2r/pppq1ppp/2np1n2/4p3/4P3/2NP1N2/PPPQ1PPP/R3K2R w KQkq - 2 7',
            orientation: 'w',
            expectedMoves: ['e1c1'],
            hint: 'Move your King two squares left from e1 to c1.',
            hintArrow: { from: 'e1', to: 'c1', color: 'green' },
            highlights: { c1: 'target' },
            successText: 'Great! Queenside castling immediately puts your Rook on the central d1 file.'
          },
          {
            title: 'Clearing the Path',
            instruction:
              'You cannot castle if pieces stand between your King and Rook, if either piece has already moved, or if your King is in check or passes through check. Develop your g1 Knight to f3 first to clear the way!',
            fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3',
            orientation: 'w',
            expectedMoves: ['g1f3'],
            hint: 'Develop the g1 Knight to f3 so the path between e1 and h1 is completely clear.',
            hintArrow: { from: 'g1', to: 'f3', color: 'green' },
            highlights: { f3: 'target' },
            successText: 'Now the path is open, and on your very next turn you’ll be ready to castle!'
          }
        ]
      },
      {
        id: 'u2-en-passant',
        title: 'En Passant',
        duration: '3 min',
        summary: 'Capture an enemy pawn “in passing” right after it sprints two squares past yours.',
        steps: [
          {
            title: 'Capturing in Passing',
            instruction:
              'Black just pushed their d-pawn two squares from d7 to d5, landing directly beside your e5 pawn. On this turn ONLY, you can capture it diagonally on d6 as if it had only moved one square! Play exd6.',
            fen: '6k1/ppp1pppp/8/3pP3/8/8/PPPP1PPP/6K1 w - d6 0 1',
            orientation: 'w',
            expectedMoves: ['e5d6'],
            hint: 'Move your e5 pawn diagonally to the empty d6 square—Black’s d5 pawn disappears!',
            hintArrow: { from: 'e5', to: 'd6', color: 'green' },
            highlights: { d6: 'target', d5: 'warn' },
            successText: 'You just executed En Passant! Remember: you must use this right immediately on the next move or the chance expires.'
          },
          {
            title: 'En Passant from the Other Side',
            instruction:
              'Black just pushed f7 to f5 right next to your e5 pawn. Capture it in passing by moving e5 to f6!',
            fen: '6k1/pppp2pp/8/4Pp2/8/8/PPPP1PPP/6K1 w - f6 0 1',
            orientation: 'w',
            expectedMoves: ['e5f6'],
            hint: 'Move your e5 pawn diagonally up-right to f6.',
            hintArrow: { from: 'e5', to: 'f6', color: 'green' },
            highlights: { f6: 'target', f5: 'warn' },
            successText: 'Spot on! En Passant prevents pawns from sneaking past enemy pawns unchallenged using their two-square opening jump.'
          }
        ]
      },
      {
        id: 'u2-promotion',
        title: 'Pawn Promotion',
        duration: '3 min',
        summary: 'When a pawn reaches the far side of the board, it transforms into a Queen, Rook, Bishop, or Knight.',
        steps: [
          {
            title: 'Crowning a New Queen',
            instruction:
              'Advance your pawn on e7 to the 8th rank (e8) and choose the Queen to promote—delivering immediate check!',
            fen: '7k/4P3/8/8/8/8/8/6K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['e7e8q'],
            hint: 'Move the e7 pawn to e8 and select Queen in the promotion popup.',
            hintArrow: { from: 'e7', to: 'e8', color: 'green' },
            highlights: { e8: 'target' },
            successText: 'A humble pawn just became a mighty Queen! You can even have two or more Queens on the board at the same time.'
          },
          {
            title: 'Clever Underpromotion',
            instruction:
              'Usually you promote to a Queen—but not always! Here promoting to a Queen allows Black to capture it with Qxf8. Instead, promote your f7 pawn to a KNIGHT on f8 to fork the King on h7 and the Queen on e6!',
            fen: '8/5P1k/4q3/8/8/8/8/6K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['f7f8n'],
            hint: 'Push f7 to f8 and choose KNIGHT to fork the King on h7 and the Queen on e6!',
            hintArrow: { from: 'f7', to: 'f8', color: 'green' },
            highlights: { f8: 'target', h7: 'warn', e6: 'warn' },
            successText: 'Spectacular underpromotion! Promoting to a Knight delivers a royal fork and wins Black’s Queen next turn.'
          }
        ]
      }
    ]
  },
  {
    id: 'unit-3',
    number: 3,
    title: 'Check, Checkmate & Draws',
    subtitle: 'Understand the goal of chess: defending your King and trapping the opponent’s King.',
    lessons: [
      {
        id: 'u3-escape-check',
        title: 'Escaping Check (CPR)',
        duration: '4 min',
        summary: 'When your King is attacked, you have exactly three legal ways out: Capture, Protect (block), or Run.',
        steps: [
          {
            title: 'C — Capture the Attacker',
            instruction:
              'Black’s Queen on e2 is checking your King on e1—and she is undefended! The strongest escape is to capture the attacker with your Rook on a2.',
            fen: '6k1/8/8/8/8/8/R3qPPP/4K3 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['a2e2'],
            hint: 'Capture the checking Queen on e2 with your Rook on a2.',
            hintArrow: { from: 'a2', to: 'e2', color: 'green' },
            highlights: { e2: 'target' },
            successText: 'Always look for Capture first! Eliminating the attacker solves the check and wins material.'
          },
          {
            title: 'P — Protect by Blocking',
            instruction:
              'Black’s Rook on e8 checks your King on e1, and you cannot capture it. Interpose your Bishop on c4 by stepping to e2 to shield your King safely!',
            fen: '4r1k1/5ppp/8/8/2B5/8/5PPP/4K3 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['c4e2'],
            hint: 'Slide your Bishop from c4 to e2 right between the Rook and your King.',
            hintArrow: { from: 'c4', to: 'e2', color: 'green' },
            highlights: { e2: 'target' },
            successText: 'Well blocked! Note that you can block sliding pieces (Queen, Rook, Bishop), but you can never block a Knight check.'
          },
          {
            title: 'R — Run to Safety',
            instruction:
              'A Knight check on f3 cannot be blocked, and no piece can capture it. Step your King from g1 to a safe square (h1 or f1).',
            fen: '6k1/5ppp/8/8/8/5n2/5PPP/6K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['g1h1', 'g1f1'],
            hint: 'Move your King on g1 to h1 or f1 to step out of the Knight’s attack.',
            hintArrow: { from: 'g1', to: 'h1', color: 'green' },
            highlights: { h1: 'target', f1: 'target' },
            successText: 'Safe! Whenever you are in check, mentally scan C-P-R: Capture, Protect, Run.'
          }
        ]
      },
      {
        id: 'u3-checkmate',
        title: 'Delivering Checkmate',
        duration: '4 min',
        summary: 'Checkmate occurs when the enemy King is in check and has no Capture, Protect, or Run escape.',
        steps: [
          {
            title: 'The Kiss of Death',
            instruction:
              'A Queen backed up by your own King right in front of the enemy King leaves zero escape squares. Move your Queen from d4 to g7 for checkmate!',
            fen: '6k1/8/6K1/8/3Q4/8/8/8 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['d4g7'],
            acceptAnyCheckmate: true,
            hint: 'Slide your Queen diagonally from d4 to g7 right next to Black’s King—your King on g6 protects her!',
            hintArrow: { from: 'd4', to: 'g7', color: 'green' },
            highlights: { g7: 'target' },
            successText: 'Checkmate! The Black King cannot capture on g7 because your King defends the Queen, and every adjacent square is covered.'
          },
          {
            title: 'The Two-Rook Ladder Mate',
            instruction:
              'Your Rook on b7 traps the Black King on the 8th rank. Swing your other Rook from a1 up to a8 to deliver a classic Ladder Checkmate!',
            fen: '4k3/1R6/8/8/8/8/8/R5K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['a1a8'],
            acceptAnyCheckmate: true,
            hint: 'Bring the a1 Rook straight up to a8.',
            hintArrow: { from: 'a1', to: 'a8', color: 'green' },
            highlights: { a8: 'target' },
            successText: 'Textbook Ladder Mate! One Rook cuts off the escape rank while the second delivers the knockout check.'
          },
          {
            title: 'Queen + Bishop Battery',
            instruction:
              'Your Bishop on c4 already aims straight at f7. Bring your Queen from h5 onto f7 to deliver checkmate!',
            fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
            orientation: 'w',
            expectedMoves: ['h5f7'],
            acceptAnyCheckmate: true,
            hint: 'Capture on f7 with your Queen (Qxf7#)—the c4 Bishop protects her.',
            hintArrow: { from: 'h5', to: 'f7', color: 'green' },
            highlights: { f7: 'target' },
            successText: 'Scholar’s Mate! Seeing how a Queen and Bishop coordinate on f7 also helps you defend against it in Unit 5.'
          }
        ]
      },
      {
        id: 'u3-stalemate',
        title: 'Avoiding Stalemate',
        duration: '3 min',
        summary: 'If your opponent has NO legal moves and is NOT in check, the game ends in a draw—stalemate!',
        steps: [
          {
            title: 'Spot the Stalemate Trap',
            instruction:
              'Careful! If you play Qf7 or Qg6 here, Black’s King on h8 is NOT in check yet has zero legal moves—throwing away a win as a Stalemate draw! Instead, deliver immediate checkmate with Qg7#.',
            fen: '7k/3Q4/5K2/8/8/8/8/8 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['d7g7', 'd7h7', 'd7e8', 'd7d8'],
            acceptAnyCheckmate: true,
            hint: 'Avoid Qf7 and Qg6 (both cause stalemate!). Give checkmate on g7 instead.',
            hintArrow: { from: 'd7', to: 'g7', color: 'green' },
            highlights: { g7: 'target', f7: 'threat' },
            successText: 'Crisis averted! When you are far ahead in material, make sure every move either gives check or leaves the enemy King at least one legal square.'
          },
          {
            title: 'Give Breathing Room or Finish Cleanly',
            instruction:
              'Here Black’s King is boxed on a8. Playing Qc7 would stalemate immediately! Instead, finish with checkmate on a6 (or step your King to b6 while keeping b8 open).',
            fen: 'k7/8/2Q5/1K6/8/8/8/8 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['b5b6', 'c6c8', 'c6a6'],
            acceptAnyCheckmate: true,
            hint: 'Slide your Queen to a6 for checkmate (or step your King to b6). Just avoid Qc7 stalemate!',
            hintArrow: { from: 'c6', to: 'a6', color: 'green' },
            highlights: { a6: 'target', c7: 'threat' },
            successText: 'Sharp eye! Always double-check for stalemate whenever the opponent only has a lone King left.'
          }
        ]
      }
    ]
  },
  {
    id: 'unit-4',
    number: 4,
    title: 'Essential Tactics',
    subtitle: 'Master the tactical patterns that decide 90% of amateur and club games.',
    lessons: [
      {
        id: 'u4-forks',
        title: 'Forks (Double Attacks)',
        duration: '4 min',
        summary: 'Attack two enemy targets at once so your opponent can only rescue one.',
        steps: [
          {
            title: 'The Royal Knight Fork',
            instruction:
              'Jump your Knight from d5 to c7 to attack Black’s King on e8 and Rook on a8 at the exact same time.',
            fen: 'r3k3/ppp2ppp/8/3N4/8/8/PPP2PPP/6K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['d5c7'],
            hint: 'Hop from d5 to c7 to check the King and hit the a8 Rook.',
            hintArrow: { from: 'd5', to: 'c7', color: 'green' },
            highlights: { c7: 'target', e8: 'warn', a8: 'warn' },
            successText: 'Classic Royal Fork! Because the King must move out of check, the Rook on a8 falls next turn.'
          },
          {
            title: 'The Humble Pawn Fork',
            instruction:
              'Even a single pawn can win a full piece with a fork! Push your d-pawn forward to d5 to attack BOTH the Knight on c6 and the Bishop on e6.',
            fen: '6k1/ppp2ppp/2n1b3/8/3P4/8/PPP2PPP/6K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['d4d5'],
            hint: 'Advance your pawn from d4 to d5.',
            hintArrow: { from: 'd4', to: 'd5', color: 'green' },
            highlights: { d5: 'target', c6: 'warn', e6: 'warn' },
            successText: 'Pawn forks are devastatingly effective—one 1-point pawn guarantees winning a 3-point minor piece!'
          },
          {
            title: 'Queen Fork with Check',
            instruction:
              'Black’s Rook on a5 is undefended. Swing your Queen from d1 to a4 to give check along the diagonal while attacking the Rook on a5 simultaneously!',
            fen: '4k3/ppp2ppp/8/r7/8/8/PP3PPP/3Q2K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['d1a4'],
            hint: 'Slide your Queen to a4: it checks the King on e8 along a4–e8 while attacking the Rook on a5!',
            hintArrow: { from: 'd1', to: 'a4', color: 'green' },
            highlights: { a4: 'target', e8: 'warn', a5: 'warn' },
            successText: 'Clinical Queen fork! Always scan for checks that simultaneously aim at loose enemy pieces.'
          }
        ]
      },
      {
        id: 'u4-pins-skewers',
        title: 'Pins & Skewers',
        duration: '4 min',
        summary: 'Freeze pieces in place with pins, or pierce through high-value pieces with skewers.',
        steps: [
          {
            title: 'The Absolute Pin',
            instruction:
              'Black’s Queen on e7 sits directly in front of the Black King on e8. Slide your Rook from a1 to e1 to pin the Queen to the King—Black cannot legally move the Queen off the e-file!',
            fen: '4k3/4qppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['a1e1'],
            hint: 'Bring your Rook to e1, lining up with both the Queen (e7) and King (e8).',
            hintArrow: { from: 'a1', to: 'e1', color: 'green' },
            highlights: { e1: 'target', e7: 'warn', e8: 'warn' },
            successText: 'Absolute pin! Because moving the Queen would expose the King to check, the Queen is completely frozen and lost.'
          },
          {
            title: 'The Skewer (Reverse Pin)',
            instruction:
              'In a skewer, the MORE valuable piece is in front and forced to step aside, exposing the piece behind it. Swing your Rook from b1 to b8 to check the King on e8 and skewer the Queen behind it on h8!',
            fen: '4k2q/5ppp/8/8/8/8/5PPP/1R4K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['b1b8'],
            hint: 'Slide your Rook up to b8 to check along the 8th rank, piercing right through the King to the Queen on h8!',
            hintArrow: { from: 'b1', to: 'b8', color: 'green' },
            highlights: { b8: 'target', e8: 'warn', h8: 'warn' },
            successText: 'Deadly skewer! The King must step off the 8th rank, leaving the Queen on h8 helpless.'
          },
          {
            title: 'Pile On a Pinned Piece',
            instruction:
              'Remember the golden rule: put pressure on a pinned piece! Black’s Knight on f6 is pinned to the Queen on d8 by your Bishop on g5. Add a second attacker with your Knight from c3 to d5!',
            fen: 'r2qkb1r/ppp2ppp/2np1n2/4p1B1/2B1P3/2N5/PPP2PPP/R2QK2R w KQkq - 2 6',
            orientation: 'w',
            expectedMoves: ['c3d5'],
            hint: 'Jump your Knight from c3 to d5 to pile pressure onto the pinned f6 Knight.',
            hintArrow: { from: 'c3', to: 'd5', color: 'green' },
            highlights: { d5: 'target', f6: 'warn' },
            successText: 'Textbook pressure! A pinned piece cannot flee, so piling on attackers often wins it outright.'
          }
        ]
      },
      {
        id: 'u4-discovered',
        title: 'Discovered Attacks',
        duration: '4 min',
        summary: 'Move one piece out of the way to unleash a devastating hidden attack from the piece behind it.',
        steps: [
          {
            title: 'Unmasking the Hidden Rook',
            instruction:
              'Your Rook on e1 lines up with Black’s King on e8, blocked only by your own Knight on e5! Leap your Knight to c6 to attack Black’s Queen on d8 while uncovering check from the e1 Rook.',
            fen: '3qk3/5ppp/8/4N3/8/8/5PPP/4R1K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['e5c6'],
            hint: 'Jump your Knight from e5 to c6! It attacks Black’s Queen on d8 while unmasking check from your e1 Rook.',
            hintArrow: { from: 'e5', to: 'c6', color: 'green' },
            highlights: { c6: 'target', d8: 'warn', e8: 'warn' },
            successText: 'Boom! Because Black is in check from your e1 Rook, they have no time to rescue the Queen on d8!'
          },
          {
            title: 'Deadly Double Check',
            instruction:
              'The strongest discovered attack is a Double Check—both the moving piece AND the hidden piece give check at once! Leap your Knight from e4 to f6 (or d6) for a double-check checkmate.',
            fen: '3qkb1r/3p1ppp/8/8/4N3/8/5PPP/4R1K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['e4f6', 'e4d6'],
            acceptAnyCheckmate: true,
            hint: 'Leap your Knight from e4 to f6—both the Knight AND the e1 Rook checkmate the trapped King!',
            hintArrow: { from: 'e4', to: 'f6', color: 'green' },
            highlights: { f6: 'target', e8: 'warn' },
            successText: 'Double check and checkmate! Against a double check, you can never capture both attackers or block both lines—only a King move can save you, and here there is none!'
          }
        ]
      },
      {
        id: 'u4-back-rank',
        title: 'Back-Rank Checkmate',
        duration: '3 min',
        summary: 'Punish a King trapped behind its own castled pawn wall—and learn to prevent it yourself.',
        steps: [
          {
            title: 'Delivering the Back-Rank Mate',
            instruction:
              'Black’s own pawns on f7, g7, and h7 act like prison bars around their King on g8. Swing your Rook from d1 all the way up to d8 for an instant back-rank checkmate!',
            fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['d1d8'],
            acceptAnyCheckmate: true,
            hint: 'Slide your Rook straight up the open d-file to d8.',
            hintArrow: { from: 'd1', to: 'd8', color: 'green' },
            highlights: { d8: 'target' },
            successText: 'Back-Rank Checkmate! Whenever you see a castled King boxed in by three unmoved pawns, always scan the 8th rank.'
          },
          {
            title: 'Creating “Luft” (Escape Air)',
            instruction:
              'Now look at your own King on g1! Black’s Rook on d8 is threatening Rd1#. Push your h2 pawn to h3 to give your King a breathing square (“luft”) on h2.',
            fen: '3r2k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['h2h3', 'g2g3', 'g1f1'],
            hint: 'Push h2 to h3 (or g2 to g3) to create an escape window for your King.',
            hintArrow: { from: 'h2', to: 'h3', color: 'green' },
            highlights: { h3: 'target' },
            successText: 'Wise prophylaxis! Making a small luft move like h3 stops back-rank disasters before they ever happen.'
          }
        ]
      }
    ]
  },
  {
    id: 'unit-5',
    number: 5,
    title: 'Opening Principles',
    subtitle: 'Start every game with purpose instead of guessing moves.',
    lessons: [
      {
        id: 'u5-center-dev',
        title: 'Control the Center & Develop',
        duration: '4 min',
        summary: 'The three golden opening rules: stake the center, develop Knights and Bishops quickly, and castle early.',
        steps: [
          {
            title: 'Develop with a Threat',
            instruction:
              'After 1.e4 e5, bring out a minor piece toward the center while immediately attacking Black’s e5 pawn. Develop your Knight from g1 to f3!',
            fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
            orientation: 'w',
            expectedMoves: ['g1f3'],
            hint: 'Jump your g1 Knight to f3 to develop AND attack e5.',
            hintArrow: { from: 'g1', to: 'f3', color: 'green' },
            highlights: { f3: 'target', e5: 'warn' },
            successText: 'Developing with a threat gains tempo—Black must respond to your attack while your piece is already active!'
          },
          {
            title: 'Knights Before Bishops, Keep Developing',
            instruction:
              'Black defended e5 with 2...Nc6. Continue developing a brand-new piece into the Italian Game by bringing your light-squared Bishop from f1 to c4!',
            fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
            orientation: 'w',
            expectedMoves: ['f1c4', 'f1b5'],
            hint: 'Bring your Bishop from f1 to c4 (Italian Game) or b5 (Ruy Lopez).',
            hintArrow: { from: 'f1', to: 'c4', color: 'green' },
            highlights: { c4: 'target' },
            successText: 'You’re playing the classic Italian Game! Notice how you are just one move away from castling.'
          },
          {
            title: 'Punish Early Queen Sorties Calmly',
            instruction:
              'Black made a classic beginner error by rushing their Queen out to f6. Instead of panicking, develop your Knight from b1 to c3—controlling d5 and preparing to chase the Queen later!',
            fen: 'rnb1kbnr/pppp1ppp/5q2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 3 4',
            orientation: 'w',
            expectedMoves: ['b1c3', 'e1g1', 'd2d3'],
            hint: 'Develop your b1 Knight to c3 (or castle kingside). Calm development punishes early Queen moves.',
            hintArrow: { from: 'b1', to: 'c3', color: 'green' },
            highlights: { c3: 'target' },
            successText: 'Composed and principled! You now have three pieces ready and a safe King, while Black’s Queen blocks their own Knight on g8.'
          }
        ]
      },
      {
        id: 'u5-king-safety',
        title: 'Defending Early Traps',
        duration: '4 min',
        summary: 'Stay calm against aggressive early Queen attacks like Scholar’s Mate and turn the tables.',
        steps: [
          {
            title: 'Refuting Scholar’s Mate (Part 1)',
            instruction:
              'You are playing Black. White played 1.e4 e5 2.Qh5, attacking your e5 pawn. Do NOT push g6 yet (Qxe5+ would fork your King and h8 Rook!). Defend e5 calmly by developing your Knight from b8 to c6.',
            fen: 'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2',
            orientation: 'b',
            expectedMoves: ['b8c6'],
            hint: 'Develop your b8 Knight to c6 to guard the e5 pawn cleanly.',
            hintArrow: { from: 'b8', to: 'c6', color: 'green' },
            highlights: { c6: 'target', e5: 'good' },
            successText: 'Crucial accuracy! Guarding e5 first completely disarms the Qxe5+ fork.'
          },
          {
            title: 'Refuting Scholar’s Mate (Part 2)',
            instruction:
              'Now White played 3.Bc4, threatening Qxf7# checkmate! NOW that e5 is protected by your c6 Knight, push g7 to g6 to block the Queen and kick her away!',
            fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',
            orientation: 'b',
            expectedMoves: ['g7g6'],
            hint: 'Push your g7 pawn one square to g6, attacking White’s Queen and shutting down f7.',
            hintArrow: { from: 'g7', to: 'g6', color: 'green' },
            highlights: { g6: 'target', f7: 'threat' },
            successText: 'Textbook defense! White’s Queen must retreat, and on the next move Nf6 will chase her again while you develop effortlessly.'
          },
          {
            title: 'Refuting Scholar’s Mate (Part 3)',
            instruction:
              'White stubbornly retreats to f3, renewing the Qxf7# threat! Calmly develop your Knight from g8 to f6 to block the f-file forever.',
            fen: 'r1bqkbnr/pppp1p1p/2n3p1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 1 4',
            orientation: 'b',
            expectedMoves: ['g8f6'],
            hint: 'Develop your g8 Knight to f6, shielding f7 with a strong central piece.',
            hintArrow: { from: 'g8', to: 'f6', color: 'green' },
            highlights: { f6: 'target' },
            successText: 'Scholar’s Mate completely neutralized! You have two developed Knights and an easy game ahead.'
          }
        ]
      }
    ]
  },
  {
    id: 'unit-6',
    number: 6,
    title: 'Winning Endgames',
    subtitle: 'Convert your advantage cleanly when few pieces remain on the board.',
    lessons: [
      {
        id: 'u6-kq-mate',
        title: 'King & Queen Checkmate',
        duration: '4 min',
        summary: 'Shrink the enemy King’s box with your Queen, walk your King in, and finish with the kiss of death.',
        steps: [
          {
            title: 'Step 1: Shrink the Box',
            instruction:
              'Never chase the King with endless random checks! Instead, place your Queen a Knight’s jump away from the enemy King to fence them into a smaller box. Move your Queen from c1 up to c5 to trap Black’s King near the edge.',
            fen: '8/8/3k4/8/8/8/4K3/2Q5 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['c1c5', 'c1c4', 'c1e3', 'c1f4'],
            hint: 'Slide your Queen straight up the c-file from c1 to c5 (a Knight’s jump from d6) to shrink the King’s box dramatically.',
            hintArrow: { from: 'c1', to: 'c5', color: 'green' },
            highlights: { c5: 'target' },
            successText: 'Great fencing! Once the enemy King is pushed to the edge, freeze them on the edge rank and march your own King up.'
          },
          {
            title: 'Step 2: Bring Your King Closer',
            instruction:
              'Your Queen on b7 already traps Black’s King on the 8th rank! Remember: a lone Queen cannot checkmate by herself. March your King up from e5 to e6 so it can support the mating square!',
            fen: '4k3/1Q6/8/4K3/8/8/8/8 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['e5e6', 'e5d6', 'e5f6'],
            hint: 'Step your King up to the 6th rank (e6, d6, or f6) to stand right across from Black’s King.',
            hintArrow: { from: 'e5', to: 'e6', color: 'green' },
            highlights: { e6: 'target' },
            successText: 'Now your King stands directly across from Black’s King—checkmate is unstoppable on the very next turn!'
          },
          {
            title: 'Step 3: Deliver the Finish',
            instruction:
              'Your King on e6 guards d7, e7, and f7. Slide your Queen from b7 to e7 for the classic kiss-of-death checkmate!',
            fen: '4k3/1Q6/4K3/8/8/8/8/8 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['b7e7', 'b7a8', 'b7b8', 'b7c8'],
            acceptAnyCheckmate: true,
            hint: 'Slide your Queen from b7 to e7 right in front of Black’s King, protected by your King on e6!',
            hintArrow: { from: 'b7', to: 'e7', color: 'green' },
            highlights: { e7: 'target' },
            successText: 'Masterful finish! Shrink the box → bring your King → kiss of death. You’ll never miss a King & Queen mate again.'
          }
        ]
      },
      {
        id: 'u6-opposition',
        title: 'Pawn Endgames & Opposition',
        duration: '4 min',
        summary: 'Use your King to lead the pawn forward and seize key squares through Opposition.',
        steps: [
          {
            title: 'Lead With Your King',
            instruction:
              'In King & Pawn endgames, the golden rule is: put your KING IN FRONT of your pawn! Instead of pushing e4, step your King forward to e5 to take the key square ahead of your pawn.',
            fen: '4k3/8/8/8/4K3/4P3/8/8 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['e4e5', 'e4d5', 'e4f5'],
            hint: 'Step your King ahead of your pawn to e5 (or d5/f5) so it clears the promotion highway.',
            hintArrow: { from: 'e4', to: 'e5', color: 'green' },
            highlights: { e5: 'target' },
            successText: 'Crucial endgame wisdom! When your King marches in front of the pawn, it shoulders the enemy King aside.'
          },
          {
            title: 'Seize the Opposition',
            instruction:
              'Opposition means placing your King directly face-to-face with the enemy King with one square between them—forcing the opponent to step aside! Move your King from d5 to e6 to seize direct opposition and guarantee promotion.',
            fen: '4k3/8/8/3KP3/8/8/8/8 w - - 0 1',
            orientation: 'w',
            expectedMoves: ['d5e6'],
            hint: 'Step your King to e6, standing directly opposite Black’s King on e8 with one square (e7) between you.',
            hintArrow: { from: 'd5', to: 'e6', color: 'green' },
            highlights: { e6: 'target', e8: 'warn' },
            successText: 'You’ve mastered Opposition! Whichever way Black’s King steps (d8 or f8), your King flanks the other way and escorts your pawn straight to a Queen.'
          }
        ]
      }
    ]
  }
];

export function getAllLessons() {
  const list = [];
  for (const unit of CURRICULUM_UNITS) {
    for (const lesson of unit.lessons) {
      list.push({ ...lesson, unitId: unit.id, unitNumber: unit.number, unitTitle: unit.title });
    }
  }
  return list;
}

export function getLessonById(lessonId) {
  return getAllLessons().find((l) => l.id === lessonId) || getAllLessons()[0];
}

export function getNextRecommendedLesson(completedIds = []) {
  const all = getAllLessons();
  const doneSet = new Set(completedIds);
  return all.find((l) => !doneSet.has(l.id)) || all[0];
}
