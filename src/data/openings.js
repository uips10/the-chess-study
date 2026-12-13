/**
 * Curated Opening Book & ECO Recognizer covering 22 essential beginner-to-intermediate lines.
 * Used by the Sandbox Opening Explorer and Play vs AI Coach commentary.
 */

export const OPENINGS = [
  {
    eco: 'C50',
    name: 'Italian Game',
    family: 'Open Games (1.e4 e5)',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'],
    plan: 'Develops rapidly, controls the center, and eyes Black’s vulnerable f7 square while preparing kingside castling.',
    continuations: [
      { san: 'Bc5', idea: 'Giuoco Piano — mirrors White’s central control and prepares castling.' },
      { san: 'Nf6', idea: 'Two Knights Defense — counterattacks White’s e4 pawn immediately.' }
    ]
  },
  {
    eco: 'C53',
    name: 'Italian Game: Giuoco Piano',
    family: 'Open Games (1.e4 e5)',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'],
    plan: '“The Quiet Game” — both sides aim for healthy development, castling, and a central pawn break with c3 and d4.',
    continuations: [
      { san: 'c3', idea: 'Prepares a strong central push with d4.' },
      { san: 'd3', idea: 'Giuoco Pianissimo — solid, flexible development.' },
      { san: 'O-O', idea: 'Tucks the King away immediately before deciding the central plan.' }
    ]
  },
  {
    eco: 'C55',
    name: 'Italian Game: Two Knights Defense',
    family: 'Open Games (1.e4 e5)',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6'],
    plan: 'Sharp and active counterplay by Black, pressuring e4 right away.',
    continuations: [
      { san: 'd3', idea: 'Calmly protects e4 and transitions to solid Italian play.' },
      { san: 'Ng5', idea: 'Directly attacks f7 (leads to sharp tactical battles after d5!).' },
      { san: 'd4', idea: 'Opens the center right away for fast piece activity.' }
    ]
  },
  {
    eco: 'C60',
    name: 'Ruy Lopez (Spanish Opening)',
    family: 'Open Games (1.e4 e5)',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'],
    plan: 'One of chess’s grandest openings: pressures the c6 Knight defending Black’s e5 pawn and builds long-term central control.',
    continuations: [
      { san: 'a6', idea: 'Morphy Defense — immediately questions the Bishop on b5.' },
      { san: 'Nf6', idea: 'Berlin Defense — ultra-solid counterattack on e4.' }
    ]
  },
  {
    eco: 'C45',
    name: 'Scotch Game',
    family: 'Open Games (1.e4 e5)',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4'],
    plan: 'Immediately challenges the center, trading pawns early for open lines and active piece play.',
    continuations: [
      { san: 'exd4', idea: 'Standard reply — gives up the e5 outpost to open the game.' }
    ]
  },
  {
    eco: 'C47',
    name: 'Four Knights Game',
    family: 'Open Games (1.e4 e5)',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6'],
    plan: 'Balanced, classical development where all four Knights take ideal central posts early.',
    continuations: [
      { san: 'Bb5', idea: 'Spanish Four Knights — active pin on the c6 Knight.' },
      { san: 'Bc4', idea: 'Italian Four Knights — harmonious development.' },
      { san: 'd4', idea: 'Scotch Four Knights — opens the center.' }
    ]
  },
  {
    eco: 'C42',
    name: 'Petrov’s Defense (Russian Game)',
    family: 'Open Games (1.e4 e5)',
    moves: ['e4', 'e5', 'Nf3', 'Nf6'],
    plan: 'Symmetrical counterattack: instead of defending e5 passively, Black immediately hits White’s e4 pawn.',
    continuations: [
      { san: 'Nxe5', idea: 'Captures the e5 pawn (Black usually replies d6 first, not Nxe4!).' },
      { san: 'Nc3', idea: 'Steers calmly into the Four Knights Game.' }
    ]
  },
  {
    eco: 'B20',
    name: 'Sicilian Defense',
    family: 'Semi-Open Games (1.e4)',
    moves: ['e4', 'c5'],
    plan: 'Black’s most combative reply to 1.e4: fights for the d4 square asymmetrically with a wing pawn to create unbalanced winning chances.',
    continuations: [
      { san: 'Nf3', idea: 'Open Sicilian — prepares d4 to seize central space.' },
      { san: 'Nc3', idea: 'Closed Sicilian — solid positional buildup.' },
      { san: 'c3', idea: 'Alapin Variation — prepares a full pawn center with d4.' }
    ]
  },
  {
    eco: 'B50',
    name: 'Open Sicilian',
    family: 'Semi-Open Games (1.e4)',
    moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4'],
    plan: 'White enjoys rapid development and central space; Black gains an extra central pawn and the half-open c-file.',
    continuations: [
      { san: 'Nf6', idea: 'Develops with tempo by attacking the e4 pawn.' }
    ]
  },
  {
    eco: 'C00',
    name: 'French Defense',
    family: 'Semi-Open Games (1.e4)',
    moves: ['e4', 'e6'],
    plan: 'Resilient counterattacking structure: prepares 2...d5 to challenge White’s center with sturdy pawn support.',
    continuations: [
      { san: 'd4', idea: 'Claims the full two-pawn center immediately.' }
    ]
  },
  {
    eco: 'C02',
    name: 'French Defense: Advance Variation',
    family: 'Semi-Open Games (1.e4)',
    moves: ['e4', 'e6', 'd4', 'd5', 'e5'],
    plan: 'White gains space on the kingside; Black strikes back at the base of the pawn chain with ...c5.',
    continuations: [
      { san: 'c5', idea: 'Immediately undermines White’s d4 pawn chain base.' }
    ]
  },
  {
    eco: 'B10',
    name: 'Caro-Kann Defense',
    family: 'Semi-Open Games (1.e4)',
    moves: ['e4', 'c6'],
    plan: 'Ultra-solid defense preparing ...d5 while keeping the light-squared c8 Bishop free to develop outside the pawn chain.',
    continuations: [
      { san: 'd4', idea: 'Claims central space before Black plays d5.' }
    ]
  },
  {
    eco: 'B12',
    name: 'Caro-Kann: Main Line',
    family: 'Semi-Open Games (1.e4)',
    moves: ['e4', 'c6', 'd4', 'd5'],
    plan: 'Black solidly challenges e4 and aims for a rock-steady middlegame and favorable endgame pawn structure.',
    continuations: [
      { san: 'Nc3', idea: 'Classical — defends e4 while developing.' },
      { san: 'e5', idea: 'Advance Variation — grabs space; Black develops Bf5.' },
      { san: 'exd5', idea: 'Exchange Variation — clarifies the center early.' }
    ]
  },
  {
    eco: 'B01',
    name: 'Scandinavian Defense',
    family: 'Semi-Open Games (1.e4)',
    moves: ['e4', 'd5'],
    plan: 'Directly challenges the e4 pawn on move one to open the center immediately.',
    continuations: [
      { san: 'exd5', idea: 'Best reply — forces Black to recapture with the Queen or play Nf6.' }
    ]
  },
  {
    eco: 'D06',
    name: 'Queen’s Gambit',
    family: 'Closed Games (1.d4 d5)',
    moves: ['d4', 'd5', 'c4'],
    plan: 'White offers the c4 wing pawn to deflect Black’s central d5 pawn and build a dominant center (not a true gambit—White easily regains the pawn!).',
    continuations: [
      { san: 'e6', idea: 'Queen’s Gambit Declined — classical, rock-solid support of d5.' },
      { san: 'c6', idea: 'Slav Defense — defends d5 while keeping the c8 Bishop free.' },
      { san: 'dxc4', idea: 'Queen’s Gambit Accepted — surrenders the center for active piece play.' }
    ]
  },
  {
    eco: 'D30',
    name: 'Queen’s Gambit Declined',
    family: 'Closed Games (1.d4 d5)',
    moves: ['d4', 'd5', 'c4', 'e6'],
    plan: 'Timeless strategic battle: Black holds the d5 stronghold firmly and prepares harmonious piece development.',
    continuations: [
      { san: 'Nc3', idea: 'Increases pressure on d5 and supports e4.' },
      { san: 'Nf3', idea: 'Flexible development controlling e5 and d4.' }
    ]
  },
  {
    eco: 'D10',
    name: 'Slav Defense',
    family: 'Closed Games (1.d4 d5)',
    moves: ['d4', 'd5', 'c4', 'c6'],
    plan: 'Supports d5 with the c-pawn so Black’s light-squared Bishop can emerge to f5 or g4 freely.',
    continuations: [
      { san: 'Nf3', idea: 'Solid development controlling central squares.' },
      { san: 'Nc3', idea: 'Builds immediate pressure on d5.' }
    ]
  },
  {
    eco: 'D02',
    name: 'London System',
    family: 'Closed Games (1.d4)',
    moves: ['d4', 'd5', 'Bf4'],
    plan: 'Beginner-friendly universal system: White develops the dark-squared Bishop outside the pawn chain, then builds a sturdy e3–c3–Nf3 triangle.',
    continuations: [
      { san: 'Nf6', idea: 'Develops actively and fights for the e4 square.' },
      { san: 'c5', idea: 'Immediately challenges White’s d4 center.' }
    ]
  },
  {
    eco: 'D02',
    name: 'London System (vs 1...Nf6)',
    family: 'Closed Games (1.d4)',
    moves: ['d4', 'Nf6', 'Bf4'],
    plan: 'Reliable setup against Indian defenses: brings the c1 Bishop out early before closing the diagonal with e3.',
    continuations: [
      { san: 'd5', idea: 'Claims central space.' },
      { san: 'c5', idea: 'Strikes immediately at d4.' }
    ]
  },
  {
    eco: 'E60',
    name: 'King’s Indian Defense',
    family: 'Indian Defenses (1.d4 Nf6)',
    moves: ['d4', 'Nf6', 'c4', 'g6'],
    plan: 'Hypermodern counterattack: Black lets White build a broad pawn center, fianchettoes the Bishop on g7, castles swiftly, and strikes back with ...e5 or ...c5.',
    continuations: [
      { san: 'Nc3', idea: 'Prepares a commanding e4 pawn center.' },
      { san: 'Nf3', idea: 'Calm development keeping all options open.' }
    ]
  },
  {
    eco: 'C20',
    name: 'King’s Pawn Opening',
    family: 'Open Games (1.e4)',
    moves: ['e4'],
    plan: 'Claims the center immediately and opens diagonals for both the Queen and the f1 Bishop.',
    continuations: [
      { san: 'e5', idea: 'Classical symmetrical fight for the center.' },
      { san: 'c5', idea: 'Sicilian Defense — asymmetrical battle for d4.' },
      { san: 'e6', idea: 'French Defense — prepares solid ...d5.' },
      { san: 'c6', idea: 'Caro-Kann Defense — solid ...d5 with an active c8 Bishop.' }
    ]
  },
  {
    eco: 'D00',
    name: 'Queen’s Pawn Opening',
    family: 'Closed Games (1.d4)',
    moves: ['d4'],
    plan: 'Immediately claims central space with a pawn already protected by the Queen on d1.',
    continuations: [
      { san: 'd5', idea: 'Matches White’s central stake directly.' },
      { san: 'Nf6', idea: 'Flexible Indian Defense preventing 2.e4.' }
    ]
  },
  {
    eco: 'A00',
    name: 'Starting Position',
    family: 'Opening Theory',
    moves: [],
    plan: 'Control the central squares (e4, d4, e5, d5), develop Knights and Bishops quickly, and get your King castled to safety.',
    continuations: [
      { san: 'e4', idea: 'King’s Pawn — open, tactical games (Italian, Ruy Lopez, Sicilian).' },
      { san: 'd4', idea: 'Queen’s Pawn — strategic control (Queen’s Gambit, London System).' },
      { san: 'Nf3', idea: 'Réti Opening — flexible hypermodern development.' },
      { san: 'c4', idea: 'English Opening — fights for d5 from the flank.' }
    ]
  }
];

/**
 * Matches the longest opening prefix from a list of SAN moves.
 */
export function identifyOpening(sanHistory = []) {
  let best = OPENINGS[OPENINGS.length - 1]; // Starting Position
  let bestLen = -1;

  for (const opening of OPENINGS) {
    if (opening.moves.length > sanHistory.length) continue;
    let match = true;
    for (let i = 0; i < opening.moves.length; i++) {
      if (opening.moves[i] !== sanHistory[i]) {
        match = false;
        break;
      }
    }
    if (match && opening.moves.length > bestLen) {
      best = opening;
      bestLen = opening.moves.length;
    }
  }

  const exactMatch = best.moves.length === sanHistory.length;
  return {
    ...best,
    exactMatch,
    continuations: exactMatch ? best.continuations : []
  };
}
