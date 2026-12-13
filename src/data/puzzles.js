/**
 * Curated bank of 28 verified tactical puzzles across 7 themes (ratings 620–1520).
 * Every FEN, legal solution sequence, and checkmate flag is verified in tests/puzzles.test.js.
 */

export const PUZZLE_THEMES = [
  'All',
  'Mate in 1',
  'Mate in 2',
  'Forks',
  'Pins & Skewers',
  'Back-Rank',
  'Discovered Attacks',
  'Endgame Promotion'
];

export const PUZZLES = [
  // ================= MATE IN 1 (4) =================
  {
    id: 'p-m1-01',
    title: 'Queen on the Back Door',
    theme: 'Mate in 1',
    rating: 620,
    fen: '6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1',
    solution: ['d1d8'],
    expectMate: true,
    hintText: 'Black’s own pawns lock their King on the 8th rank. Send your Queen all the way up!',
    explanation: 'Qd8# delivers an immediate back-rank checkmate—Black’s pawns on f7, g7, and h7 seal every escape square.'
  },
  {
    id: 'p-m1-02',
    title: 'Queen & Bishop Kiss of Death',
    theme: 'Mate in 1',
    rating: 680,
    fen: '6k1/5p1p/5BpQ/8/8/8/5PPP/6K1 w - - 0 1',
    solution: ['h6g7'],
    expectMate: true,
    hintText: 'Your Bishop on f6 guards g7. Bring your Queen right in front of Black’s King!',
    explanation: 'Qg7# is checkmate: the Bishop on f6 protects the Queen so the King cannot capture her.'
  },
  {
    id: 'p-m1-03',
    title: 'The Arabian Mate',
    theme: 'Mate in 1',
    rating: 760,
    fen: '7k/8/5N2/8/8/8/7R/6K1 w - - 0 1',
    solution: ['h2h7'],
    expectMate: true,
    hintText: 'Your Knight on f6 already covers g8 and protects h7. Slide the Rook up!',
    explanation: 'The classic Arabian Mate: a Rook and Knight team up to trap the cornered King without needing any other pieces.'
  },
  {
    id: 'p-m1-04',
    title: 'Smothered in the Corner',
    theme: 'Mate in 1',
    rating: 840,
    fen: '6rk/6pp/8/6N1/8/8/5PPP/6K1 w - - 0 1',
    solution: ['g5f7'],
    expectMate: true,
    hintText: 'Black’s Rook and pawns completely wall in their own King. Can your Knight leap in?',
    explanation: 'Nf7# is a Smothered Mate! Because Knights jump over pieces, no Black piece can block or capture it.'
  },

  // ================= MATE IN 2 (4) =================
  {
    id: 'p-m2-01',
    title: 'Philidor’s Smothered Sacrifice',
    theme: 'Mate in 2',
    rating: 1220,
    fen: '5r1k/6pp/7N/8/8/1Q6/5PPP/6K1 w - - 0 1',
    solution: ['b3g8', 'f8g8', 'h6f7'],
    expectMate: true,
    hintText: 'Sacrifice your Queen on g8 to force Black’s Rook to block the King’s last escape square!',
    explanation: 'Qg8+! Rxg8 Nf7# — sacrificing the Queen forces Black’s own Rook to smother the King for a legendary checkmate.'
  },
  {
    id: 'p-m2-02',
    title: 'Double-Rook Back-Rank Breakthrough',
    theme: 'Mate in 2',
    rating: 960,
    fen: '3rr1k1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1',
    solution: ['e2e8', 'd8e8', 'e1e8'],
    expectMate: true,
    hintText: 'Two White heavy pieces aim at e8, while Black only has one defender behind the first Rook!',
    explanation: 'Qxe8+! Rxe8 Rxe8# — trading down on e8 strips away Black’s only back-rank defender.'
  },
  {
    id: 'p-m2-03',
    title: 'Anastasia’s Mate',
    theme: 'Mate in 2',
    rating: 1320,
    fen: '7k/4N1pp/8/7Q/8/3R4/5PPP/6K1 w - - 0 1',
    solution: ['h5h7', 'h8h7', 'd3h3'],
    expectMate: true,
    hintText: 'Your Knight on e7 controls g8 and g6. Sacrifice the Queen on h7 to drag the King onto the h-file!',
    explanation: 'Qxh7+! Kxh7 Rh3# — Anastasia’s Mate combines a Knight cutting off the g-file with a Rook sweeping down the h-file.'
  },
  {
    id: 'p-m2-04',
    title: 'Pinned Shield Checkmate',
    theme: 'Mate in 2',
    rating: 1280,
    fen: '6rk/5p1p/8/6Q1/8/8/5PPP/3R2K1 w - - 0 1',
    solution: ['g5f6', 'g8g7', 'd1d8'],
    expectMate: true,
    hintText: 'Check with the Queen on the long diagonal first to pin Black’s Rook to the King!',
    explanation: 'Qf6+! Rg7 Rd8# — because the g7 Rook is pinned to the King on h8 by your Queen, it cannot step back to block Rd8#.'
  },

  // ================= FORKS (4) =================
  {
    id: 'p-fk-01',
    title: 'The Royal Knight Fork',
    theme: 'Forks',
    rating: 720,
    fen: 'r3k3/ppp2ppp/8/3N4/8/8/PPP2PPP/6K1 w - - 0 1',
    solution: ['d5c7'],
    expectMate: false,
    hintText: 'Find a Knight jump that checks Black’s King and attacks the Rook on a8 simultaneously.',
    explanation: 'Nc7+ forks King and Rook. Black must rescue the King, letting you capture the Rook for free.'
  },
  {
    id: 'p-fk-02',
    title: 'Knight Fork Wins the Queen',
    theme: 'Forks',
    rating: 880,
    fen: '2q3k1/ppp2ppp/8/3N4/8/8/PPP2PPP/6K1 w - - 0 1',
    solution: ['d5e7', 'g8f8', 'e7c8'],
    expectMate: false,
    hintText: 'Leap your Knight to a square that checks the King on g8 and attacks the Queen on c8!',
    explanation: 'Ne7+ forks the King and Queen cleanly, winning a full Queen on the very next move.'
  },
  {
    id: 'p-fk-03',
    title: 'Long-Diagonal Queen Fork',
    theme: 'Forks',
    rating: 940,
    fen: '1r4k1/6pp/8/8/8/8/5PPP/3Q2K1 w - - 0 1',
    solution: ['d1b3', 'g8h8', 'b3b8'],
    expectMate: false,
    hintText: 'Find a Queen square on the b-file that simultaneously checks the King on g8!',
    explanation: 'Qb3+ checks the King along the a2–g8 diagonal while lining up vertically against the undefended b8 Rook.'
  },
  {
    id: 'p-fk-04',
    title: 'The Humble Pawn Fork',
    theme: 'Forks',
    rating: 660,
    fen: '6k1/ppp2ppp/2n1b3/8/3P4/8/PPP2PPP/6K1 w - - 0 1',
    solution: ['d4d5'],
    expectMate: false,
    hintText: 'Push a pawn straight forward between two enemy minor pieces!',
    explanation: 'd5! forks both the Knight on c6 and the Bishop on e6—winning a piece worth 3 points with a 1-point pawn.'
  },

  // ================= PINS & SKEWERS (4) =================
  {
    id: 'p-ps-01',
    title: 'Freezing the Queen',
    theme: 'Pins & Skewers',
    rating: 740,
    fen: '4k3/4qppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
    solution: ['a1e1'],
    expectMate: false,
    hintText: 'Black’s Queen and King stand on the same file. Slide your Rook there!',
    explanation: 'Re1 pins Black’s Queen directly to the King—she cannot legally move off the e-file and falls next turn.'
  },
  {
    id: 'p-ps-02',
    title: 'Eighth-Rank Rook Skewer',
    theme: 'Pins & Skewers',
    rating: 920,
    fen: '4k2q/5ppp/8/8/8/8/5PPP/1R4K1 w - - 0 1',
    solution: ['b1b8', 'e8e7', 'b8h8'],
    expectMate: false,
    hintText: 'Give check along the 8th rank so the King has to step away from the Queen behind it!',
    explanation: 'Rb8+ skewers the King to the Queen on h8. Once the King moves aside, Rxh8 wins the Queen outright.'
  },
  {
    id: 'p-ps-03',
    title: 'Diagonal Bishop Skewer',
    theme: 'Pins & Skewers',
    rating: 1020,
    fen: '7r/8/5k2/8/1B6/8/8/6K1 w - - 0 1',
    solution: ['b4c3', 'f6e6', 'c3h8'],
    expectMate: false,
    hintText: 'Slide your dark-squared Bishop onto the a1–h8 diagonal to check the King and hit the h8 Rook!',
    explanation: 'Bc3+ skewers the King on f6 and the Rook on h8 along the long dark diagonal.'
  },
  {
    id: 'p-ps-04',
    title: 'The Phantom Defender',
    theme: 'Pins & Skewers',
    rating: 1080,
    fen: 'r3k2r/ppp2ppp/2n5/1B1q4/8/2N5/PPP2PPP/R3K2R w KQkq - 0 1',
    solution: ['c3d5'],
    expectMate: false,
    hintText: 'Look closely at Black’s c6 Knight—is it really allowed to recapture if you take on d5?',
    explanation: 'Nxd5! wins Black’s Queen for free because the c6 Knight is pinned to the e8 King by your Bishop on b5.'
  },

  // ================= BACK-RANK (4) =================
  {
    id: 'p-br-01',
    title: 'Open File Knockout',
    theme: 'Back-Rank',
    rating: 640,
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    solution: ['d1d8'],
    expectMate: true,
    hintText: 'Black never created luft (an escape square) for their castled King.',
    explanation: 'Rd8# is the quintessential back-rank checkmate.'
  },
  {
    id: 'p-br-02',
    title: 'Overloading the Back-Rank Queen',
    theme: 'Back-Rank',
    rating: 1060,
    fen: '4r1k1/3q1ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1',
    solution: ['e2e8', 'd7e8', 'e1e8'],
    expectMate: true,
    hintText: 'Black’s Queen on d7 is the only piece guarding e8. Strike e8 with your Queen first!',
    explanation: 'Qxe8+! Qxe8 Rxe8# — deflecting or trading the lone back-rank defender forces immediate mate.'
  },
  {
    id: 'p-br-03',
    title: 'Counter-Strike from the Black Side',
    theme: 'Back-Rank',
    rating: 700,
    fen: 'r5k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1',
    solution: ['a8a1'],
    expectMate: true,
    hintText: 'You are playing Black! Notice White’s King is trapped on the 1st rank.',
    explanation: 'Ra1# punishes White’s unguarded first rank immediately.'
  },
  {
    id: 'p-br-04',
    title: 'Black’s Back-Rank Sacrifice',
    theme: 'Back-Rank',
    rating: 1140,
    fen: '4r1k1/5ppp/8/8/4q3/8/5PPP/3QR1K1 b - - 0 1',
    solution: ['e4e1', 'd1e1', 'e8e1'],
    expectMate: true,
    hintText: 'You are playing Black! Smash through on e1 with your Queen first to pull White’s Queen away.',
    explanation: 'Qxe1+! Qxe1 Rxe1# — a textbook two-move back-rank combination.'
  },

  // ================= DISCOVERED ATTACKS (4) =================
  {
    id: 'p-da-01',
    title: 'Unmasking the Hidden Rook',
    theme: 'Discovered Attacks',
    rating: 980,
    fen: '3qk3/5ppp/8/4N3/8/8/5PPP/4R1K1 w - - 0 1',
    solution: ['e5c6'],
    expectMate: false,
    hintText: 'Move your e5 Knight to attack Black’s Queen while revealing check from your e1 Rook!',
    explanation: 'Nc6+ unleashes a discovered check from the e1 Rook while directly attacking the Queen on d8.'
  },
  {
    id: 'p-da-02',
    title: 'Deadly Double Check',
    theme: 'Discovered Attacks',
    rating: 1180,
    fen: '3qkb1r/3p1ppp/8/8/4N3/8/5PPP/4R1K1 w - - 0 1',
    solution: ['e4f6'],
    expectMate: true,
    hintText: 'Leap your Knight so BOTH the Knight AND the hidden Rook on e1 deliver check at once!',
    explanation: 'Nf6# is a double checkmate! Because two pieces check simultaneously, Black cannot capture or block—and the King has nowhere to run.'
  },
  {
    id: 'p-da-03',
    title: 'Discovered Check Wins the Queen',
    theme: 'Discovered Attacks',
    rating: 1120,
    fen: '4k3/3q1ppp/8/8/4B3/8/5PPP/4R1K1 w - - 0 1',
    solution: ['e4c6'],
    expectMate: false,
    hintText: 'Slide your Bishop off the e-file to attack Black’s Queen on d7 while unmasking check from your Rook!',
    explanation: 'Bc6+ discovers check on the e8 King while attacking the d7 Queen—winning the Queen cleanly.'
  },
  {
    id: 'p-da-04',
    title: 'Discovered Capture + Fork',
    theme: 'Discovered Attacks',
    rating: 1240,
    fen: '3k4/r4ppp/8/2b5/3B4/8/5PPP/3R2K1 w - - 0 1',
    solution: ['d4c5'],
    expectMate: false,
    hintText: 'Capture the c5 Bishop with your d4 Bishop—notice what sits behind your Bishop on the d-file!',
    explanation: 'Bxc5+ wins a free Bishop with discovered check from the d1 Rook AND attacks the Rook on a7 at the same time!'
  },

  // ================= ENDGAME PROMOTION (4) =================
  {
    id: 'p-ep-01',
    title: 'Seizing Direct Opposition',
    theme: 'Endgame Promotion',
    rating: 1050,
    fen: '4k3/8/8/3KP3/8/8/8/8 w - - 0 1',
    solution: ['d5e6'],
    expectMate: false,
    hintText: 'Step your King directly face-to-face with Black’s King (one square apart) to force them aside!',
    explanation: 'Ke6! seizes the opposition: whichever side Black’s King steps to (d8 or f8), your King invades the other side and guarantees promotion.'
  },
  {
    id: 'p-ep-02',
    title: 'Royal Knight Underpromotion',
    theme: 'Endgame Promotion',
    rating: 1380,
    fen: '8/5P1k/4q3/8/8/8/8/6K1 w - - 0 1',
    solution: ['f7f8n'],
    expectMate: false,
    hintText: 'Promoting to a Queen lets Black play Qxf8! What piece forks the King on h7 and Queen on e6?',
    explanation: 'f8=N+! Underpromoting to a Knight delivers a royal fork and wins Black’s Queen on the next turn.'
  },
  {
    id: 'p-ep-03',
    title: 'The Classic 3-vs-3 Breakthrough',
    theme: 'Endgame Promotion',
    rating: 1520,
    fen: '7k/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1',
    solution: ['b5b6', 'a7b6', 'c5c6'],
    expectMate: false,
    hintText: 'Sacrifice the middle pawn (b6!) to force open a runway for one of the wing pawns!',
    explanation: 'b6! axb6 c6! — a legendary endgame sacrifice: Black cannot stop one of White’s pawns from sprinting straight to a Queen.'
  },
  {
    id: 'p-ep-04',
    title: 'Promotion With Checkmate',
    theme: 'Endgame Promotion',
    rating: 780,
    fen: '6k1/4Pppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    solution: ['e7e8q'],
    expectMate: true,
    hintText: 'Your Rook on e1 supports the promotion square! Crown your pawn on e8.',
    explanation: 'e8=Q# promotes into a Queen backed up by your e1 Rook for an immediate back-rank checkmate.'
  }
];

export function getPuzzlesByTheme(theme = 'All') {
  if (!theme || theme === 'All') return PUZZLES;
  return PUZZLES.filter((p) => p.theme === theme);
}
