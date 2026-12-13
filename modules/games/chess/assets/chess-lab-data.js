/* Interactive Chess Lab challenge definitions for all 58 Guide Exercises + 12 Famous Puzzles. */
window.CHESS_LAB_DATA = {
  // =========================================================================
  // LESSON 1: Board, setup and piece identity
  // =========================================================================
  "1.1": {
    mode: "find_squares",
    title: "Ex 1.1 — Board Orientation & Center Squares",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    prompt: "Prove you know key board landmarks: click White's near-right light corner (h1), Black's near-right light corner (a8), and then the four central squares (d4, e4, d5, e5).",
    orderedTargets: [
      { sq: "h1", label: "White's near-right light corner (h1)" },
      { sq: "a8", label: "Black's near-right light corner (a8)" },
      { sq: "d4", label: "center square d4" },
      { sq: "e4", label: "center square e4" },
      { sq: "d5", label: "center square d5" },
      { sq: "e5", label: "center square e5" }
    ],
    hint: "Files run a–h left to right; ranks run 1–8 bottom to top. h1 is bottom-right and a8 is top-left.",
    successMsg: "Board corners and all four central squares verified!"
  },
  "1.2": {
    mode: "ruling_check",
    title: "Ex 1.2 — Pieces, SAN Letters & Relative Values",
    fen: "4k3/8/8/8/8/1KQRBNP1/8/8 w - - 0 1",
    prompt: "Inspect the six Staunton pieces lined up on rank 3 and complete all three identification checks.",
    hint: "SAN letters: K, Q, R, B, N (Pawn has no letter). Values: Q=9, R=5, B=3, N=3, P=1.",
    questions: [
      {
        q: "Which single letter represents the Knight in official FIDE English algebraic notation (Appendix C)?",
        input: true, placeholder: "Single letter (e.g. N)", answer: ["N"], caseSensitive: false,
        explain: "Correct! K is reserved for the King, so the Knight uses N."
      },
      {
        q: "What is the classical total material point value of a full side's starting pieces (excluding the invaluable King: 1Q + 2R + 2B + 2N + 8P)?",
        input: true, placeholder: "Enter a number", answer: ["39"],
        explain: "Correct! 9 + 10 + 6 + 6 + 8 = 39 points."
      },
      {
        q: "Which piece is omitted (uses no capital letter) in Standard Algebraic Notation?",
        options: ["Rook", "Knight", "Pawn", "Bishop"], correct: 2,
        explain: "Correct! Pawn moves write only the destination square (e.g. e4)."
      }
    ]
  },
  "1.3": {
    mode: "setup_board",
    title: "Ex 1.3 — Complete the 32-Piece Starting Setup",
    fen: "r1b2b1r/pppppppp/8/8/8/8/PPPPPPPP/R1B2B1R w KQkq - 0 1",
    targetFen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    palette: ["K", "Q", "N", "k", "q", "n"],
    lockRanks: [1, 2, 3, 4, 5, 6],
    prompt: "The Knights, Queens, and Kings are missing from both back ranks! Select pieces from the tray and place all 8 missing pieces on their exact FIDE Article 2.3 squares (remember: Queen on her own color!).",
    hint: "White Queen goes on d1 (light), White King on e1; Black Queen on d8 (dark), Black King on e8; Knights on b1, g1, b8, g8.",
    successMsg: "All 32 pieces placed accurately — Queens on color, Kings on the e-file!"
  },
  "1.4": {
    mode: "ruling_check",
    title: "Ex 1.4 — Turn Ownership & Game Objectives",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    prompt: "Play White's opening move on the board if you like, then verify FIDE Article 1 fundamentals.",
    hint: "White always moves first (Art. 1.2); a player 'has the move' once the opponent's move is made (Art. 1.3); impossible checkmate is an immediate draw (Art. 1.5).",
    questions: [
      {
        q: "Under FIDE Article 1.2 & 1.4, how does a player win a chess game on the board?",
        options: [
          "By physically capturing the opponent's King off the board",
          "By placing the opponent's King under attack with no legal move to escape (checkmate)",
          "By capturing all of the opponent's non-King pieces"
        ],
        correct: 1,
        explain: "Correct! The King is never captured off the board — checkmate ends the game immediately (Art. 1.4.1)."
      },
      {
        q: "Under FIDE Article 1.5, what is the result if neither player can possibly checkmate the opponent's King (e.g. bare King vs. bare King)?",
        options: ["The player with more time wins", "The game is immediately drawn", "White wins by first-move advantage"],
        correct: 1,
        explain: "Correct! A position where neither side can possibly checkmate is an immediate draw (Art. 1.5)."
      }
    ]
  },
  "1.5": {
    mode: "find_squares",
    title: "Ex 1.5 — Blind Coordinate Drill (Both Sides)",
    fen: "8/8/8/8/8/8/8/8 w - - 0 1",
    hideCoords: true,
    prompt: "Coordinates are hidden! Click all 6 target squares in order — the final two flip the board to Black's perspective.",
    orderedTargets: [
      { sq: "f7", label: "f7 (White's view)", flip: false },
      { sq: "c4", label: "c4 (White's view)", flip: false },
      { sq: "g8", label: "g8 (White's view)", flip: false },
      { sq: "b2", label: "b2 (White's view)", flip: false },
      { sq: "e4", label: "e4 (now from BLACK'S view!)", flip: true },
      { sq: "h7", label: "h7 (from BLACK'S view!)", flip: true }
    ],
    hint: "From White's side, a1 is bottom-left and h8 is top-right. From Black's side, h8 is bottom-left and a1 is top-right!",
    successMsg: "Coordinate fluency verified from both White's and Black's perspectives!"
  },

  // =========================================================================
  // LESSON 2: Piece movements, castling, en passant and promotion
  // =========================================================================
  "2.1": {
    mode: "play_line",
    title: "Ex 2.1 — Sliding Pieces & Blocking (Rook Capture)",
    fen: "4k3/8/3P4/8/3R1p2/8/8/4K3 w - - 0 1",
    prompt: "White's Rook on d4 is blocked by its own pawn on d6, but can capture Black's pawn on f4. Play Rxf4, then slide the Rook up to f8 to give check!",
    hint: "Step 1: capture the Black pawn on f4 (Rxf4). Step 2: after Black's King steps to d7, slide the Rook to f7+ or f8.",
    steps: [
      { accept: "d4f4", reply: "e8d7", wrong: "Capture Black's pawn on f4 with the Rook (Rxf4) — remember it cannot jump over d6!" },
      { accept: ["f4f7", "f4d4"], note: "Now slide the Rook to f7+ to check Black's King!", wrong: "Slide the Rook along the f-file to f7+ to give check!" }
    ],
    successMsg: "Rook sliding, blocking, and capture verified!"
  },
  "2.2": {
    mode: "find_squares",
    title: "Ex 2.2 — Knight Leaping (Find All 8 Squares)",
    fen: "8/8/8/3PPP2/3PNP2/3PPP2/8/8 w - - 0 1",
    prompt: "Even surrounded by 8 friendly pawns, the Knight on e4 leaps right over them! Click all 8 legal destination squares the Knight on e4 can reach.",
    targets: ["d6", "f6", "g5", "g3", "f2", "d2", "c3", "c5"],
    hint: "Move 2 squares orthogonally and 1 square perpendicularly from e4. Notice every target square is DARK (since e4 is light)!",
    successMsg: "All 8 Knight-leap squares verified — and every one alternates square color!"
  },
  "2.3": {
    mode: "play_line",
    title: "Ex 2.3 — Pawn Double Advance & Diagonal Capture",
    fen: "4k3/8/8/2p1p3/3P4/8/4P3/4K3 w - - 0 1",
    prompt: "Advance White's e2 pawn two squares to e4 (meeting Black's e5 pawn), then after Black plays Kf7, capture Black's c5 pawn diagonally with d4!",
    hint: "Move 1: e2→e4. Move 2: d4×c5.",
    steps: [
      { accept: "e2e4", reply: "e8f7", wrong: "Push the e2 pawn two squares to e4 from its starting rank." },
      { accept: "d4c5", note: "Now capture Black's c5 pawn diagonally (dxc5).", wrong: "Capture diagonally with the d4 pawn onto c5!" }
    ],
    successMsg: "Pawn double-advance and diagonal capture verified!"
  },
  "2.4": {
    mode: "play_line",
    title: "Ex 2.4 — Castling Legality (Queenside Past Attacked b1!)",
    fen: "1r2k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1",
    prompt: "Black's Rook on b8 attacks b1 (and suppose you want to test Queenside castling). Remember: only the ROOK crosses b1, not the King! Execute legal Queenside castling (O-O-O) by moving White's King from e1 to c1.",
    hint: "Drag or click White's King on e1 and move it two squares left to c1 — the a1 Rook jumps automatically to d1!",
    steps: [
      { accept: "e1c1", wrong: "Move White's King from e1 to c1 to execute legal Queenside castling (0-0-0)!" }
    ],
    successMsg: "Legal Queenside castling executed! An attacked b1 square does NOT prevent 0-0-0 (FIDE Art. 3.8.2)."
  },
  "2.5": {
    mode: "play_line",
    title: "Ex 2.5 — En Passant Capture in Passing",
    fen: "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1",
    prompt: "Black has just pushed d7-d5 beside your e5 pawn! Execute the en passant capture immediately before the one-turn window expires.",
    hint: "Select White's pawn on e5 and move it diagonally onto the empty d6 square — Black's d5 pawn disappears!",
    steps: [
      { accept: "e5d6", wrong: "Capture en passant by moving the e5 pawn diagonally onto d6!" }
    ],
    successMsg: "En passant capture (exd6 e.p.) executed accurately!"
  },
  "2.6": {
    mode: "play_line",
    title: "Ex 2.6 — Pawn Promotion & Underpromotion Fork",
    fen: "7k/4P1r1/8/8/8/8/8/4K3 w - - 0 1",
    prompt: "Advance White's e7 pawn to e8 and choose an UNDERPROMOTION to a Knight (e8=N) in the promotion picker (attacking Black's Rook on g7)!",
    hint: "Move e7 to e8 — a promotion picker will appear. Select the Knight (N) to execute e8=N attacking g7!",
    steps: [
      { accept: "e7e8n", wrong: "Push e7→e8 and pick the KNIGHT (N) in the promotion popup to practice underpromotion!" }
    ],
    successMsg: "Underpromotion to Knight (e8=N) verified! Remember Art. 3.7.3.4: you may choose Q, R, B, or N regardless of captured pieces."
  },

  // =========================================================================
  // LESSON 3: Touch-move, adjustments and completing the game
  // =========================================================================
  "3.1": {
    mode: "ruling_check",
    title: "Ex 3.1 — One-Hand Rule & J'adoube Adjustments",
    fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
    prompt: "Verify FIDE Article 4.1 & 4.2 physical handling laws.",
    hint: "Say 'J'adoube' / 'I adjust' BEFORE touching a piece, on your own turn only, and use one hand only.",
    questions: [
      {
        q: "Your Queen is slightly off-center on your turn. What must you do to straighten it without triggering touch-move?",
        options: [
          "Straighten it quickly and then say 'J'adoube'",
          "Announce 'J'adoube' or 'I adjust' FIRST, then adjust it with one hand",
          "Wait until your opponent's turn to adjust it"
        ],
        correct: 1,
        explain: "Correct! Under Art. 4.2.1 you must express your intention BEFORE touching the piece, and only when you have the move."
      },
      {
        q: "While capturing an enemy pawn, you pick up your piece with your right hand and remove the enemy pawn with your left hand. Under Art. 4.1 & 7.5.4, is this legal?",
        options: ["Yes, as long as you press the clock with one hand", "No — each move (including captures and castling) must be played with one hand only"],
        correct: 1,
        explain: "Correct! Using two hands for one move violates Art. 4.1 and is treated as an illegal move (Art. 7.5.4)."
      }
    ]
  },
  "3.2": {
    mode: "ruling_check",
    title: "Ex 3.2 — Touch-Move Scenarios (Art. 4.3–4.5)",
    fen: "r1bqkbnr/ppp2ppp/2n5/3p4/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4",
    prompt: "Test moves on the board if helpful, then rule on these two classic Article 4 touch-move situations.",
    hint: "Touching the Rook before the King forbids castling on that turn (Art. 4.4.3). Touching an opponent's piece forces capturing it if legal (Art. 4.3.2).",
    questions: [
      {
        q: "White intends to castle kingside (0-0) in this position, but accidentally touches the h1 Rook BEFORE touching the e1 King. What must White do (Art. 4.4.3)?",
        options: [
          "White may still castle 0-0 after apologizing",
          "White is forbidden from castling on this move and must make a legal move with the h1 Rook (Rg1 or Rf1)",
          "White loses the game immediately"
        ],
        correct: 1,
        explain: "Correct! Art. 4.4.3 forbids castling if the Rook is touched first; the player must make a legal Rook move instead."
      },
      {
        q: "In this same position, White deliberately touches Black's d5 pawn without saying 'J'adoube'. What must White do (Art. 4.3.2)?",
        options: [
          "Nothing, because it is the opponent's piece",
          "White must capture d5 (exd5 or Bxd5) because a legal capture is available",
          "White must move the e4 pawn forward to e5"
        ],
        correct: 1,
        explain: "Correct! Deliberately touching an opponent's piece requires capturing it if any legal capture exists (Art. 4.3.2)."
      }
    ]
  },
  "3.3": {
    mode: "ruling_check",
    title: "Ex 3.3 — 'Made' Move vs. 'Completed' Move",
    fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    prompt: "Distinguish FIDE Article 4.7 (when a move is 'made') from Article 6.2.1 (when a move is 'completed').",
    hint: "A move is MADE when the player's hand releases the piece on a legal square; COMPLETED when the clock is pressed.",
    questions: [
      {
        q: "White picks up Bc4, touches it onto b5 without letting go, then moves it to d3 and releases it there. Is Bd3 legal (Art. 4.7)?",
        options: [
          "No — touching a square forces you to leave it there",
          "Yes — a move is not 'made' until the player's hand leaves the piece on a legal square"
        ],
        correct: 1,
        explain: "Correct! You may place a touched piece on any of its legal squares until you release it (Art. 4.7)."
      },
      {
        q: "When is a move officially 'completed' in a game played with a chessclock (Art. 6.2.1)?",
        options: [
          "The instant the piece touches the square",
          "After the player makes the move on the board AND presses their chessclock (stopping their clock and starting the opponent's)",
          "Only after writing it on the scoresheet"
        ],
        correct: 1,
        explain: "Correct! Pressing the clock completes the move (except when a move ends the game immediately, such as checkmate)."
      }
    ]
  },
  "3.4": {
    mode: "ruling_check",
    title: "Ex 3.4 — Classify Check, Checkmate, Stalemate & Dead Position",
    fen: "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1",
    prompt: "Try moving Black's King on each live board below to verify the exact Article 5 game status!",
    hint: "Check = attacked with escape; Checkmate = attacked with 0 legal moves; Stalemate = NOT attacked with 0 legal moves; Dead Position = checkmate impossible by any legal sequence.",
    questions: [
      {
        fen: "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1",
        q: "Black to move: try moving Black's King on the board! What is the status of this position?",
        options: ["Checkmate (1-0)", "Stalemate (½-½ Draw)", "Check — Black can escape"],
        correct: 1,
        explain: "Correct! Black's King on h8 is NOT in check yet has zero legal moves -> immediate Stalemate draw (Art. 5.2.1)."
      },
      {
        fen: "4R1k1/5ppp/8/8/8/8/8/6K1 b - - 0 1",
        q: "Black to move: try moving Black's King or pawns on this board. What is the status?",
        options: ["Checkmate (1-0)", "Stalemate (½-½ Draw)", "Dead Position (½-½ Draw)"],
        correct: 0,
        explain: "Correct! Black's King is in check from Re8 and has zero legal escapes -> Checkmate (Art. 5.1.1)."
      },
      {
        fen: "4k3/8/8/8/8/8/8/2B1K3 w - - 0 1",
        q: "White has King + single Bishop vs. Black's bare King. What does FIDE Article 5.2.2 declare?",
        options: ["Play continues for 50 moves", "Immediate Draw — Dead Position (no series of legal moves can ever checkmate)"],
        correct: 1,
        explain: "Correct! K+B vs. K is a Dead Position and ends the game in an immediate draw (Art. 5.2.2)."
      }
    ]
  },
  "3.5": {
    mode: "ruling_check",
    title: "Ex 3.5 — Resignation & Draw Offer Procedure",
    fen: "r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7",
    prompt: "Verify the official FIDE Article 5.1.2 & 9.1.2 sequence for resigning or offering a draw.",
    hint: "Draw offer sequence: make move -> offer draw -> press clock -> record (=). Never offer a draw before making your move.",
    questions: [
      {
        q: "What is the exact proper sequence for offering a draw under FIDE Article 9.1.2.1?",
        options: [
          "Offer a draw -> wait for answer -> make your move",
          "Make your move on the board -> verbally offer a draw -> press your clock -> write (=) on scoresheet",
          "Press your clock -> write (=) -> offer a draw during your opponent's next turn"
        ],
        correct: 1,
        explain: "Correct! Make your move, offer the draw, press the clock, and record (=). Once spoken, a draw offer cannot be withdrawn."
      }
    ]
  },

  // =========================================================================
  // LESSON 4: Chessclocks, time controls and irregularities
  // =========================================================================
  "4.1": {
    mode: "sandbox",
    title: "Ex 4.1 — Operate a Live FIDE Increment Clock (90+30)",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    clockBase: 5400,
    clockInc: 30,
    minMoves: 4,
    prompt: "Click 'Start Clock', then play at least 4 half-moves (2 full moves) on the board and watch how each completed move adds the 30-second increment to the mover's clock!",
    hint: "Press 'Start Clock' and play e.g. 1. e4 e5 2. Nf3 Nc6 directly on the board.",
    successMsg: "Increment clock operation verified!"
  },
  "4.2": {
    mode: "ruling_check",
    title: "Ex 4.2 — Flag Falls & Article 6.9 Dead-Position Exception",
    fen: "4k3/8/8/8/8/8/8/3QK3 w - - 0 1",
    prompt: "White's flag has just fallen (`0:00`) in each live position below. Rule on the official FIDE Article 6.9 result!",
    hint: "Under Art. 6.9, if the opponent CANNOT checkmate by ANY series of legal moves (even cooperative terrible moves), a flag fall is a DRAW!",
    questions: [
      {
        fen: "4k3/8/8/8/8/8/8/3QK3 w - - 0 1",
        q: "White (K+Q) runs out of time against Black's BARE KING (Ke8). What is the official FIDE result?",
        options: ["Black wins on time (0-1)", "Draw (½-½) — Black cannot checkmate by any series of legal moves"],
        correct: 1,
        explain: "Correct! A bare King can never deliver checkmate, so Art. 6.9 awards a Draw (½-½)."
      },
      {
        fen: "4k1n1/8/8/8/8/8/7P/4K3 w - - 0 1",
        q: "Tricky FIDE test! White (K + h2 pawn) runs out of time against Black (K + Knight). Can Black checkmate White by SOME legal sequence (e.g. Kh1, h2 pawn, Kf2/Ng3#)?",
        options: ["Draw — a single Knight can never mate", "Black wins (0-1) — White's own pawn could self-block Kh1 allowing a legal Knight mate!"],
        correct: 1,
        explain: "Correct! Because a legal helpmate exists (White Kh1 + h2 blocked by own pawn, Black Kf2 + Ng3#), Art. 6.9 awards Black the win!"
      }
    ]
  },
  "4.3": {
    mode: "ruling_check",
    title: "Ex 4.3 — Default Time & Stopping the Clocks",
    fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
    prompt: "Verify FIDE Article 6.7 (Default time) and Article 6.11 (Stopping the clocks).",
    hint: "Either player may stop both clocks to summon the arbiter when an irregularity occurs (Art. 6.11.2).",
    questions: [
      {
        q: "During your game, the digital clock suddenly fails to add your 30-second increment. What should you do (Art. 6.11.2)?",
        options: [
          "Keep playing and report it after the game ends",
          "Stop BOTH clocks immediately and summon the arbiter",
          "Reset the clock yourself"
        ],
        correct: 1,
        explain: "Correct! Under Art. 6.11.2, stop both clocks and summon the arbiter so neither player loses time during adjudication."
      }
    ]
  },
  "4.4": {
    mode: "ruling_check",
    title: "Ex 4.4 — Wrong Initial Setup vs. Rotated Board vs. Displaced Pieces",
    fen: "rnbkqbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBKQBNR b KQkq - 0 1",
    prompt: "Look closely at the board above (Kings and Queens are swapped on d/e!). Apply FIDE Article 7.2 & 7.4.",
    hint: "Art. 7.2.1: wrong piece placement -> cancel & restart; Art. 7.2.2: rotated board -> transfer position to correct board; Art. 7.4: displaced pieces -> restore on offender's own time.",
    questions: [
      {
        q: "In the position shown above (Kings on d1/d8, Queens on e1/e8), the error is discovered after Move 1. What does FIDE Article 7.2.1 require?",
        options: [
          "Keep playing from the swapped position",
          "Cancel the game and play a brand new game from the correct initial position",
          "Swap the Kings and Queens in place and continue"
        ],
        correct: 1,
        explain: "Correct! Incorrect initial piece placement cancels the game and a new game is played (Art. 7.2.1)."
      },
      {
        q: "Suppose instead the pieces were right, but the board was rotated 90° (dark square on h1) and noticed on Move 8. What does Article 7.2.2 require?",
        options: [
          "Cancel and restart the game",
          "Continue the game, transferring the current position to a correctly oriented chessboard"
        ],
        correct: 1,
        explain: "Correct! Art. 7.2.2 transfers the existing position to a properly oriented board rather than restarting."
      }
    ]
  },
  "4.5": {
    mode: "ruling_check",
    title: "Ex 4.5 — Standard Chess Illegal Move Penalties (Art. 7.5)",
    fen: "r1bqk1nr/pppp1ppp/2n5/4p3/1b2P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 4 4",
    prompt: "Notice White's Knight on c3 is pinned to Ke1 by Black's Bb4 (try clicking Nc3 on the board — it has zero legal moves!). Rule on FIDE Article 7.5.5.",
    hint: "Standard chess: 1st completed illegal move = +2 minutes to opponent & restore position; 2nd completed illegal move = game lost (unless opponent cannot checkmate).",
    questions: [
      {
        q: "In a Standard game, White illegally moves the pinned Nc3 to d5 and presses the clock (1st illegal move of the game). What is the penalty (Art. 7.5.5)?",
        options: [
          "White loses immediately",
          "Position is restored and the arbiter adds 2 extra minutes to Black's clock",
          "Position is restored and the arbiter adds 1 extra minute to Black's clock"
        ],
        correct: 1,
        explain: "Correct! Standard chess awards 2 minutes on the 1st completed illegal move (1 minute is Rapid, Appendix A)."
      },
      {
        q: "Later in the same Standard game, White completes a SECOND illegal move (and Black still has mating material). What does the arbiter declare (Art. 7.5.5)?",
        options: [
          "Another 2-minute bonus for Black",
          "The game is declared LOST by White (0-1)"
        ],
        correct: 1,
        explain: "Correct! A 2nd completed illegal move by the same player forfeits the game (unless the opponent has no legal checkmating sequence)."
      }
    ]
  },

  // =========================================================================
  // LESSON 5: Drawn games, scoring, conduct and arbiter rules
  // =========================================================================
  "5.1": {
    mode: "ruling_check",
    title: "Ex 5.1 — Draw Offers & Sofia Rules (Art. 9.1)",
    fen: "r1bq1rk1/ppp2ppp/2n2n2/2bp4/2B1P3/2N2N2/PPP2PPP/R1BQ1RK1 w - - 0 7",
    prompt: "Verify FIDE Article 9.1 rules governing draw offers and tournament draw restrictions.",
    hint: "Draw offers cannot carry conditions (Art. 9.1.2.1); tournament regulations may restrict draw agreements before a set move (Art. 9.1.1).",
    questions: [
      {
        q: "White makes a move, says 'I offer a draw if you promise not to play ...d4', and presses the clock. Is a conditional draw offer valid under Art. 9.1.2.1?",
        options: ["Yes, if Black agrees", "No — no conditions may be attached to a draw offer"],
        correct: 1,
        explain: "Correct! Draw offers must be unconditional (Art. 9.1.2.1)."
      }
    ]
  },
  "5.2": {
    mode: "ruling_check",
    title: "Ex 5.2 — Threefold vs. Fivefold Repetition & Position Identity",
    fen: "7k/6q1/8/6Q1/8/8/8/6K1 w - - 0 1",
    prompt: "You can test repeating checks on the board (Qh5+ Kg8 Qg5+ Kh8), then answer these two FIDE Article 9.2 / 9.6.1 checks.",
    hint: "Two positions are identical ONLY if piece placement, side to move, castling rights, AND en passant legality all match! Claiming 3-fold requires writing the move down without playing it first.",
    questions: [
      {
        q: "White's next move will create the exact same position for the 3rd time. What is the correct Article 9.2.1 claim procedure?",
        options: [
          "Play the move on the board, press the clock, then call the arbiter",
          "Write the move on your scoresheet WITHOUT playing it on the board, stop the clocks, and claim the draw to the arbiter"
        ],
        correct: 1,
        explain: "Correct! Write the claiming move on the scoresheet without making it on the board, stop the clocks, and summon the arbiter."
      },
      {
        q: "Position X occurs three times with the same pieces and side to move — EXCEPT on occurrence #1 White had a legal en passant capture that expired before #2 and #3. Is this a valid Threefold Repetition (Art. 9.2.2)?",
        options: [
          "Yes — the board looks identical",
          "No — differing en passant (or castling) rights mean occurrence #1 is NOT the same position"
        ],
        correct: 1,
        explain: "Correct! Under Art. 9.2.2, identical possible moves (castling rights and legal en passant) are required for two positions to be the same."
      }
    ]
  },
  "5.3": {
    mode: "ruling_check",
    title: "Ex 5.3 — 50-Move Rule vs. 75-Move Mandatory Draw",
    fen: "8/8/4k3/8/4K3/8/4B3/6N1 w - - 98 80",
    prompt: "Notice the FEN halfmove clock is at 98 plies (49 full moves with no pawn move or capture!). Play moves on the board to watch the FEN halfmove counter reach 100, then answer.",
    hint: "50 full moves = 100 half-moves (plies) -> player may CLAIM draw (Art. 9.3). 75 full moves = 150 plies -> arbiter MUST declare draw automatically unless 75th move is checkmate (Art. 9.6.2).",
    questions: [
      {
        q: "How many consecutive half-moves (plies) without any pawn move or capture trigger a player's right to CLAIM a draw under Article 9.3?",
        input: true, placeholder: "Enter half-moves (plies)", answer: ["100"],
        explain: "Correct! 50 consecutive moves by EACH player = 100 half-moves (plies)."
      },
      {
        q: "If neither player claims at 50 moves and play reaches 75 consecutive moves by each player (150 plies) with no pawn move or capture — and the 75th move is NOT checkmate — what happens (Art. 9.6.2)?",
        options: [
          "Play continues until someone claims",
          "The game is automatically drawn by arbiter intervention"
        ],
        correct: 1,
        explain: "Correct! The 75-move rule (Art. 9.6.2) is an automatic mandatory draw unless the final move delivers checkmate."
      }
    ]
  },
  "5.4": {
    mode: "ruling_check",
    title: "Ex 5.4 — Scoring, Conduct & Zero-Phone Fair Play (Art. 10–11)",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    prompt: "Verify FIDE Article 10 scoring and Article 11.3.2 electronic-device sanctions.",
    hint: "Default scoring: 1 / 0.5 / 0. Bringing a mobile phone on your person into the playing venue results in immediate loss of the game.",
    questions: [
      {
        q: "During a rated FIDE game, a player's mobile phone is discovered switched OFF inside their trouser pocket (without prior arbiter/regulation permission). What is the standard penalty under Article 11.3.2?",
        options: [
          "A verbal warning only, since it was switched off",
          "Loss of the game (forfeit) — the opponent wins",
          "A 2-minute time deduction"
        ],
        correct: 1,
        explain: "Correct! Under Art. 11.3.2.1, carrying an electronic communication device on your person in the playing venue forfeits the game."
      }
    ]
  },
  "5.5": {
    mode: "ruling_check",
    title: "Ex 5.5 — Role of the Arbiter & Penalty Escalation (Art. 12)",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    prompt: "Check spectator interference and arbiter powers under FIDE Article 12.",
    hint: "Spectators may NEVER speak about or interfere in a game (Art. 12.7). Art. 12.9 lists 8 penalties from warning up to expulsion.",
    questions: [
      {
        q: "A spectator notices an illegal move on Board 4 that neither player spotted. What may the spectator do under Article 12.7?",
        options: [
          "Politely point out the illegal move to both players",
          "Remain completely silent and not interfere in the game in any way"
        ],
        correct: 1,
        explain: "Correct! Under Art. 12.7, spectators and players in other games are strictly forbidden to speak about or interfere in a game."
      }
    ]
  },

  // =========================================================================
  // LESSON 6: Rapid, Blitz, Chess960 and special guidelines
  // =========================================================================
  "6.1": {
    mode: "ruling_check",
    title: "Ex 6.1 — Rapid vs. Blitz Classification & 2023 Penalty",
    fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
    prompt: "Apply FIDE's formula (Base Minutes + 60 × Increment) and the 2023 Appendix A update.",
    hint: "Blitz: ≤ 10 min; Rapid: > 10 and < 60 min; Standard: ≥ 60 min. In 2023 Laws, Rapid 1st illegal move penalty is 1 minute.",
    questions: [
      {
        q: "How is a `15 minutes + 10 seconds/move` time control classified under FIDE Appendices A & B? (15 + 60×10s = 25 min)",
        options: ["Blitz", "Rapid", "Standard (Classical)"],
        correct: 1,
        explain: "Correct! 25 minutes falls strictly between 10 and 60 minutes -> Rapid chess."
      },
      {
        q: "Under the 2023 FIDE Laws of Chess (Appendix A.4.2 / A.5.2), how much extra time is awarded to the opponent for a player's FIRST completed illegal move in Rapid chess?",
        input: true, placeholder: "e.g. 1 minute", answer: ["1", "1 min", "1 minute"],
        explain: "Correct! The 2023 Laws reduced the Rapid 1st illegal-move penalty from 2 minutes to 1 minute."
      }
    ]
  },
  "6.2": {
    mode: "ruling_check",
    title: "Ex 6.2 — Blitz Rules & Both-Flags-Fallen Draw",
    fen: "6k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1",
    prompt: "Verify FIDE Appendix B (Blitz) flag-fall and illegal-move claim timing.",
    hint: "Under Appendix A.5.3 / B.4, if BOTH flags have fallen and it cannot be established which fell first, the game is a draw.",
    questions: [
      {
        q: "In a Blitz game (`5+0`, inadequate supervision), White plays an illegal move, presses the clock, and Black fails to notice and plays a legal reply move. Can Black claim the illegal move afterwards?",
        options: [
          "Yes, at any point later in the game",
          "No — once the opponent makes a move, an unspotted illegal move cannot be corrected (unless both Kings are in check or a pawn sits on the last rank)"
        ],
        correct: 1,
        explain: "Correct! Under Appendix A.5.2 / A.5.4, once the opponent plays a move the illegal move stands (except dual checks or unpromoted last-rank pawns)."
      }
    ]
  },
  "6.3": {
    mode: "setup_board",
    title: "Ex 6.3 — Build a Legal Chess960 (Fischer Random) Back Rank!",
    fen: "8/pppppppp/8/8/8/8/PPPPPPPP/8 w - - 0 1",
    setupRule: "chess960",
    palette: ["K", "Q", "R", "B", "N"],
    lockRanks: [0, 1, 2, 3, 4, 5, 6],
    prompt: "Place White's 8 back-rank pieces (1K, 1Q, 2R, 2B, 2N) on Rank 1 (a1–h1) obeying BOTH FIDE Guidelines II.2 rules: Bishops on opposite square colors, and King strictly between both Rooks. Click 'Verify Chess960 Array'!",
    hint: "Example: B on a1 (dark), B on b1 (light), Q on c1, N on d1, N on e1, R on f1, K on g1, R on h1 (Position #000) — or invent any of the 960 valid setups!",
    successMsg: "Valid Chess960 starting array verified!"
  },
  "6.4": {
    mode: "ruling_check",
    title: "Ex 6.4 — Visually Disabled Play & Adjourned Sealed Moves",
    fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQ1RK1 w kq - 6 5",
    prompt: "Verify FIDE Appendix D (Blind/Visually Disabled players) and Guidelines I (Adjourned Games).",
    hint: "Blind players announce every move aloud and use pegged tactile boards; an illegal sealed move forfeits the adjourned game (Guidelines I.5).",
    questions: [
      {
        q: "In an adjourned game (Guidelines I.5), the envelope is opened at resumption and the sealed move is discovered to be ILLEGAL. What is the ruling?",
        options: [
          "The player gets a 2-minute penalty and plays a different move",
          "The player who sealed the illegal move immediately LOSES the game"
        ],
        correct: 1,
        explain: "Correct! Sealing an illegal move loses the game immediately under Guidelines I.5."
      }
    ]
  },
  "6.5": {
    mode: "ruling_check",
    title: "Ex 6.5 — Quickplay Finishes Without Increment (Guidelines III)",
    fen: "8/8/4k3/4p3/4P3/3R4/4K3/3r4 w - - 0 60",
    prompt: "Verify FIDE Guidelines III rules for games played without increment.",
    hint: "Guidelines III applies when there is NO increment and the claiming player has less than 2 minutes remaining.",
    questions: [
      {
        q: "In a non-increment Quickplay Finish, how much remaining time triggers a player's right to summon the arbiter for a Guidelines III draw claim?",
        input: true, placeholder: "e.g. 2 minutes", answer: ["2", "2 min", "2 minutes", "less than 2 minutes", "< 2 minutes"],
        explain: "Correct! Guidelines III.4 / III.5 applies when the player on move has less than 2 minutes left."
      }
    ]
  },

  // =========================================================================
  // LESSON 7: Scoresheets and Standard Algebraic Notation
  // =========================================================================
  "7.1": {
    mode: "ruling_check",
    title: "Ex 7.1 — Write Standard Algebraic Notation From the Board",
    fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R b KQkq - 0 4",
    prompt: "Play moves on the board if helpful, then write the exact FIDE SAN notation for each move described.",
    hint: "Pawn captures use origin file + x + destination (exd4). Piece captures use Piece + x + destination (Bxd2+).",
    questions: [
      {
        fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2BPP3/2P2N2/PP3PPP/RNBQK2R b KQkq - 0 5",
        q: "Black's e5 pawn captures White's d4 pawn. Write this move in exact FIDE SAN:",
        input: true, placeholder: "e.g. exd4", answer: ["exd4"],
        explain: "Correct! Pawn captures write origin file + x + target square: exd4."
      },
      {
        fen: "r1bqk2r/pppp1ppp/2n2n2/4p3/1bBPP3/2P2N2/PP1B1PPP/RN1QK2R b KQkq - 2 6",
        q: "Black's Bishop on b4 captures White's Bishop on d2, giving check to White's King on e1. Write the exact SAN including check:",
        input: true, placeholder: "e.g. Bxd2+", answer: ["Bxd2+"], caseSensitive: true,
        explain: "Correct! Bishop captures on d2 with check = Bxd2+."
      }
    ]
  },
  "7.2": {
    mode: "ruling_check",
    title: "Ex 7.2 — Master All Three SAN Disambiguation Rules",
    fen: "4k3/8/8/8/8/8/8/R3KR2 w - - 0 1",
    prompt: "Try moving the Rooks on the board to see how the move list disambiguates them, then type the exact SAN for each disambiguation case!",
    hint: "Order of preference: 1) File (Rad1), 2) Rank (R1a4), 3) Full square (Qa1e5). Never disambiguate if the second piece is pinned!",
    questions: [
      {
        fen: "4k3/8/8/8/8/8/8/R4RK1 w - - 0 1",
        q: "Both White Rooks (a1 and f1) can move to d1. Write the exact SAN for moving the a1 Rook to d1:",
        input: true, placeholder: "e.g. Rad1", answer: ["Rad1"], caseSensitive: true,
        explain: "Correct! Both share rank 1, so disambiguate by file: Rad1."
      },
      {
        fen: "R3k3/8/8/8/8/8/8/R5K1 w - - 0 1",
        q: "Both White Rooks (a1 and a8) share the a-file and can move to a4. Write the exact SAN for moving the a1 Rook to a4:",
        input: true, placeholder: "e.g. R1a4", answer: ["R1a4"], caseSensitive: true,
        explain: "Correct! Both share file a, so disambiguate by rank: R1a4."
      },
      {
        fen: "4k3/8/8/Q7/8/8/8/Q3Q1K1 w - - 0 1",
        q: "Three White Queens (a1, a5, e1) can ALL reach e5! Write the exact SAN for moving the a1 Queen to e5:",
        input: true, placeholder: "e.g. Qa1e5", answer: ["Qa1e5"], caseSensitive: true,
        explain: "Correct! Neither file nor rank alone is unique, so full-square disambiguation (Qa1e5) is required!"
      }
    ]
  },
  "7.3": {
    mode: "ruling_check",
    title: "Ex 7.3 — Special Notation Symbols (Castling, Promotion, Checkmate)",
    fen: "3rk3/4P3/8/8/8/8/8/4K3 w - - 0 1",
    prompt: "Try playing exd8=Q# on the board above to watch the live SAN readout, then enter the requested symbols!",
    hint: "FIDE Appendix C uses 0-0 / 0-0-0 (PGN uses O-O / O-O-O), =N for Knight promotion, # for checkmate, (=) for draw offer.",
    questions: [
      {
        q: "White's e7 pawn captures Black's Rook on d8 and promotes to a Queen with checkmate (play it on the board!). Write the exact SAN:",
        input: true, placeholder: "e.g. exd8=Q#", answer: ["exd8=Q#", "exd8Q#"], caseSensitive: true,
        explain: "Correct! Capture + destination + promotion + checkmate = exd8=Q#."
      },
      {
        q: "Write the official FIDE Appendix C notation for Queenside Castling (using zeros):",
        input: true, placeholder: "e.g. 0-0-0", answer: ["0-0-0", "O-O-O"],
        explain: "Correct! FIDE scoresheets use 0-0-0 (and PGN files use capital O-O-O)."
      }
    ]
  },
  "7.4": {
    mode: "play_line",
    title: "Ex 7.4 — Replay the Climax of Morphy's Opera Game From SAN!",
    fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16",
    prompt: "Replay the famous closing SAN sequence of Morphy's Opera Game directly on the board: 16. Qb8+ Nxb8 17. Rd8#!",
    hint: "Move 1: drag White's Queen from b3 to b8 (Qb8+). After Black automatically plays Nxb8, slide Rd1 to d8 (Rd8#)!",
    steps: [
      { accept: "b3b8", reply: "d7b8", wrong: "Play 16. Qb8+ by moving the b3 Queen to b8!" },
      { accept: "d1d8", note: "Black replied 16...Nxb8. Now play 17. Rd8#!", wrong: "Slide the d1 Rook to d8 for 17. Rd8#!" }
    ],
    successMsg: "Morphy's Opera Game finish (16.Qb8+ Nxb8 17.Rd8#) replayed cleanly on the board!"
  },
  "7.5": {
    mode: "ruling_check",
    title: "Ex 7.5 — FIDE Article 8 Scoresheet Obligations",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    prompt: "Verify the under-5-minute scoresheet exception and recording rules under FIDE Article 8.",
    hint: "Art. 8.4 excuses recording only when a player has < 5 minutes left AND does NOT receive ≥ 30 seconds increment per move.",
    questions: [
      {
        q: "In a `90 min + 30 sec/move` Standard game, White drops down to 3 minutes on the clock. May White stop recording moves under Article 8.4?",
        options: [
          "Yes — under 5 minutes always excuses move recording",
          "No — because White receives an increment of at least 30 seconds per move, recording remains MANDATORY!"
        ],
        correct: 1,
        explain: "Correct! With a ≥ 30-second increment, Article 8.4 never excuses move recording, even with 10 seconds left!"
      }
    ]
  },

  // =========================================================================
  // LESSON 8: PGN archives and FEN position strings
  // =========================================================================
  "8.1": {
    mode: "ruling_check",
    title: "Ex 8.1 — PGN Seven Tag Roster (STR) Verification",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    prompt: "Verify Steven Edwards' canonical PGN Seven Tag Roster rules (§8.1.1).",
    hint: "Exact STR order: Event, Site, Date, Round, White, Black, Result. Date uses YYYY.MM.DD; Result is 1-0, 0-1, 1/2-1/2, or *.",
    questions: [
      {
        q: "Which of these lists the PGN Seven Tag Roster in its EXACT mandatory export order?",
        options: [
          "White, Black, Event, Site, Date, Round, Result",
          "Event, Site, Date, Round, White, Black, Result",
          "Event, Date, Site, Round, White, Black, ECO"
        ],
        correct: 1,
        explain: "Correct! Event, Site, Date, Round, White, Black, Result is the strict STR export order."
      },
      {
        q: "What is the official PGN Result token for a drawn game?",
        input: true, placeholder: "e.g. 1/2-1/2", answer: ["1/2-1/2"],
        explain: "Correct! PGN uses ASCII 1/2-1/2 (not Unicode ½-½)."
      }
    ]
  },
  "8.2": {
    mode: "ruling_check",
    title: "Ex 8.2 — PGN Castling, Comments, RAV & NAGs",
    fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    prompt: "Play 4. O-O on the board to see PGN export SAN in the Moves bar, then check PGN §8.2 & §10 syntax.",
    hint: "PGN uses capital letter O (O-O / O-O-O), {braces} for comments, (parens) for variations, and $3 for brilliant (!!).",
    questions: [
      {
        q: "Which Numeric Annotation Glyph (NAG) represents a brilliant move (`!!`) in PGN Section 10?",
        input: true, placeholder: "e.g. $3", answer: ["$3", "3"],
        explain: "Correct! $1 = !, $2 = ?, $3 = !!, $4 = ??, $5 = !?, $6 = ?!."
      },
      {
        q: "In valid PGN export format, how must Kingside Castling be written?",
        input: true, placeholder: "O-O or 0-0?", answer: ["O-O"], caseSensitive: true,
        explain: "Correct! PGN export strictly uses capital letter O (O-O), unlike FIDE scoresheets (0-0)."
      }
    ]
  },
  "8.3": {
    mode: "ruling_check",
    title: "Ex 8.3 — Encode a Live Position Into 6-Field FEN",
    fen: "rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
    prompt: "Inspect the Sicilian position (`1.e4 c5 2.Nf3`) on the board and verify the exact FEN fields (try not to peek at the FEN bar until you test your mental answer!).",
    hint: "Rank 8 down to 1; uppercase = White, lowercase = Black; active color = b; castling = KQkq; ep = -; halfmove = 1; fullmove = 2.",
    questions: [
      {
        q: "Write ONLY Field 1's rank 5 string (where Black's c5 pawn sits alone on rank 5):",
        input: true, placeholder: "e.g. 2p5", answer: ["2p5"], caseSensitive: true,
        explain: "Correct! Two empty squares (a5,b5) + Black pawn (p) + five empty squares (d5–h5) = 2p5."
      },
      {
        q: "Write the last 5 fields of this FEN (active color, castling, en passant, halfmove clock, fullmove number):",
        input: true, placeholder: "e.g. b KQkq - 1 2", answer: ["b KQkq - 1 2"], caseSensitive: true,
        explain: "Correct! Black to move (b), all castling intact (KQkq), no ep (-), 1 ply since 1...c5 (1), and fullmove 2."
      }
    ]
  },
  "8.4": {
    mode: "setup_board",
    title: "Ex 8.4 — Decode a FEN String Directly Onto the Board!",
    fen: "8/8/8/8/8/8/8/8 w - - 0 1",
    targetFen: "4k3/8/8/2p5/4P3/5N2/8/4K3 w - - 0 1",
    palette: ["K", "N", "P", "k", "p"],
    prompt: "Decode this exact FEN onto the empty board by selecting pieces from the tray and clicking squares: `4k3/8/8/2p5/4P3/5N2/8/4K3` — then click 'Check Board Setup'!",
    hint: "Rank 8: k on e8. Rank 5: p on c5. Rank 4: P on e4. Rank 3: N on f3. Rank 1: K on e1.",
    successMsg: "FEN decoded 100% accurately onto the board!"
  },
  "8.5": {
    mode: "ruling_check",
    title: "Ex 8.5 — Custom Starting Positions in PGN (SetUp + FEN)",
    fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16",
    prompt: "Verify the two mandatory PGN §9.7 supplemental tags for starting a game or puzzle from a custom position.",
    hint: "PGN §9.7 requires both [SetUp \"1\"] and [FEN \"...\"] whenever a game does not begin from the standard starting array.",
    questions: [
      {
        q: "Which TWO supplemental PGN tag names are required together when recording a puzzle starting from a custom position?",
        options: [
          "Custom and Board",
          "SetUp and FEN",
          "Position and StartMove"
        ],
        correct: 1,
        explain: "Correct! [SetUp \"1\"] and [FEN \"...\"] are required together under PGN §9.7."
      }
    ]
  },

  // =========================================================================
  // LESSON 9: Equipment standards, tactics, openings and endgames
  // =========================================================================
  "9.1": {
    mode: "ruling_check",
    title: "Ex 9.1 — 2026 FIDE Non-Electronic Equipment Standards",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    prompt: "Verify key measurements from the 2026 FIDE Standards for Chess Equipment without Electronic Components.",
    hint: "Board squares: 5–6 cm (4 pawns fit on one square). King height: 9.5 cm (±10%). Base diameter: 40%–50% of height.",
    questions: [
      {
        q: "What is the official FIDE tournament King height (with ±10% tolerance) in centimeters?",
        input: true, placeholder: "e.g. 9.5", answer: ["9.5", "9.5 cm", "9.5cm"],
        explain: "Correct! Official FIDE Staunton King height is 9.5 cm (Section 6.3)."
      },
      {
        q: "According to Section 3.3.2, how many pawns must fit comfortably on a single square of a FIDE-compliant board (5–6 cm squares)?",
        input: true, placeholder: "Number of pawns", answer: ["4", "four"],
        explain: "Correct! Four pawns must fit comfortably on one square."
      }
    ]
  },
  "9.2": {
    mode: "play_line",
    title: "Ex 9.2 — Interactive Mate-in-1 & Mate-in-2 Drill (Anastasia Sac)",
    fen: "r6k/3pNppp/8/3R4/8/3Q4/8/6K1 w - - 0 1",
    prompt: "Prove your puzzle calculation on the board! White to move: execute the unique forced Mate in 2 (Anastasia's Queen Sacrifice).",
    hint: "White's Knight on e7 seals g8 and g6. Sacrifice the Queen on h7 to blast open the h-file for the Rook!",
    solutionText: "1. Qxh7+! Kxh7 2. Rh5#",
    steps: [
      { accept: "d3h7", reply: "h8h7", wrong: "Look for a forcing Queen sacrifice on h7 that forces Black's King onto the open h-file!" },
      { accept: "d5h5", note: "Black was forced to play 1...Kxh7. Now deliver checkmate on the h-file!", wrong: "Swing the d5 Rook over to h5 for checkmate (Rh5#)!" }
    ],
    successMsg: "Checkmate! 1. Qxh7+! Kxh7 2. Rh5# verified!"
  },
  "9.3": {
    mode: "play_line",
    title: "Ex 9.3 — Execute a Royal Knight Fork & Win the Queen",
    fen: "q3k3/8/8/1N6/8/8/8/4K3 w - - 0 1",
    prompt: "Find White's Royal Knight Fork attacking BOTH Black's King and Queen simultaneously, then capture the Queen!",
    hint: "Jump the b5 Knight to c7+, forking the King on e8 and the Queen on a8!",
    solutionText: "1. Nc7+ Kd8 2. Nxa8",
    steps: [
      { accept: "b5c7", reply: "e8d8", wrong: "Find the Knight square that checks Ke8 AND attacks Qa8 simultaneously!" },
      { accept: "c7a8", note: "Black moved the King out of check. Capture Black's Queen!", wrong: "Capture the undefended Black Queen on a8 (Nxa8)!" }
    ],
    successMsg: "Royal Fork executed — Black's Queen won cleanly!"
  },
  "9.4": {
    mode: "play_line",
    title: "Ex 9.4 — Refute Scholar's Mate Cleanly as Black!",
    fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
    flip: true,
    prompt: "You are playing BLACK! White threatens 4. Qxf7#. Block the mate cleanly while attacking White's Queen, then defend f7 again when White renews the threat with 4. Qf3!",
    hint: "Move 1: push g7-g6! Move 2: after 4. Qf3, develop your Knight to f6 (4...Nf6)!",
    solutionText: "3...g6! 4. Qf3 Nf6!",
    steps: [
      { accept: "g7g6", reply: "h5f3", wrong: "Push g7-g6 to block the Queen's path to f7 and attack her with tempo (don't play Nf6?? — that allows Qxf7#!).", traps: { "g8f6": "Careful! 3...Nf6?? allows 4. Qxf7# immediately! Block with g7-g6 first." } },
      { accept: "g8f6", note: "White retreated to f3 renewing Qxf7#! Develop a piece that blocks the f-file cleanly.", wrong: "Develop your g8 Knight to f6 (4...Nf6) to shut down Qxf7# permanently!" }
    ],
    successMsg: "Scholar's Mate refuted like a club master (3...g6! 4. Qf3 Nf6!)!"
  },
  "9.5": {
    mode: "play_line",
    title: "Ex 9.5 — King & Pawn Endgame: Seize Key Squares!",
    fen: "8/8/3k4/8/4K3/4P3/8/8 w - - 1 2",
    prompt: "Black just stepped to d6, giving up the opposition! Play White's winning outflanking move to seize the f5 key square, then take Direct Opposition on e5!",
    hint: "Black just stepped to d6, abandoning f5. March White's King diagonally forward onto the key square f5 (Kf5)!",
    solutionText: "2. Kf5! Ke7 3. Ke5!",
    steps: [
      { accept: "e4f5", reply: "d6e7", wrong: "Outflank Black's King! Step onto the key square f5 (Kf5) — pushing e4 too early lets Black hold the draw!" },
      { accept: "f5e5", note: "Black retreated to e7 to block. Take Direct Opposition on e5 (Ke5)!", wrong: "Play Ke5 to seize Direct Opposition directly in front of Black's King!" }
    ],
    successMsg: "Key square f5 seized and Direct Opposition taken — White's pawn now promotes by force!"
  },

  // =========================================================================
  // LESSON 10: FIDE Elo ratings and international titles
  // =========================================================================
  "10.1": {
    mode: "ruling_check",
    title: "Ex 10.1 — FIDE K-Factors & 1400 Rating Floor (2024)",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    prompt: "Verify FIDE B.02 (March 2024) K-factors and rating floor.",
    hint: "K=40 (<30 games or under age 18 & <2300); K=20 (established <2400); K=10 (ever reached 2400+). Floor = 1400.",
    questions: [
      {
        q: "A 34-year-old player once reached a published rating of 2415, and is now rated 2385. What is their FIDE K-factor?",
        input: true, placeholder: "40, 20, or 10?", answer: ["10"],
        explain: "Correct! Once a player reaches 2400, K stays 10 for life even if their rating later drops below 2400."
      },
      {
        q: "Under the 1 March 2024 FIDE Rating Regulations, what is the minimum published FIDE rating floor?",
        input: true, placeholder: "e.g. 1400", answer: ["1400"],
        explain: "Correct! Effective 1 March 2024, the FIDE rating floor was raised from 1000 to 1400."
      }
    ]
  },
  "10.2": {
    mode: "ruling_check",
    title: "Ex 10.2 — FIDE Elo Rating Change Calculation (Table 8.1.2)",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    prompt: "A 1700-rated adult player (K = 20) scores 2.5/3 against opponents rated 1800 (PD=0.36), 1700 (PD=0.50), and 1600 (PD=0.64).",
    hint: "Expected score = 0.36 + 0.50 + 0.64 = 1.50. Delta R = 2.50 - 1.50 = +1.00. Multiply by K = 20!",
    questions: [
      {
        q: "What is the player's new FIDE rating after this tournament? (1700 + Delta R × 20)",
        input: true, placeholder: "Enter new rating", answer: ["1720"],
        explain: "Correct! (2.50 - 1.50) × 20 = +20 points -> 1720."
      }
    ]
  },
  "10.3": {
    mode: "ruling_check",
    title: "Ex 10.3 — Initial FIDE Rating (Ru) Under 2024 Rules",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    prompt: "Verify the 2024 FIDE Section 8.2 initial rating calculation (`Ru = Ra + dp`).",
    hint: "Section 8.2.2 adds 2 hypothetical 1800 opponents with draws; Section 8.2.3 caps maximum initial rating at 2200.",
    questions: [
      {
        q: "Under FIDE B.02 Section 8.2.2, how many hypothetical 1800-rated opponents (scored as draws) are added when computing an unrated player's initial rating?",
        input: true, placeholder: "Number of opponents", answer: ["2", "two"],
        explain: "Correct! Two hypothetical 1800-rated draws are added to compute Ra and percentage score p."
      },
      {
        q: "What is the maximum initial FIDE rating (Ru) allowed under Section 8.2.3?",
        input: true, placeholder: "e.g. 2200", answer: ["2200"],
        explain: "Correct! The maximum initial published FIDE rating is capped at 2200."
      }
    ]
  },
  "10.4": {
    mode: "ruling_check",
    title: "Ex 10.4 — FIDE GM, IM, FM, CM Title Thresholds (B.01)",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    prompt: "Verify official FIDE International Title rating thresholds and norm criteria (FIDE B.01, 2024).",
    hint: "Open rating floors: GM 2500, IM 2400, FM 2300, CM 2200. GM norms require ≥ 2600 performance across ≥ 27 games.",
    questions: [
      {
        q: "What minimum Standard FIDE rating is required for the Grandmaster (GM) title?",
        input: true, placeholder: "e.g. 2500", answer: ["2500"],
        explain: "Correct! GM requires a published (or live) rating of at least 2500 plus qualifying 2600+ norms over ≥ 27 games."
      },
      {
        q: "Which of these FIDE Open titles can be earned by reaching its rating threshold (+ 30 rated games) WITHOUT needing title norms?",
        options: ["Grandmaster (GM) and International Master (IM)", "FIDE Master (FM — 2300) and Candidate Master (CM — 2200)"],
        correct: 1,
        explain: "Correct! FM (2300) and CM (2200) (plus WFM 2100 and WCM 2000) are rating-based titles requiring ≥ 30 rated games."
      }
    ]
  },

  // =========================================================================
  // LESSON 11: Solving famous chess puzzles (Interactive Playable Boards!)
  // =========================================================================
  "11.1": {
    mode: "play_line",
    title: "Ex 11.1 — Play Légal's Mate (Paris, 1750) Live!",
    fen: "rn1qkbnr/ppp2ppp/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5",
    prompt: "White to move! Ignore the pin on your Queen and execute Sire de Légal's immortal 3-move Queen sacrifice live on the board!",
    hint: "Move 1: Nxe5! (offering the d1 Queen!). After 1...Bxd1, play 2. Bxf7+ Ke7 3. Nd5#!",
    solutionText: "1. Nxe5! Bxd1 2. Bxf7+ Ke7 3. Nd5#",
    steps: [
      { accept: "f3e5", reply: "g4d1", wrong: "Ignore the pin on Qd1! Capture Black's e5 pawn with your f3 Knight (Nxe5!)." },
      { accept: "c4f7", reply: "e8e7", note: "Black took the bait (1...Bxd1)! Now hit the weak f7 square with check!", wrong: "Capture f7 with your Bishop (2. Bxf7+)!" },
      { accept: "c3d5", note: "Black's King is forced to e7. Deliver checkmate with your remaining Knight!", wrong: "Jump the c3 Knight to d5 for checkmate (3. Nd5#)!" }
    ],
    successMsg: "Checkmate! Légal's Mate (1750) executed cleanly!"
  },
  "11.2": {
    mode: "play_line",
    title: "Ex 11.2 — Play Philidor's Legacy Smothered Mate (1777)!",
    fen: "5r1k/6pp/8/4N3/8/1Q6/6PP/6K1 w - - 0 1",
    prompt: "White to move! Execute the classic 4-move Philidor's Legacy Smothered Mate sequence (Knight check -> Double Check -> Queen sacrifice -> Smothered Mate!).",
    hint: "1. Nf7+ Kg8 2. Nh6+ (double check!) Kh8 3. Qg8+! Rxg8 4. Nf7#!",
    solutionText: "1. Nf7+ Kg8 2. Nh6+ Kh8 3. Qg8+! Rxg8 4. Nf7#",
    steps: [
      { accept: "e5f7", reply: "h8g8", wrong: "Start by checking with the Knight on f7 (1. Nf7+)!" },
      { accept: "f7h6", reply: "g8h8", note: "Unleash a DOUBLE CHECK with the Knight to force the King back into the corner!", wrong: "Jump the f7 Knight to h6+ — double check from both Knight and Qb3!" },
      { accept: "b3g8", reply: "f8g8", note: "Now sacrifice the Queen right next to Black's King so the Rook must smother it!", wrong: "Sacrifice the Queen on g8 (3. Qg8+!) — Black's King cannot take because Nh6 defends g8!" },
      { accept: "h6f7", note: "Black played 3...Rxg8, sealing its own King in! Deliver Smothered Mate!", wrong: "Jump the h6 Knight back to f7 for Smothered Mate (4. Nf7#)!" }
    ],
    successMsg: "Philidor's Legacy Smothered Mate executed to perfection!"
  },
  "11.3": {
    mode: "play_line",
    title: "Ex 11.3 — Solve Morphy's Quiet Rook Zugzwang (1848)!",
    fen: "k1K5/pp6/1P6/8/8/8/8/R7 w - - 0 1",
    prompt: "White to move — Forced Mate in 2! Don't give check (every check lets Black escape). Find the ONLY quiet zugzwang move that forces Mate on Move 2!",
    hint: "Block Black's a7 pawn by sliding the Rook to a6! Black's ONLY legal move will be 1...bxa6, allowing 2. b7#!",
    solutionText: "1. Ra6!! bxa6 2. b7#",
    steps: [
      { accept: "a1a6", reply: "b7a6", wrong: "Don't check! Find the quiet waiting move along the a-file that traps Black in total zugzwang.", traps: { "a1a7": "1. Rxa7+? lets Black escape via 1...Kb8 — not Mate in 2! Try a quiet move on the a-file." } },
      { accept: "b6b7", note: "Black was forced into 1...bxa6! Now deliver checkmate with the pawn!", wrong: "Push the b6 pawn to b7 for checkmate (2. b7#)!" }
    ],
    successMsg: "Brilliant! Morphy's quiet zugzwang (1. Ra6!! bxa6 2. b7#) solved!"
  },
  "11.4": {
    mode: "play_line",
    title: "Ex 11.4 — Master the Saavedra Underpromotion (1895)!",
    fen: "8/2P5/8/8/3r4/8/2K5/k7 w - - 0 6",
    prompt: "We pick up the famous Saavedra Position right on Move 6 after Black plays 5...Rd4! If you promote to a Queen (6. c8=Q??), Black plays 6...Rc4+! 7. Qxc4 STALEMATE! Find the legendary winning underpromotion and follow-up!",
    hint: "Promote c7→c8 to a ROOK (6. c8=R!!), threatening 7. Ra8#! After 6...Ra4, play 7. Kb3! forking Ra4 and Rc1#!",
    solutionText: "6. c8=R!! Ra4 7. Kb3!",
    steps: [
      {
        accept: "c7c8r", reply: "d4a4",
        traps: {
          "c7c8q": "STALEMATE TRAP! After 6. c8=Q?? Black plays 6...Rc4+! 7. Qxc4 and Black's King has zero legal moves (Stalemate draw)! Try underpromoting to a ROOK instead!"
        },
        wrong: "Push c7→c8 and select the ROOK (R) in the promotion popup to avoid Black's stalemate trick!"
      },
      { accept: "c2b3", note: "Black stopped Ra8# with 6...Ra4. Now play the winning King move attacking Ra4 and threatening Rc1#!", wrong: "Step White's King to b3 (7. Kb3!) — attacking Ra4 and threatening 8. Rc1# simultaneously!" }
    ],
    successMsg: "Saavedra Position conquered! 6. c8=R!! Ra4 7. Kb3! wins by force!"
  },

  // =========================================================================
  // CAPSTONE: Full Playable Board + Clock + PGN/FEN + Elo
  // =========================================================================
  "cap1": {
    mode: "setup_board",
    title: "Capstone Part 1 — Tournament Board Setup Check",
    fen: "rnb1k1nr/pppppppp/8/8/8/8/PPPPPPPP/RNB1K1NR w KQkq - 0 1",
    targetFen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    palette: ["Q", "B", "q", "b"],
    lockRanks: [1, 2, 3, 4, 5, 6],
    prompt: "Verify your tournament board setup before starting the clock: place both Queens (on their own colors) and both kingside Bishops on their legal FIDE starting squares!",
    hint: "White Queen d1, White Bishop f1; Black Queen d8, Black Bishop f8.",
    successMsg: "Board verified ready for Round 1!"
  },
  "cap2": {
    mode: "sandbox",
    title: "Capstone Part 2 — Play & Record a Game With Live Clock",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    clockBase: 900,
    clockInc: 10,
    minMoves: 10,
    prompt: "Start the built-in 15+10 Rapid increment clock and play at least 5 full moves (10 half-moves) for both sides! Watch the live SAN move list and FEN update on every move, and copy your PGN when finished.",
    hint: "Press 'Start Clock' and play moves for White and Black directly on the board (at least 10 plies to verify).",
    successMsg: "Live over-the-board game moves recorded cleanly in SAN!"
  },
  "cap3": {
    mode: "ruling_check",
    title: "Capstone Part 3 — PGN & FEN Transcription Check",
    fen: "r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQ1RK1 b - - 0 5",
    prompt: "Inspect this middlegame turning point (after 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.0-0 Nf6 5.d3 0-0) and verify its castling field and PGN termination token.",
    hint: "Both sides have already castled, so FEN castling availability is `-`. A completed PGN must end with a matching termination marker.",
    questions: [
      {
        q: "Because BOTH White and Black have already castled in this position, what character goes in FEN Field 3 (Castling Availability)?",
        input: true, placeholder: "Single character", answer: ["-"],
        explain: "Correct! When neither side retains any castling right, Field 3 is a single hyphen (-)."
      }
    ]
  },
  "cap4": {
    mode: "ruling_check",
    title: "Capstone Part 4 — Compute Theoretical FIDE Elo Change",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    prompt: "White (1650, K=20) defeats Black (1750, K=40). Using FIDE Table 8.1.2 (D = 100 -> White PD = 0.36, Black PD = 0.64), compute White's exact rating gain!",
    hint: "Delta R = 1.00 - 0.36 = +0.64. Multiply +0.64 × 20 = +12.8!",
    questions: [
      {
        q: "What is White's exact rating change (+Delta R × K = +0.64 × 20) after winning this game?",
        input: true, placeholder: "e.g. 12.8 or +12.8", answer: ["12.8", "+12.8", "13", "+13"],
        explain: "Correct! +0.64 × 20 = +12.8 (rounded to +13 on monthly publication); Black loses -0.64 × 40 = -25.6."
      }
    ]
  },

  // =========================================================================
  // ALL 12 FAMOUS CHESS PUZZLES (Interactive Boards for famous-chess-puzzles.html!)
  // =========================================================================
  "famous-01": {
    mode: "play_line",
    title: "Interactive — 1. Légal's Mate (1750)",
    fen: "rn1qkbnr/ppp2ppp/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5",
    prompt: "White to move — Ignore the pin on d1 and play Mate in 3 directly on the board!",
    hint: "1. Nxe5! Bxd1 2. Bxf7+ Ke7 3. Nd5#",
    steps: [
      { accept: "f3e5", reply: "g4d1", wrong: "Sacrifice the Queen by playing 1. Nxe5!" },
      { accept: "c4f7", reply: "e8e7", wrong: "Play 2. Bxf7+!" },
      { accept: "c3d5", wrong: "Finish with 3. Nd5#!" }
    ],
    successMsg: "Checkmate! 1. Nxe5! Bxd1 2. Bxf7+ Ke7 3. Nd5#"
  },
  "famous-02": {
    mode: "play_line",
    title: "Interactive — 2. Philidor's Legacy (1777)",
    fen: "5r1k/6pp/8/4N3/8/1Q6/6PP/6K1 w - - 0 1",
    prompt: "White to move — Execute the 4-move Smothered Mate!",
    hint: "1. Nf7+ Kg8 2. Nh6+ Kh8 3. Qg8+! Rxg8 4. Nf7#",
    steps: [
      { accept: "e5f7", reply: "h8g8", wrong: "Start with 1. Nf7+!" },
      { accept: "f7h6", reply: "g8h8", wrong: "Play the double check 2. Nh6+!" },
      { accept: "b3g8", reply: "f8g8", wrong: "Sacrifice the Queen on g8 (3. Qg8+!)!" },
      { accept: "h6f7", wrong: "Deliver Smothered Mate with 4. Nf7#!" }
    ],
    successMsg: "Smothered Checkmate! 1. Nf7+ Kg8 2. Nh6+ Kh8 3. Qg8+! Rxg8 4. Nf7#"
  },
  "famous-03": {
    mode: "play_line",
    title: "Interactive — 3. Morphy's Opera Game (1858)",
    fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16",
    prompt: "White to move — Deflect the pinned Knight for Mate in 2!",
    hint: "1. Qb8+! Nxb8 2. Rd8#",
    steps: [
      { accept: "b3b8", reply: "d7b8", wrong: "Sacrifice the Queen on b8 (1. Qb8+!)!" },
      { accept: "d1d8", wrong: "Finish with 2. Rd8#!" }
    ],
    successMsg: "Checkmate! 1. Qb8+! Nxb8 2. Rd8#"
  },
  "famous-04": {
    mode: "play_line",
    title: "Interactive — 4. Anderssen's Immortal Game (1851)",
    fen: "r1bk2nr/p2p1pNp/n2B4/1p1NP2P/6P1/3P1Q2/P1P1K3/q5b1 w - - 1 22",
    prompt: "White to move — Sacrifice the Queen on top of both Rooks for Mate in 2!",
    hint: "1. Qf6+! Nxf6 2. Be7#",
    steps: [
      { accept: "f3f6", reply: "g8f6", wrong: "Deflect the g8 Knight with 1. Qf6+!" },
      { accept: "d6e7", wrong: "Deliver checkmate with the Bishop (2. Be7#)!" }
    ],
    successMsg: "Checkmate! 1. Qf6+! Nxf6 2. Be7#"
  },
  "famous-05": {
    mode: "play_line",
    title: "Interactive — 5. Anderssen's Evergreen Game (1852)",
    fen: "1r2k1r1/pbppnp1p/1b3P2/8/Q7/B1PB1q2/P4PPP/3R2K1 w - - 0 21",
    prompt: "White to move — Black threatens ...Qxg2#! Play Anderssen's forced Mate in 4!",
    hint: "1. Qxd7+! Kxd7 2. Bf5+! Ke8 3. Bd7+ Kf8 4. Bxe7#",
    steps: [
      { accept: "a4d7", reply: "e8d7", wrong: "Start with the Queen sacrifice 1. Qxd7+!" },
      { accept: "d3f5", reply: "d7e8", wrong: "Play the double check 2. Bf5+!" },
      { accept: "f5d7", reply: "e8f8", wrong: "Keep checking with 3. Bd7+!" },
      { accept: "a3e7", wrong: "Finish with 4. Bxe7#!" }
    ],
    successMsg: "Checkmate! 1. Qxd7+! Kxd7 2. Bf5+! Ke8 3. Bd7+ Kf8 4. Bxe7#"
  },
  "famous-06": {
    mode: "play_line",
    title: "Interactive — 6. Morphy's Rook Zugzwang (1848)",
    fen: "k1K5/pp6/1P6/8/8/8/8/R7 w - - 0 1",
    prompt: "White to move — Find the ONLY quiet zugzwang move for Mate in 2!",
    hint: "1. Ra6!! bxa6 2. b7#",
    steps: [
      { accept: "a1a6", reply: "b7a6", wrong: "Don't check — play the quiet waiting move 1. Ra6!!", traps: { "a1a7": "1. Rxa7+? lets Black escape to b8!" } },
      { accept: "b6b7", wrong: "Deliver checkmate with 2. b7#!" }
    ],
    successMsg: "Checkmate! 1. Ra6!! bxa6 2. b7#"
  },
  "famous-07": {
    mode: "play_line",
    title: "Interactive — 7. Damiano's Mate (1512)",
    fen: "5rk1/4pp2/5pP1/8/7R/8/8/3Q2K1 w - - 0 1",
    prompt: "White to move — Clear the h-file with a Rook sacrifice for Mate in 3!",
    hint: "1. Rh8+! Kxh8 2. Qh5+ Kg8 3. Qh7#",
    steps: [
      { accept: "h4h8", reply: "g8h8", wrong: "Sacrifice the Rook on h8 (1. Rh8+!)!" },
      { accept: "d1h5", reply: "h8g8", wrong: "Rush the Queen in with 2. Qh5+!" },
      { accept: "h5h7", wrong: "Finish with 3. Qh7# (supported by g6)!" }
    ],
    successMsg: "Checkmate! 1. Rh8+! Kxh8 2. Qh5+ Kg8 3. Qh7#"
  },
  "famous-08": {
    mode: "play_line",
    title: "Interactive — 8. Anastasia's Mate (1803)",
    fen: "r6k/3pNppp/8/3R4/8/3Q4/8/6K1 w - - 0 1",
    prompt: "White to move — Open the h-file with a Queen sacrifice for Mate in 2!",
    hint: "1. Qxh7+! Kxh7 2. Rh5#",
    steps: [
      { accept: "d3h7", reply: "h8h7", wrong: "Sacrifice the Queen on h7 (1. Qxh7+!)!" },
      { accept: "d5h5", wrong: "Deliver checkmate with 2. Rh5#!" }
    ],
    successMsg: "Checkmate! 1. Qxh7+! Kxh7 2. Rh5#"
  },
  "famous-09": {
    mode: "play_line",
    title: "Interactive — 9. Boden's Mate (1853)",
    fen: "2kr3r/pp1n1ppp/2p5/8/5B2/2Q5/PPP2PPP/R4BK1 w - - 0 1",
    prompt: "White to move — Rip open the a6–c8 diagonal for a two-Bishop Mate in 2!",
    hint: "1. Qxc6+! bxc6 2. Ba6#",
    steps: [
      { accept: "c3c6", reply: "b7c6", wrong: "Sacrifice the Queen on c6 (1. Qxc6+!)!" },
      { accept: "f1a6", wrong: "Complete the crisscross two-Bishop mate with 2. Ba6#!" }
    ],
    successMsg: "Checkmate! 1. Qxc6+! bxc6 2. Ba6#"
  },
  "famous-10": {
    mode: "play_line",
    title: "Interactive — 10. Réti's Endgame Study (1921)",
    fen: "7K/8/k1P5/7p/8/8/8/8 w - - 0 1",
    prompt: "White to move and DRAW — March diagonally so White simultaneously threatens both to catch Black's h-pawn AND support White's c6 pawn!",
    hint: "1. Kg7! h4 2. Kf6! Kb6 3. Ke5! Kxc6 4. Kf4 (White steps right into the square of the h-pawn!)",
    steps: [
      { accept: "h8g7", reply: "h5h4", wrong: "March diagonally with 1. Kg7! — straight down the h-file is too slow." },
      { accept: "g7f6", reply: "a6b6", wrong: "Keep marching diagonally with 2. Kf6! threatening both Ke7 and Kg5!" },
      { accept: "f6e5", reply: "b6c6", wrong: "Play 3. Ke5! — if Black plays ...Kxc6 you catch the h-pawn, and if ...h3 you support c7!" },
      { accept: "e5f4", wrong: "Step into the square of the h-pawn with 4. Kf4 — easy draw!" }
    ],
    successMsg: "Miracle Draw achieved! White steps into the square of the h4 pawn!"
  },
  "famous-11": {
    mode: "play_line",
    title: "Interactive — 11. The Saavedra Position (1895)",
    fen: "8/2P5/8/8/3r4/8/2K5/k7 w - - 0 6",
    prompt: "Move 6 of the Saavedra Position — Avoid Black's stalemate trap (`6.c8=Q?? Rc4+!`) and execute the winning underpromotion!",
    hint: "Promote c7→c8 to a ROOK (6. c8=R!!), then after 6...Ra4 play 7. Kb3!",
    steps: [
      {
        accept: "c7c8r", reply: "d4a4",
        traps: { "c7c8q": "STALEMATE TRAP! 6. c8=Q?? allows 6...Rc4+! 7. Qxc4 stalemate! Promote to a ROOK instead!" },
        wrong: "Push c7→c8 and choose ROOK (R) to threaten Ra8# without stalemating!"
      },
      { accept: "c2b3", wrong: "Play 7. Kb3! forking Ra4 and Rc1#!" }
    ],
    successMsg: "Saavedra Position won! 6. c8=R!! Ra4 7. Kb3!"
  },
  "famous-12": {
    mode: "play_line",
    title: "Interactive — 12. The Lucena Position — Build the Bridge!",
    fen: "3K4/3P1k2/8/8/8/8/r7/2R5 w - - 0 1",
    prompt: "White to move and WIN — Cut off Black's King on the g-file, lift your Rook to the 4th rank (Building the Bridge!), then march your King out to shield behind it!",
    hint: "1. Rf1+ Kg7 2. Rf4!! Ra1 3. Ke7 Re1+ 4. Kd6 Rd1+ 5. Ke6 Re1+ 6. Kd5 Rd1+ 7. Rd4!!",
    steps: [
      { accept: "c1f1", reply: "f7g7", wrong: "First check on the f-file (1. Rf1+) to push Black's King two files away from your pawn!" },
      { accept: "f1f4", reply: "a2a1", wrong: "Build the Bridge! Lift your Rook to the 4th rank with 2. Rf4!!" },
      { accept: "d8e7", reply: "a1e1", wrong: "Step White's King out to e7 (3. Ke7) so the pawn can promote!" },
      { accept: "e7d6", reply: "e1d1", wrong: "Zigzag down toward your 4th-rank Rook: 4. Kd6!" },
      { accept: "d6e6", reply: "d1e1", wrong: "Continue zigzagging: 5. Ke6!" },
      { accept: "e6d5", reply: "e1d1", wrong: "One more step to the 5th rank: 6. Kd5!" },
      { accept: "f4d4", wrong: "Close the Bridge! Interpose your Rook on d4 (7. Rd4!!) blocking all checks!" }
    ],
    successMsg: "Lucena Bridge completed! Black has no more checks and d8=Q wins!"
  }
};
