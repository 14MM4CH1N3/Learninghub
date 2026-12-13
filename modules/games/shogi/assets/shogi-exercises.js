window.SHOGI_EXERCISES = {
  // =========================================================================
  // LESSON 1: Board, setup and piece identity
  // =========================================================================
  "1.1": {
    title: "Exercise 1.1 — Board Coordinates & Zones",
    mode: "square", showHands: false,
    heading: "Map Key Shogiban Squares",
    goal: "Click each requested square directly on the 9×9 shogiban (files 1–9 right-to-left, ranks 一/a – 九/i top-to-bottom).",
    hint: "File 1 is on the far right, file 9 is on the far left; rank a (一) is the top row, rank i (九) is the bottom row.",
    targets: [
      { sq: "1a", label: "1a (1一) — Top-right corner inside Sente's promotion zone" },
      { sq: "9i", label: "9i (9九) — Bottom-left corner inside Sente's camp" },
      { sq: "5e", label: "5e (5五) — Exact center of the 9×9 shogiban" },
      { sq: "7g", label: "7g (7七) — Sente's classic opening Bishop-diagonal Pawn square" },
      { sq: "2h", label: "2h (2八) — Sente's starting Rook square" },
      { sq: "8h", label: "8h (8八) — Sente's starting Bishop square" }
    ]
  },

  "1.2": {
    title: "Exercise 1.2 — Identify & Place All 8 Piece Types",
    mode: "place", showHands: false, strictCount: true,
    heading: "Place Each Piece on Its Target File (Rank e)",
    goal: "Select each piece from the tray and place it on rank e in order: King (8e), Rook (7e), Bishop (6e), Gold (5e), Silver (4e), Knight (3e), Lance (2e), Pawn (1e). Then click Check Board.",
    hint: "From left to right across rank e: 8e=K, 7e=R, 6e=B, 5e=G, 4e=S, 3e=N, 2e=L, 1e=P.",
    files: [8,7,6,5,4,3,2,1], ranks: [4,5,6],
    tray: [["b","K","King (玉)"],["b","R","Rook (飛)"],["b","B","Bishop (角)"],["b","G","Gold (金)"],["b","S","Silver (銀)"],["b","N","Knight (桂)"],["b","L","Lance (香)"],["b","P","Pawn (歩)"]],
    expectBoard: { "8e":["b","K"],"7e":["b","R"],"6e":["b","B"],"5e":["b","G"],"4e":["b","S"],"3e":["b","N"],"2e":["b","L"],"1e":["b","P"] }
  },

  "1.3": {
    title: "Exercise 1.3 — Complete Sente's Official Starting Setup",
    mode: "place", showHands: false,
    heading: "Place Sente's Missing Starting Pieces",
    goal: "Sente's 9 Pawns and outer Lances are placed. Place the missing King (5i), Rook (2h), Bishop (8h), Golds (4i, 6i), Silvers (3i, 7i), and Knights (2i, 8i), then press Check Board.",
    hint: "Remember Shogi's asymmetry: Sente's Rook stands on the RIGHT (2h) and Bishop on the LEFT (8h)!",
    ranks: [6,7,8,9],
    board: {
      "9g":["b","P"],"8g":["b","P"],"7g":["b","P"],"6g":["b","P"],"5g":["b","P"],"4g":["b","P"],"3g":["b","P"],"2g":["b","P"],"1g":["b","P"],
      "9i":["b","L"],"1i":["b","L"]
    },
    tray: [["b","K","King"],["b","R","Rook"],["b","B","Bishop"],["b","G","Gold"],["b","S","Silver"],["b","N","Knight"]],
    expectBoard: {
      "9g":["b","P"],"8g":["b","P"],"7g":["b","P"],"6g":["b","P"],"5g":["b","P"],"4g":["b","P"],"3g":["b","P"],"2g":["b","P"],"1g":["b","P"],
      "9i":["b","L"],"8i":["b","N"],"7i":["b","S"],"6i":["b","G"],"5i":["b","K"],"4i":["b","G"],"3i":["b","S"],"2i":["b","N"],"1i":["b","L"],
      "8h":["b","B"],"2h":["b","R"]
    }
  },

  "1.4": {
    title: "Exercise 1.4 — Turn Ownership, Sente vs. Gote & Completion",
    mode: "check", start: "standard",
    heading: "Test the Board & Verify Core Turn Rules",
    goal: "Try playing Sente's first move on the board (notice pieces point toward the opponent!), then answer the three official FESA/JSA turn checks.",
    questions: [
      { q: "Because all 40 pieces are the same wood color, how is ownership shown?", opts: ["By ink color (red vs. black)","By which direction the pointed tip of the koma faces","By piece size"], ans: 1 },
      { q: "Under FESA Art. 4.3, at what exact moment is a move legally completed?", opts: ["As soon as you touch a piece","When your hand releases the piece on its destination square","Only after you press the clock"], ans: 1 },
      { q: "Under FESA Art. 5.4, can two Shogi players agree to a friendly draw?", opts: ["Yes, after 40 moves","Only if both Kings entered","No — agreed draws are prohibited unless Sennichite occurs"], ans: 2 }
    ],
    passMsg: "Verified! Ownership = direction, completion = releasing the piece, and friendly agreed draws are prohibited."
  },

  "1.5": {
    title: "Exercise 1.5 — Japanese ↔ Western Coordinate Translation",
    mode: "square", showHands: false,
    heading: "Click Each Japanese Coordinate on the Board",
    goal: "Translate each Japanese coordinate (file + kanji rank 一–九) and click its exact square on the shogiban.",
    hint: "一=a, 二=b, 三=c, 四=d, 五=e, 六=f, 七=g, 八=h, 九=i.",
    targets: [
      { sq: "7f", label: "７六 (7-roku) → click the matching square" },
      { sq: "3d", label: "３四 (3-yon) → click the matching square" },
      { sq: "8b", label: "８二 (8-ni) → click the matching square" },
      { sq: "2h", label: "２八 (2-hachi) → click the matching square" },
      { sq: "5e", label: "５五 (5-go) → click the matching square" },
      { sq: "9i", label: "９九 (9-kyū) → click the matching square" }
    ]
  },

  // =========================================================================
  // LESSON 2: Piece movements and promotion
  // =========================================================================
  "2.1": {
    title: "Exercise 2.1 — Gold General vs. Silver General Stepping",
    mode: "move", showHands: false,
    heading: "Compare Gold & Silver Backward Movement",
    goal: "Notice the difference between Gold (6 squares: no backward diagonals) and Silver (5 squares: backward diagonals YES, sideways/straight-back NO). Complete all 3 moves.",
    hint: "Gold moves straight back (5e→5f) or sideways; Silver moves diagonally backward (4e→3f or 4e→5f).",
    files: [7,6,5,4,3], ranks: [3,4,5,6,7],
    board: { "5e":["b","G"], "4e":["b","S"], "6d":["w","P"], "3f":["w","P"] },
    steps: [
      { prompt: "Step 1: Use Sente's Gold on 5e to capture Gote's Pawn diagonally forward on 6d.", expect: ["G5e-6d"], keepTurn: true },
      { prompt: "Step 2: Now use Sente's Silver on 4e to capture Gote's Pawn diagonally BACKWARD on 3f (a square a Gold could never reach!).", expect: ["S4e-3f"], keepTurn: true },
      { prompt: "Step 3: Move Sente's Gold from 6d straight backward to 6e (a square a Silver could never reach!).", expect: ["G6d-6e"], keepTurn: true }
    ]
  },

  "2.2": {
    title: "Exercise 2.2 — Rook, Bishop, Lance, Knight & Pawn",
    mode: "move", showHands: false,
    heading: "Execute Jumping & Sliding Moves",
    goal: "Practice Knight jumping over intervening pieces, Lance forward sliding, and Pawn straight capture.",
    hint: "Only the Knight (桂) can jump over pieces! Click N on 2i and jump straight to 3g over the Pawn row.",
    files: [5,4,3,2,1], ranks: [4,5,6,7,8,9],
    board: { "2i":["b","N"], "1i":["b","L"], "4f":["b","P"], "2h":["b","P"], "3h":["b","P"], "4e":["w","P"], "1e":["w","P"], "3g":["w","P"] },
    steps: [
      { prompt: "Step 1: Jump Sente's Knight on 2i OVER the blocking pieces on rank h to capture Gote's Pawn on 3g.", expect: ["N2i-3g"], keepTurn: true },
      { prompt: "Step 2: Capture Gote's Pawn on 4e straight forward with Sente's Pawn on 4f (Pawns never capture diagonally!).", expect: ["P4f-4e"], keepTurn: true },
      { prompt: "Step 3: Slide Sente's Lance on 1i straight up file 1 to capture Gote's Pawn on 1e.", expect: ["L1i-1e"], keepTurn: true }
    ]
  },

  "2.3": {
    title: "Exercise 2.3 — All Three Legal Promotion Triggers",
    mode: "move", showHands: false,
    heading: "Trigger Promotion: Into, Within, and Out of the Zone",
    goal: "Execute all three legal promotion triggers on the board — choosing Promote (+) in the popup each time!",
    hint: "Ranks a–c are Sente's promotion zone. Moving INTO (d→c), WITHIN (b→c), or OUT OF (c→e) all allow promotion!",
    files: [7,6,5,4,3,2], ranks: [1,2,3,4,5],
    board: { "6d":["b","S"], "4b":["b","R"], "3c":["b","B"] },
    steps: [
      { prompt: "Trigger 1 (ENTERING zone): Move Silver 6d → 6c and choose Promote (+ 成).", expect: ["S6d-6c+"], keepTurn: true },
      { prompt: "Trigger 2 (WITHIN zone): Move Rook 4b → 4c and choose Promote (+ 成) into a Dragon.", expect: ["R4b-4c+"], keepTurn: true },
      { prompt: "Trigger 3 (LEAVING zone): Move Bishop 3c → 5e (exiting the zone!) and choose Promote (+ 成) into a Horse!", expect: ["B3c-5e+"], keepTurn: true }
    ]
  },

  "2.4": {
    title: "Exercise 2.4 — Compulsory Promotion Ranks",
    mode: "move", showHands: false,
    heading: "Test Mandatory Promotion (No Decline Option!)",
    goal: "Advance the Pawn, Lance, and Knight to ranks where they would have zero future legal moves — notice the board promotes them automatically without asking!",
    hint: "P and L must promote on rank a; N must promote on ranks a and b.",
    files: [6,5,4,3,2,1], ranks: [1,2,3,4],
    board: { "5b":["b","P"], "3b":["b","L"], "2d":["b","N"] },
    steps: [
      { prompt: "Step 1: Push Sente's Pawn 5b → 5a (compulsory promotion to Tokin +P!).", expect: ["P5b-5a+"], keepTurn: true },
      { prompt: "Step 2: Advance Sente's Lance 3b → 3a (compulsory promotion to +L!).", expect: ["L3b-3a+"], keepTurn: true },
      { prompt: "Step 3: Jump Sente's Knight 2d → 3b or 1b (compulsory promotion on rank b!).", expect: ["N2d-3b+","N2d-1b+"], keepTurn: true }
    ]
  },

  "2.5": {
    title: "Exercise 2.5 — Declining Promotion (Narazu =)",
    mode: "move", showHands: false,
    heading: "Keep Silver Unpromoted to Preserve Backward Capture",
    goal: "Move Sente's Silver 4d → 4c DECLINING promotion (= 不成), then capture Gote's Rook diagonally backward on 5d!",
    hint: "If you promote 4d-4c+, the Silver turns into a Gold and loses its backward-diagonal attack on 5d!",
    files: [6,5,4,3], ranks: [2,3,4,5],
    board: { "4d":["b","S"], "5d":["w","R"] },
    steps: [
      { prompt: "Step 1: Move Silver 4d → 4c and click Decline (= 不成) so it stays an unpromoted Silver!", expect: ["S4d-4c="], keepTurn: true },
      { prompt: "Step 2: Now capture Gote's Rook diagonally backward: S4c → 5d (choose Decline or Promote).", expect: ["S4c-5d=","S4c-5d+"], keepTurn: true }
    ]
  },

  "2.6": {
    title: "Exercise 2.6 — Navigate a Piece Squad into Enemy Camp",
    mode: "move", showHands: false,
    heading: "Coordinate Rook, Silver, and Knight into Ranks a–c",
    goal: "Advance your Silver and Knight without blocking your Rook, then break through file 2 into Gote's promotion zone!",
    hint: "Move S3i-2h? No, Rook is on 2h! Try S3i-3h → 2g, or push R2h-2c+ directly capturing the 2c Pawn!",
    files: [5,4,3,2,1], ranks: [2,3,4,5,6,7,8,9],
    board: { "2h":["b","R"], "2i":["b","N"], "3i":["b","S"], "2c":["w","P"], "3c":["w","P"], "4c":["w","P"] },
    steps: [
      { prompt: "Step 1: Advance Sente's Silver 3i → 3h (developing cleanly without blocking the Rook).", expect: ["S3i-3h"], keepTurn: true },
      { prompt: "Step 2: Jump Sente's Knight 2i → 3g (leaping over your Rook on 2h!).", expect: ["N2i-3g"], keepTurn: true },
      { prompt: "Step 3: Capture Gote's Pawn on 2c with your Rook (R2h → 2c) and Promote (+) into a Dragon King!", expect: ["R2h-2c+"], keepTurn: true }
    ]
  },

  // =========================================================================
  // LESSON 3: Captures, drops and illegal moves
  // =========================================================================
  "3.1": {
    title: "Exercise 3.1 — Capture, Demotion & Komadai Placement",
    mode: "move",
    heading: "Capture a Promoted Piece & Watch It Revert",
    goal: "Use Sente's Gold on 5f to capture Gote's Promoted Silver (+S) on 5e. Watch it flip back to an UNPROMOTED Silver on Sente's komadai!",
    hint: "Click Gold on 5f, then click Gote's +S on 5e.",
    files: [7,6,5,4,3], ranks: [3,4,5,6,7],
    board: { "5f":["b","G"], "5e":["w","+S"] },
    steps: [
      { prompt: "Step 1: Capture Gote's Promoted Silver (+S) on 5e with Sente's Gold on 5f.", expect: ["G5f-5e"], keepTurn: true },
      { prompt: "Step 2: Now click the captured unpromoted Silver on your bottom komadai and drop it on 4e!", expect: ["S*4e"], keepTurn: true }
    ]
  },

  "3.2": {
    title: "Exercise 3.2 — Drops Always Land Unpromoted (Utsu)",
    mode: "move",
    heading: "Drop Inside the Zone, Then Promote Next Turn",
    goal: "Drop your captured Silver onto 3b (inside the promotion zone — notice it MUST land unpromoted!), then move it on the next turn to promote.",
    hint: "Click Silver on your komadai, drop on 3b, then move S3b → 3a or 2a and choose Promote (+).",
    files: [5,4,3,2,1], ranks: [1,2,3,4],
    board: { "5f":["b","G"] },
    handB: ["S"],
    steps: [
      { prompt: "Step 1: Drop Silver from your komadai onto 3b (notice no promotion modal appears on a drop!).", expect: ["S*3b"], keepTurn: true },
      { prompt: "Step 2: Now move that Silver from 3b to 3a, 2a, or 4a and choose Promote (+ 成)!", expect: ["S3b-3a+","S3b-2a+","S3b-4a+"], keepTurn: true }
    ]
  },

  "3.3": {
    title: "Exercise 3.3 — Detect and Avoid Nifu (Double Pawn)",
    mode: "move",
    heading: "Test Illegal Nifu vs. Legal Pawn Drop on a Tokin File",
    goal: "First TRY dropping your Pawn on 5b (file 5 has an unpromoted Pawn — watch the rule engine block Nifu!), then drop legally on file 7 (which only has a promoted Tokin +P!).",
    hint: "File 5 has an unpromoted P (5d), so P*5b is illegal Nifu. File 7 has a promoted Tokin (+P 7c), so P*7d is 100% legal!",
    files: [8,7,6,5,4,3], ranks: [1,2,3,4,5],
    board: { "5d":["b","P"], "3d":["b","P"], "7c":["b","+P"] },
    handB: ["P"],
    steps: [
      { prompt: "Step 1: Attempt the ILLEGAL Nifu drop P*5b to verify the board enforces FESA Art. 3.11(a).", expectIllegal: "P*5b" },
      { prompt: "Step 2: Now drop your Pawn LEGALLY on 7d (file 7 only has a promoted Tokin +P, so no Nifu!).", expect: ["P*7d"], keepTurn: true }
    ]
  },

  "3.4": {
    title: "Exercise 3.4 — Immobile Piece Drops",
    mode: "move",
    heading: "Test Forbidden Drop Ranks for P, L, and N",
    goal: "Try dropping a Knight illegally on 5b (rank b), then drop your Knight on rank c and your Lance on rank b (the furthest legal squares!).",
    hint: "Knights cannot drop on ranks a or b; Pawns and Lances cannot drop on rank a.",
    files: [6,5,4,3], ranks: [1,2,3,4],
    board: {},
    handB: ["N","L","P"],
    steps: [
      { prompt: "Step 1: Attempt the ILLEGAL drop N*5b to see the immobile-drop rule reject it.", expectIllegal: "N*5b" },
      { prompt: "Step 2: Drop your Knight on its furthest legal rank: N*5c.", expect: ["N*5c"], keepTurn: true },
      { prompt: "Step 3: Drop your Lance on its furthest legal rank: L*4b.", expect: ["L*4b"], keepTurn: true }
    ]
  },

  "3.5": {
    title: "Exercise 3.5 — Uchifuzume (Pawn-Drop Mate) vs. Legal Mate",
    variants: [
      {
        tab: "1. Illegal Uchifuzume", mode: "move", badge: "Rule Test 1/2",
        heading: "Trigger Illegal Uchifuzume (Pawn-Drop Mate)",
        goal: "There is NO Sente Pawn on file 2. Try dropping your hand Pawn onto 2b (P*2b) — notice the rule engine blocks it specifically as ILLEGAL Uchifuzume (FESA Art. 3.11c)!",
        hint: "Click Pawn (歩) on Sente's komadai, then click 2b to test the Uchifuzume rule.",
        files: [4,3,2,1], ranks: [1,2,3,4],
        board: { "2a":["w","K"], "1a":["w","L"], "3a":["w","L"], "2c":["b","G"] },
        handB: ["P"],
        steps: [{ prompt: "Attempt the ILLEGAL pawn-drop mate P*2b to verify the board blocks Uchifuzume.", expectIllegal: "P*2b" }]
      },
      {
        tab: "2. Legal Board-Pawn Mate", mode: "move", badge: "Rule Test 2/2",
        heading: "Deliver Legal Checkmate with a Board Pawn",
        goal: "Now the Pawn is ALREADY on the board at 2c (supported by Golds on 1c and 3c). Pushing a board Pawn to mate (Tsukifuzume) is 100% LEGAL!",
        hint: "Move Sente's Pawn 2c → 2b (either promote + or decline =) to deliver legal checkmate!",
        files: [4,3,2,1], ranks: [1,2,3,4],
        board: { "2a":["w","K"], "1a":["w","L"], "3a":["w","L"], "2c":["b","P"], "3c":["b","G"], "1c":["b","G"] },
        handB: [],
        steps: [{ prompt: "Push board Pawn P2c → 2b (Promote + or Decline =) for 100% legal checkmate!", expect: ["P2c-2b+","P2c-2b="], expectMate: true }]
      }
    ]
  },

  "3.6": {
    title: "Exercise 3.6 — Exposed King (Pinned Piece) Violation",
    mode: "move", showHands: false,
    heading: "Test a Pinned Piece & Resolve the Pin Legally",
    goal: "Sente's Silver on 5h is pinned to Sente's King on 5i by Gote's Rook on 5g. First try moving S5h sideways/diagonally off file 5 (illegal!), then capture the Rook on 5g!",
    hint: "Try moving S5h → 4g (blocked because it exposes K 5i to R 5g), then legally capture R 5g with S5h → 5g.",
    files: [7,6,5,4,3], ranks: [6,7,8,9],
    board: { "5i":["b","K"], "5h":["b","S"], "5g":["w","R"] },
    steps: [
      { prompt: "Step 1: Try moving the pinned Silver off file 5 (e.g. S5h → 4g or 6g) to trigger the illegal self-check rule.", expectIllegalPin: true },
      { prompt: "Step 2: Now legally eliminate the pin by capturing Gote's Rook straight ahead (S5h → 5g)!", expect: ["S5h-5g"], keepTurn: true }
    ]
  },

  // =========================================================================
  // LESSON 4: Checkmate, Tsumeshogi, draws and King Entering
  // =========================================================================
  "4.1": {
    title: "Exercise 4.1 — Build Four Fundamental Mating Nets",
    variants: [
      {
        tab: "1. Atamakin", mode: "move", badge: "Mating Net 1/4",
        heading: "Deliver Atamakin (Head-Gold Mate)",
        goal: "Drop Sente's Gold directly in front of Gote's King (supported by Sente's Pawn on 5c) for classic Head-Gold checkmate!",
        files: [7,6,5,4,3], ranks: [1,2,3,4],
        board: { "5a":["w","K"], "6a":["w","L"], "4a":["w","L"], "5c":["b","P"] }, handB: ["G"],
        steps: [{ prompt: "Drop Gold on 5b (G*5b) to deliver Atamakin checkmate!", expect: ["G*5b"], expectMate: true }]
      },
      {
        tab: "2. Harakin", mode: "move", badge: "Mating Net 2/4",
        heading: "Deliver Harakin (Belly-Gold Mate)",
        goal: "Drop Sente's Gold beside the edge-trapped King (supported by Sente's Knight on 3d) for Belly-Gold checkmate!",
        files: [4,3,2,1], ranks: [1,2,3,4],
        board: { "1b":["w","K"], "1a":["w","L"], "1c":["w","P"], "3d":["b","N"] }, handB: ["G"],
        steps: [{ prompt: "Drop Gold on 2b (G*2b) to deliver Harakin checkmate!", expect: ["G*2b"], expectMate: true }]
      },
      {
        tab: "3. Ichiken-ryū", mode: "move", badge: "Mating Net 3/4",
        heading: "Deliver Ichiken-ryū (One-Square-Gap Dragon Mate)",
        goal: "Sente's Dragon King stands on 3a (leaving a 1-square gap from K 1a). Drop Gold on 2b to seal every escape!",
        files: [4,3,2,1], ranks: [1,2,3,4],
        board: { "1a":["w","K"], "1c":["w","P"], "3a":["b","+R"] }, handB: ["G"],
        steps: [{ prompt: "Drop Gold on 2b (G*2b) — defended by the 3a Dragon — for Ichiken-ryū checkmate!", expect: ["G*2b"], expectMate: true }]
      },
      {
        tab: "4. Knight + Gold", mode: "move", badge: "Mating Net 4/4",
        heading: "Deliver Knight + Gold Mate",
        goal: "Gote's King on 2a is boxed in by its own pieces on 1a/3a and Sente's Gold on 2c. Drop Sente's Knight to deliver an unstoppable leaping mate!",
        files: [4,3,2,1], ranks: [1,2,3,4],
        board: { "2a":["w","K"], "1a":["w","L"], "3a":["w","L"], "1b":["w","P"], "3b":["w","P"], "2c":["b","G"] }, handB: ["N"],
        steps: [{ prompt: "Drop Knight on 3c or 1c (N*3c / N*1c) to checkmate Gote's King!", expect: ["N*3c","N*1c"], expectMate: true }]
      }
    ]
  },

  "4.2": {
    title: "Exercise 4.2 — Solve Four Verified Tsumeshogi (A–D)",
    variants: [
      {
        tab: "Puzzle A (1-ply)", mode: "puzzle", badge: "Mate in 1",
        heading: "Puzzle A — Head-Gold Mate in 1",
        goal: "Sente to move and checkmate Gote's King on 2a in 1 move.",
        files: [4,3,2,1], ranks: [1,2,3,4],
        board: { "2a":["w","K"], "1a":["w","L"], "3a":["w","L"], "2c":["b","P"] }, handB: ["G"],
        tree: { "G*2b": "MATE" }, hint: "Drop Gold on 2b supported by your 2c Pawn."
      },
      {
        tab: "Puzzle B (1-ply)", mode: "puzzle", badge: "Mate in 1",
        heading: "Puzzle B — Belly-Gold Mate in 1",
        goal: "Sente to move and checkmate Gote's King on 1b in 1 move.",
        files: [4,3,2,1], ranks: [1,2,3,4],
        board: { "1b":["w","K"], "1a":["w","L"], "1c":["w","P"], "3d":["b","N"] }, handB: ["G"],
        tree: { "G*2b": "MATE" }, hint: "Which square adjacent to 1b is defended by your 3d Knight?"
      },
      {
        tab: "Puzzle C (1-ply)", mode: "puzzle", badge: "Mate in 1",
        heading: "Puzzle C — Promotion Mate in 1",
        goal: "No pieces in hand! Find the unique promoting move that seals 1b diagonally.",
        files: [4,3,2,1], ranks: [1,2,3,4],
        board: { "1a":["w","K"], "1c":["w","P"], "3a":["w","S"], "2d":["b","R"], "3b":["b","S"], "1d":["b","P"] }, handB: [],
        tree: { "R2d-2a+": "MATE" },
        wrongNotes: { "S3b-2a+": "Promoted Silver (+S = Gold) cannot attack 1b diagonally backward, so K escapes to 1b!" },
        hint: "A Dragon (+R) on 2a covers 1b diagonally AND is defended by S 3b!"
      },
      {
        tab: "Puzzle D (3-ply)", mode: "puzzle", badge: "Mate in 3",
        heading: "Puzzle D — Twin-Gold Mate in 3",
        goal: "Gote auto-defends! Notice why 1. G*2b fails to Kx2b, and find the unique 3-ply forcing sequence.",
        files: [4,3,2,1], ranks: [1,2,3,4],
        board: { "1b":["w","K"], "1a":["w","L"], "3a":["w","L"], "1c":["w","P"], "2d":["b","P"] }, handB: ["G","G"],
        tree: { "G*2c": { reply: "K1b-2a", next: { "G*2b": "MATE" } } },
        wrongNotes: { "G*2b": "2b is undefended! Gote plays K1bx2b and escapes." },
        hint: "Drop your first Gold on 2c (defended by P 2d) to force K-2a, then drop the second Gold on 2b!"
      }
    ]
  },

  "4.3": {
    title: "Exercise 4.3 — Sennichite (Fourfold Repetition)",
    mode: "check",
    heading: "Verify Sennichite vs. Perpetual Check",
    goal: "Inspect the recurring board state and verify the three exact identity criteria of Sennichite (FESA Art. 5.2 / JSA §2.5.2).",
    files: [6,5,4,3,2], ranks: [1,2,3,4,5],
    board: { "5a":["w","K"], "4b":["w","G"], "5c":["b","+R"], "5e":["b","K"] }, handB: ["P"], handW: ["S"],
    questions: [
      { q: "Same 81 squares and same side to move 4 times, EXCEPT Sente held P on occurrence 1 and S on occurrence 4. Is this Sennichite?", opts: ["Yes — only board squares matter","No — pieces in hand on both komadai must also be identical","Only if a Rook moved"], ans: 1 },
      { q: "In a 4-fold loop, Sente gives check on ply 1, plays a quiet non-check on ply 3, and checks on ply 5. Official ruling?", opts: ["Illegal perpetual check — Sente loses","Legal Sennichite draw — checks were NOT continuous","Replay with 5 minutes added"], ans: 1 }
    ],
    passMsg: "Verified! Sennichite requires identical board + hands + side to move; only continuous check is illegal."
  },

  "4.4": {
    title: "Exercise 4.4 — JSA 24-Point King Entering (Nyūgyoku)",
    mode: "check",
    heading: "Score an Ai-nyūgyoku Impasse Board",
    goal: "Both Kings have entered enemy camps! Major pieces (R/+R/B/+B) = 5 pts, all other non-King pieces = 1 pt, King = 0 pts. Verify the JSA 24-point ruling.",
    board: {
      "4b":["b","K"],"2b":["b","+R"],"6b":["b","B"],"3b":["b","G"],"5b":["b","G"],"4c":["b","S"],"2c":["b","N"],"6c":["b","N"],"1c":["b","L"],"3c":["b","+P"],"5c":["b","+P"],"7c":["b","+P"],
      "6h":["w","K"],"8h":["w","R"],"4h":["w","+B"],"7h":["w","G"],"5h":["w","G"],"6g":["w","S"],"8g":["w","S"],"4g":["w","S"],"7g":["w","N"],"5g":["w","N"],"9g":["w","L"],"3g":["w","L"],"1g":["w","L"]
    },
    handB: ["P","P","P","P","P"], handW: ["P","P","P","P","P","P","P","P","P","P"],
    questions: [
      { q: "Sente holds 1 Dragon + 1 Bishop + 14 minor pieces (incl. hand Pawns). What is Sente's JSA point total?", type: "input", placeholder: "Number (e.g. 24)", accept: ["24","24 pts","24 points"] },
      { q: "With Sente = 24 pts and Gote = 30 pts, what is the official JSA 24-point verdict?", opts: ["Gote wins because 30 > 24","Jishōgi (Impasse Draw) because both players have ≥ 24 points","Sente wins by King Entering"], ans: 1 }
    ],
    passMsg: "Verified! 24 + 30 = 54 total points; since both have ≥ 24, JSA §2.5.3 rules an Impasse draw (Jishōgi)."
  },

  "4.5": {
    title: "Exercise 4.5 — FESA 27-Point Declaration System",
    mode: "check",
    heading: "Audit All 6 Declaration Criteria on the Live Board",
    goal: "It is Sente's turn with 30s Byo-yomi left. Count Sente's non-King pieces INSIDE ranks a–c (ignore L on 5g!) and Sente's eligible points (camp + hand ONLY).",
    board: {
      "4b":["b","K"],"2b":["b","+R"],"6b":["b","+B"],"3b":["b","G"],"5b":["b","G"],"3c":["b","S"],"5c":["b","S"],"2c":["b","N"],"1c":["b","P"],"4c":["b","P"],"6c":["b","P"],
      "5g":["b","L"],
      "5i":["w","K"]
    },
    handB: ["R","P","P","P"],
    questions: [
      { q: "How many eligible points does Sente have (camp ranks a–c + hand, EXCLUDING L on 5g)?", type: "input", placeholder: "Enter number", accept: ["26","26 pts","26 points"] },
      { q: "If Sente stops the clock and declares a win right now with 26 points, what happens under FESA Art. 5.3?", opts: ["Sente wins","Play continues normally","Sente IMMEDIATELY LOSES (Sente needs 28 points; only Gote needs 27)"], ans: 2 }
    ],
    passMsg: "Verified! 10 camp pieces passes, L 5g is excluded, 26 < 28 means declaring is an instant loss for Sente!"
  },

  "4.6": {
    title: "Exercise 4.6 — Resignation (Tōryō) & Official Game Ends",
    mode: "check",
    heading: "Confirm Official Game-Ending Rules",
    goal: "Review this resigned endgame position and confirm FESA Art. 5 & JSA §2.5 game-ending rules.",
    files: [6,5,4,3,2], ranks: [6,7,8,9],
    board: { "5i":["b","K"], "5h":["w","+R"], "4g":["w","G"], "6g":["w","S"] },
    questions: [
      { q: "What traditional Japanese phrase is spoken while bowing to resign (Tōryō)?", opts: ["Onegaishimasu","Makemashita","Jishōgi"], ans: 1 },
      { q: "Which of these is NOT a legal way to end an official Shogi game?", opts: ["Checkmate (Tsumi)","Mutual draw agreement without Sennichite","Time-up loss or confirmed illegal move"], ans: 1 }
    ],
    passMsg: "Verified! Resignation = Makemashita; mutual draw agreements without Sennichite are forbidden."
  },

  // =========================================================================
  // LESSON 5: Traditional etiquette, setup and Furigoma
  // =========================================================================
  "5.1": {
    title: "Exercise 5.1 — Traditional Seating & Ōshō / Gyokushō Order",
    mode: "square", showHands: false,
    heading: "Rehearse Traditional Setup Squares (Ōhashi Order)",
    goal: "Click the squares in traditional Ōhashi setup order: Senior's Ōshō (5a) FIRST, Junior's Gyokushō (5i) SECOND, then Sente's Golds (6i, 4i), Silvers (7i, 3i), and Rook (2h).",
    hint: "In traditional etiquette, the higher-ranked player places 王 (Ōshō) before the junior places 玉 (Gyokushō).",
    targets: [
      { sq: "5a", label: "1st: Senior player's King (Ōshō 王) on 5a" },
      { sq: "5i", label: "2nd: Junior player's King (Gyokushō 玉) on 5i" },
      { sq: "6i", label: "3rd: Sente's left Gold on 6i" },
      { sq: "4i", label: "4th: Sente's right Gold on 4i" },
      { sq: "2h", label: "5th: Sente's Rook on 2h (placed after Knights & Lances)" }
    ]
  },

  "5.2": {
    title: "Exercise 5.2 — Interactive Furigoma (Five-Pawn Toss)",
    mode: "check", showHands: false, furigoma: true,
    heading: "Run Live Furigoma Trials & Adjudicate Edge Cases",
    goal: "Use the interactive 5-Pawn Toss simulator below, then adjudicate the three official FESA/JSA Furigoma edge cases.",
    files: [7,6,5,4,3], ranks: [4,5,6],
    board: { "7e":["b","P"],"6e":["b","P"],"5e":["b","P"],"4e":["b","P"],"3e":["b","P"] },
    questions: [
      { q: "Toss lands: 2 Fu (歩), 2 To (と), and 1 Pawn leaning on edge. Official ruling?", opts: ["Tosser plays Sente","Re-toss ALL 5 pawns (tie after excluding leaning pawn)","Re-toss only the 1 leaning pawn"], ans: 1 },
      { q: "Toss lands: 2 Fu (歩), 1 To (と), and 2 Pawns stacked on top of each other. Official ruling?", opts: ["Valid! Exclude the 2 stacked pawns → 2 Fu > 1 To, tosser gets Sente","Invalid — must always have 5 valid pawns","Opponent gets Sente"], ans: 0 }
    ],
    passMsg: "Verified! Leaning/stacked pawns are excluded; a clear majority decides Sente, while a tie re-tosses all 5."
  },

  "5.3": {
    title: "Exercise 5.3 — In-Game Manners & Silent Check",
    mode: "check", start: "standard",
    heading: "Verify Official Etiquette & Handling",
    goal: "Play a legal opening move on the board above, then confirm the key cultural and competition manners (JSA §4 / FESA Art. 4).",
    questions: [
      { q: "In official Shogi, should you announce 'Check!' (Ōte) when attacking the opponent's King?", opts: ["Yes, always say Ōte loudly","No — check is NEVER announced in formal/club play","Only on the first check of the game"], ans: 1 },
      { q: "When capturing an enemy piece, what is the proper one-handed order?", opts: ["Slide your piece in, then use your other hand to pick up the captured piece","Pick up the captured piece first, place yours down, then place the captured piece unpromoted on your right komadai — all with one hand","Drop the captured piece in the box"], ans: 1 }
    ],
    passMsg: "Verified! Silent check, single-hand captures onto the right komadai, and respectful Kansou-sen review."
  },

  "5.4": {
    title: "Exercise 5.4 — FESA Playing-Material Standards",
    mode: "check", start: "standard",
    heading: "Verify Competition Piece Rules (FESA Art. 6)",
    goal: "Toggle the 'Letters: On/Off' button in the top toolbar to compare traditional kanji pieces with beginner aids, then verify FESA Art. 6.",
    questions: [
      { q: "What is the default playing material in official FESA tournaments?", opts: ["Westernized arrow/chess-icon pieces","Traditional 1-kanji or 2-kanji Japanese Shogi pieces","Plastic checker discs"], ans: 1 },
      { q: "When may Westernized or beginner pieces be used in a FESA game?", opts: ["Whenever one player prefers them","Only if BOTH players mutually agree (or specific beginner-section rules allow it)","Never under any circumstances"], ans: 1 }
    ],
    passMsg: "Verified! Traditional 1- or 2-kanji pieces are standard; beginner/international sets require mutual agreement."
  },

  // =========================================================================
  // LESSON 6: Handicap games (Komaochi)
  // =========================================================================
  "6.1": {
    title: "Exercise 6.1 — Build Official JSA Handicap Setups",
    variants: [
      {
        tab: "Lance", mode: "place", start: "standard", removeMode: true, showHands: false, badge: "Handicap 1/5",
        heading: "Set Up Lance Handicap (Kyō-ochi)",
        goal: "Click Uwate's (Gote's) LEFT Lance on 1a to remove it into the box, then click Check Board!",
        expectMissing: ["1a"], hint: "Uwate's left Lance (from Uwate's perspective) is on square 1a."
      },
      {
        tab: "Bishop", mode: "place", start: "standard", removeMode: true, showHands: false, badge: "Handicap 2/5",
        heading: "Set Up Bishop Handicap (Kaku-ochi)",
        goal: "Click Uwate's Bishop on 2b to remove it, then click Check Board!",
        expectMissing: ["2b"], hint: "Gote's starting Bishop sits on 2b."
      },
      {
        tab: "Rook", mode: "place", start: "standard", removeMode: true, showHands: false, badge: "Handicap 3/5",
        heading: "Set Up Rook Handicap (Hisha-ochi)",
        goal: "Click Uwate's Rook on 8b to remove it, then click Check Board!",
        expectMissing: ["8b"], hint: "Gote's starting Rook sits on 8b."
      },
      {
        tab: "2-Piece", mode: "place", start: "standard", removeMode: true, showHands: false, badge: "Handicap 4/5",
        heading: "Set Up 2-Piece Handicap (Nimai-ochi)",
        goal: "Click to remove BOTH Uwate's Rook (8b) and Bishop (2b), then click Check Board!",
        expectMissing: ["8b","2b"], hint: "Remove 8b (Rook) and 2b (Bishop)."
      },
      {
        tab: "4-Piece", mode: "place", start: "standard", removeMode: true, showHands: false, badge: "Handicap 5/5",
        heading: "Set Up 4-Piece Handicap (Yonmai-ochi)",
        goal: "Click to remove Uwate's Rook (8b), Bishop (2b), and BOTH Lances (1a, 9a), then click Check Board!",
        expectMissing: ["8b","2b","1a","9a"], hint: "Remove 8b, 2b, 1a, and 9a."
      }
    ]
  },

  "6.2": {
    title: "Exercise 6.2 — Uwate & Shitate Turn Order",
    mode: "check", start: "handicap", removeInit: ["8b","2b"], turn: "w",
    heading: "Verify First Mover in Material Handicaps vs. Jōsen",
    goal: "This board shows a 2-Piece Handicap (Uwate missing 8b Rook & 2b Bishop). Try playing Uwate's first move (△), then verify the official turn rule.",
    questions: [
      { q: "In a 2-Piece Handicap (Nimai-ochi), who makes the very first move of the game?", opts: ["Shitate (the weaker player, Black ▲)","Uwate (the stronger Handicap Giver, White △)","Determined by Furigoma"], ans: 1 },
      { q: "What about in Jōsen (Fixed Black, 0 pieces removed)?", opts: ["Uwate moves first","Shitate (the weaker player, ▲) moves first","Always a draw"], ans: 1 }
    ],
    passMsg: "Verified! In all material handicaps Uwate (△) moves first; in Jōsen (0 removed) Shitate (▲) moves first."
  },

  "6.3": {
    title: "Exercise 6.3 — Handicap Nyūgyoku Point Adjustment",
    mode: "check", start: "handicap", removeInit: ["8b","2b"],
    heading: "Add Removed Pieces Back to Uwate's Score",
    goal: "In this 2-Piece Handicap (Rook + Bishop removed at start = 10 pts in the box), Uwate holds 15 pts on the board/hand and Shitate holds 29 pts at Impasse.",
    questions: [
      { q: "What is Uwate's official adjusted JSA Nyūgyoku score (15 + removed Rook & Bishop)?", type: "input", placeholder: "Enter number", accept: ["25","25 pts","25 points"] },
      { q: "With Uwate = 25 adjusted pts and Shitate = 29 pts, what is the JSA 24-point verdict?", opts: ["Shitate wins (29 > 25)","Impasse Draw (Jishōgi) — both have ≥ 24 pts (25 + 29 = 54)","Uwate loses because 15 < 24"], ans: 1 }
    ],
    passMsg: "Verified! Removed handicap pieces count toward Uwate's points (15 + 10 = 25 ≥ 24 → Jishōgi draw!)."
  },

  "6.4": {
    title: "Exercise 6.4 — Match Rank Gaps to Handicaps",
    mode: "check", start: "handicap", removeInit: ["8b","2b","1a","9a"],
    heading: "Apply JSA Rank-Gap & FESA Handicap Offsets",
    goal: "Match each player pairing to its official JSA handicap level and FESA rating offset.",
    questions: [
      { q: "Pair 1 has a 3-rank strength gap. Which JSA handicap applies?", opts: ["Lance Handicap","Bishop Handicap (FESA value 1.5)","2-Piece Handicap"], ans: 1 },
      { q: "Pair 2 has an 8-rank strength gap (shown on board above). Which JSA handicap applies?", opts: ["Rook Handicap","2-Piece Handicap","4-Piece Handicap (FESA value 4.2)"], ans: 2 }
    ],
    passMsg: "Verified! 3-rank gap = Bishop Handicap (1.5); 8-rank gap = 4-Piece Handicap (4.2)."
  },

  // =========================================================================
  // LESSON 7: Notation, kifu recording and SFEN
  // =========================================================================
  "7.1": {
    title: "Exercise 7.1 — Replay 6-Ply Bishop Exchange in Western Notation",
    mode: "move", start: "standard", showLog: true,
    heading: "Play All 6 Plies Live & Watch the Move Log",
    goal: "Replay the exact 6-ply Bishop Exchange opening from Exercise 7.1 directly on the board: 1. P-7f, 2. P-3d, 3. P-2f, 4. P-8d, 5. Bx2b+, 6. Sx2b.",
    hint: "Move Sente P 7g→7f, Gote P 3c→3d, Sente P 2g→2f, Gote P 8c→8d, Sente B 8h×2b (Promote +!), Gote S 3a×2b.",
    steps: [
      { prompt: "Ply 1 (Sente ▲): Play P-7f (7g → 7f).", expect: ["P7g-7f"] },
      { prompt: "Ply 2 (Gote △): Play P-3d (3c → 3d).", expect: ["P3c-3d"] },
      { prompt: "Ply 3 (Sente ▲): Play P-2f (2g → 2f).", expect: ["P2g-2f"] },
      { prompt: "Ply 4 (Gote △): Play P-8d (8c → 8d).", expect: ["P8c-8d"] },
      { prompt: "Ply 5 (Sente ▲): Play Bx2b+ (Bishop 8h captures 2b and choose Promote +!).", expect: ["B8h-2b+"] },
      { prompt: "Ply 6 (Gote △): Play Sx2b (Silver 3a recaptures on 2b — both Bishops land on the komadai!).", expect: ["S3a-2b"] }
    ]
  },

  "7.2": {
    title: "Exercise 7.2 — Play Japanese JSA Notation Moves on the Board",
    mode: "move", showLog: true,
    sfen: "lnsgkg1nl/1r5s1/p1pppp1pp/1p4p2/9/2P4P1/PP1PPPP1P/7R1/LNSGKGSNL b Bb 7",
    heading: "Translate & Play ▲４五角打 and △８五歩",
    goal: "Starting right after the 6-ply Bishop Exchange, read the two Japanese JSA moves and execute them live on the board!",
    hint: "▲４五角打 = Sente Bishop drop on 4e (B*4e). △８五歩 = Gote Pawn push to 8e (P8d-8e).",
    steps: [
      { prompt: "Step 1 (Sente ▲): Play ▲４五角打 (click Bishop on Sente's komadai and drop on 4e).", expect: ["B*4e"] },
      { prompt: "Step 2 (Gote △): Play △８五歩 (push Gote's Pawn from 8d to 8e).", expect: ["P8d-8e"] }
    ]
  },

  "7.3": {
    title: "Exercise 7.3 — Encode Official 4-Field SFEN",
    mode: "check", showLog: true,
    sfen: "lnsgkg1nl/1r5s1/p1pppp1pp/1p4p2/9/2P4P1/PP1PPPP1P/7R1/LNSGKGSNL b Bb 7",
    heading: "Verify SFEN Fields Against the Live Board",
    goal: "Inspect the live post-Bishop-Exchange position (rank a at top, file 9 at left, hands Bb, ply 7) and verify the exact SFEN fields.",
    questions: [
      { q: "Encode Rank a (top row, files 9→1) in SFEN (notice 3a is empty!):", type: "input", placeholder: "e.g. lnsgkg1nl", accept: ["lnsgkg1nl"] },
      { q: "What are Fields 2, 3, and 4 (side to move, hands, ply count)?", type: "input", placeholder: "e.g. b Bb 7", accept: ["b Bb 7"] }
    ],
    passMsg: "Verified! Full SFEN: lnsgkg1nl/1r5s1/p1pppp1pp/1p4p2/9/2P4P1/PP1PPPP1P/7R1/LNSGKGSNL b Bb 7."
  },

  "7.4": {
    title: "Exercise 7.4 — Championship Ryū-Ō SFEN & USI Moves",
    mode: "check", showLog: true,
    sfen: "8l/1l+R2P3/p2pBG1pp/kps1p4/Nn1P2G2/P1P1P2PP/1PS6/1KSG3+r1/LN2+p3L w Sbgn3p 124",
    heading: "Inspect Sato vs. Watanabe (19th Ryū-Ō) Live!",
    goal: "The board above renders the exact championship SFEN from the USI spec! Locate the two Dragons (+R and +r) on the board and write the USI move strings.",
    questions: [
      { q: "On which squares do Black's Dragon (+R) and White's Dragon (+r) stand?", opts: ["7b and 2h","8b and 1h","6b and 3h"], ans: 0 },
      { q: "Write the three USI moves (7g→7f, 8h→2b promoting, Gold drop on 2b) separated by spaces:", type: "input", placeholder: "7g7f 8h2b+ G*2b", accept: ["7g7f 8h2b+ G*2b","7g7f, 8h2b+, G*2b"] }
    ],
    passMsg: "Verified! +R is on 7b, +r is on 2h, and the exact USI strings are 7g7f, 8h2b+, and G*2b."
  },

  "7.5": {
    title: "Exercise 7.5 — FESA Article 10 Recording Rules",
    mode: "check", start: "standard", showLog: true,
    heading: "Verify FESA Art. 10 Electronic Recording Rules",
    goal: "Play a move or two on the board to see automatic move recording, then verify FESA Article 10.",
    questions: [
      { q: "Is move recording mandatory in every FESA tournament game (Art. 10.1)?", opts: ["Yes, always mandatory","No — optional unless competition rules require it","Only for Dan players"], ans: 1 },
      { q: "What is required to use an electronic notation device/tablet during a FESA game (Art. 10.2–10.3)?", opts: ["Opponent must not disagree, and the user is responsible that no engine/analysis assistance is available","Only the arbiter's signature","Nothing — any phone app is allowed"], ans: 0 }
    ],
    passMsg: "Verified! Recording is optional unless specified, and electronic devices require opponent non-objection + strict anti-engine compliance."
  },

  // =========================================================================
  // LESSON 8: Shogi clocks, time controls and irregularities
  // =========================================================================
  "8.1": {
    title: "Exercise 8.1 — Shogi Clock Setup & Operation",
    mode: "check", start: "standard", clock: true,
    heading: "Operate the Clock & Verify FESA Art. 8 Rules",
    goal: "Test starting Sente's clock, playing a move on the board, and pressing the clock to switch turns — then verify official clock rules.",
    questions: [
      { q: "Who chooses which side of the board the Shogi clock sits on and starts Sente's clock (FESA Art. 8.1 / 8.5)?", opts: ["Sente (Black)","Gote (White)","The older player"], ans: 1 },
      { q: "Which hand must press the clock after making a move (FESA Art. 8.6)?", opts: ["Either hand","The exact same hand that moved the piece","The left hand only"], ans: 1 }
    ],
    passMsg: "Verified! Gote chooses clock placement & starts Sente's clock; always press with the same hand that moved."
  },

  "8.2": {
    title: "Exercise 8.2 — Byo-yomi, Kire-make & Spoken Countdown",
    mode: "check", start: "standard", clock: true,
    heading: "Compare Time Controls & Spoken Countdown Rules",
    goal: "Test the clock above, then verify Byo-yomi, Kire-make, and the JSA spoken countdown cutoff.",
    questions: [
      { q: "Under spoken Byo-yomi (e.g. 30s or 60s), at what exact spoken word does a player lose on time (JSA §3.1.1)?", opts: ["On '9'","When the final '10' is completely pronounced before the move is completed","5 seconds after '10'"], ans: 1 },
      { q: "What happens if a piece slips on the board during the final second of Byo-yomi?", opts: ["Immediate loss","A clear spoken move before the cutoff can save the move under JSA rules","Clock resets to 10 minutes"], ans: 1 }
    ],
    passMsg: "Verified! Time expires when the final '10' finishes; Kire-make is sudden death with zero Byo-yomi."
  },

  "8.3": {
    title: "Exercise 8.3 — Flag-Fall Claims & Move Completion",
    mode: "check", start: "standard", clock: true,
    heading: "Adjudicate Time-Trouble Claims (FESA Art. 8.8–8.12)",
    goal: "Verify who may claim a flag fall, simultaneous flag-fall verdicts, and when a move beats the flag.",
    questions: [
      { q: "In a FESA game, the arbiter sees a player's flag fall before the opponent notices. What must the arbiter do?", opts: ["Announce flag fall immediately","Stay silent — only the opponent may claim flag fall by stopping the clocks","Add 1 minute"], ans: 1 },
      { q: "Both flags have fallen and it is impossible to verify which fell first (Art. 8.10). Verdict?", opts: ["Sente wins","Gote wins","Draw (immediate replay if tournament rules require)"], ans: 2 }
    ],
    passMsg: "Verified! Players claim flag falls by stopping the clock; arbiter stays silent; unverifiable double flag fall = draw."
  },

  "8.4": {
    title: "Exercise 8.4 — FESA Article 9 Irregularities & Persistent States",
    mode: "check",
    heading: "Inspect an Illegal Board State & Apply FESA Art. 9",
    goal: "Look at the board: Sente illegally has TWO unpromoted Pawns on file 5 (5d & 5f — Nifu!). Even if moves were played later, check FESA Art. 9.4.",
    files: [7,6,5,4,3], ranks: [3,4,5,6,7],
    board: { "5d":["b","P"], "5f":["b","P"], "5c":["w","K"], "5g":["b","K"] },
    questions: [
      { q: "Under FESA Art. 9.4, which THREE persistent illegal states can still be claimed even after subsequent moves?", opts: ["Nifu (double pawn), immobile piece (P/L rank a or N rank a–b), and piece promoted in wrong zone? — specifically: Nifu, immobile piece, and King left in check (plus wrong promotion)","Only Nifu","None — once the opponent moves, all illegalities are waived"], ans: 0 },
      { q: "If a player leaves their King in check and the opponent physically captures the King (Art. 9.5), what is the result?", opts: ["Illegal by the capturer","The game ends immediately as a win for the player who captured the King","Restore 2 moves"], ans: 1 }
    ],
    passMsg: "Verified! Persistent illegal states (Art. 9.4) remain claimable, and capturing an exposed King ends the game immediately."
  },

  "8.5": {
    title: "Exercise 8.5 — Third Parties & Official JSA Precedents",
    mode: "check",
    heading: "Contrast FESA Art. 9.7 vs. JSA §3.3.2 & Precedents",
    goal: "Inspect a checkmated corner position and contrast how FESA and JSA handle third-party observations and game-end confirmation.",
    files: [4,3,2,1], ranks: [1,2,3,4],
    board: { "1a":["w","K"], "1c":["w","P"], "2b":["b","G"], "2c":["b","P"] },
    questions: [
      { q: "Under FESA Art. 9.7, may a spectator point out an illegal move during a live game?", opts: ["Yes, if obvious","No — third-party intervention is strictly prohibited","Only after ply 100"], ans: 1 },
      { q: "Under JSA §3.3.2 (and official precedents like Kubo–Gouda / Abe–Katou), when may a third party intervene?", opts: ["To give tactical hints","Only to flag an indisputable forced game-end (checkmate/illegal move) if both players missed it before game confirmation","Never"], ans: 1 }
    ],
    passMsg: "Verified! FESA Art. 9.7 strictly bars spectators; JSA §3.3.2 allows flagging clear forced ends before confirmation."
  },

  // =========================================================================
  // LESSON 9: Tournaments, JSA regulations and core strategy
  // =========================================================================
  "9.1": {
    title: "Exercise 9.1 — Conduct, Scoring & Draw Replays",
    mode: "check", start: "standard",
    heading: "Verify FESA Art. 11–12 Tournament Rules",
    goal: "Confirm official FESA conduct rules, no-show sanctions, and immediate Sennichite replay rules.",
    questions: [
      { q: "When Sennichite occurs in a FESA tournament game with time remaining (Art. 12.2), what happens next?", opts: ["Half-point draw immediately","Immediate replay with Sente/Gote colors swapped","Sente wins"], ans: 1 },
      { q: "Is consulting a phone engine or outside notes permitted during a tournament game (Art. 11.2)?", opts: ["Only during toilet breaks","Strictly prohibited — subject to forfeiture/expulsion","Allowed for Kyu players"], ans: 1 }
    ],
    passMsg: "Verified! Sennichite triggers a color-swapped replay (Art. 12.2); outside/engine assistance is strictly forbidden."
  },

  "9.2": {
    title: "Exercise 9.2 — Arbiter Penalties, Pairing & Beginner Rules",
    mode: "check", start: "standard",
    heading: "Verify FESA Art. 13–17 Arbiter Rules",
    goal: "Check your knowledge of the FESA arbiter penalty ladder, pairing principles, and beginner tournament threshold.",
    questions: [
      { q: "Below what FESA Elo rating do optional beginner tournament adjustments (Art. 17, e.g. warning on first illegal move) apply?", opts: ["1200","400","2000"], ans: 1 },
      { q: "What is the strongest penalty an arbiter may impose for severe misconduct under FESA Art. 13?", opts: ["Warning only","Expulsion from the tournament","5-minute clock deduction"], ans: 1 }
    ],
    passMsg: "Verified! Beginner threshold = 400 Elo (Art. 17), and arbiter penalties scale from warning up to expulsion."
  },

  "9.3": {
    title: "Exercise 9.3 — JSA Professional Game Regulations",
    mode: "check", start: "standard",
    heading: "Verify JSA Appendix Chapters 1–4 Provisions",
    goal: "Verify the landmark JSA professional match rules from the 81Dojo Appendix.",
    questions: [
      { q: "What is the standard starting hour for official JSA professional games, and what is the late-arrival penalty multiplier?", opts: ["10:00 AM start; 3× elapsed late time deducted from thinking time","9:00 AM start; 1× late time deducted","12:00 PM start; instant forfeit after 5 min"], ans: 0 },
      { q: "If a JSA professional game ends in Sennichite, how much thinking time is restored for the same-day rematch if a player had less than 1 hour left?", opts: ["None","Restored to 1 hour (with the difference added to the opponent too)","Full 6 hours"], ans: 1 }
    ],
    passMsg: "Verified! 10:00 AM start, 3× late penalty, and 1-hour minimum time adjustment on JSA Sennichite rematches."
  },

  "9.4": {
    title: "Exercise 9.4 — Build Classic Shogi Castles on the Board",
    variants: [
      {
        tab: "Classic Mino", mode: "place", showHands: false, strictCount: true, badge: "Castle 1/2",
        heading: "Build Sente's Classic Mino Castle (Mino-gakoi)",
        goal: "Place Sente's four Mino castle guardians: King (2h), Silver (3h), Gold (4i), Gold (5h), plus edge Pawn (1g), 2g Pawn, and 3g Pawn! Then press Check Board.",
        hint: "Classic Mino: K=2h, S=3h, G=4i, G=5h, with Pawns on 1g, 2g, 3g (and L=1i, N=2i already set).",
        files: [6,5,4,3,2,1], ranks: [6,7,8,9],
        board: { "1i":["b","L"], "2i":["b","N"] },
        tray: [["b","K","King"],["b","S","Silver"],["b","G","Gold"],["b","P","Pawn"]],
        expectBoard: { "1i":["b","L"],"2i":["b","N"],"2h":["b","K"],"3h":["b","S"],"4i":["b","G"],"5h":["b","G"],"1g":["b","P"],"2g":["b","P"],"3g":["b","P"] }
      },
      {
        tab: "Gold Yagura", mode: "place", showHands: false, strictCount: true, badge: "Castle 2/2",
        heading: "Build Sente's Gold Yagura Castle (Kin-Yagura)",
        goal: "Place Sente's Gold Yagura fortress: King (8h), Silver (7g), Golds (7h and 6g), plus protective Pawns on 8g and 6f! Then press Check Board.",
        hint: "Gold Yagura: K=8h, G=7h, G=6g, S=7g, Pawns on 8g and 6f (L=9i, N=8i, P=9g already placed).",
        files: [9,8,7,6,5], ranks: [5,6,7,8,9],
        board: { "9i":["b","L"], "8i":["b","N"], "9g":["b","P"] },
        tray: [["b","K","King"],["b","S","Silver"],["b","G","Gold"],["b","P","Pawn"]],
        expectBoard: { "9i":["b","L"],"8i":["b","N"],"9g":["b","P"],"8h":["b","K"],"7h":["b","G"],"6g":["b","G"],"7g":["b","S"],"8g":["b","P"],"6f":["b","P"] }
      }
    ]
  },

  "9.5": {
    title: "Exercise 9.5 — Execute Four Essential Shogi Tesuji",
    variants: [
      {
        tab: "1. Tataki no fu", mode: "move", badge: "Tesuji 1/4",
        heading: "Tataki no fu (Pounding Pawn Sacrifice)",
        goal: "Drop a Pawn directly in front of Gote's Silver on 3d (P*3d) to pull it forward off rank c!",
        files: [5,4,3,2,1], ranks: [2,3,4,5],
        board: { "3c":["w","S"], "3b":["w","G"], "3f":["b","R"] }, handB: ["P"],
        steps: [{ prompt: "Drop Pawn on 3d (P*3d) right at the head of Gote's Silver!", expect: ["P*3d"], keepTurn: true }]
      },
      {
        tab: "2. Tarefu", mode: "move", badge: "Tesuji 2/4",
        heading: "Tarefu (Dangling Pawn Drop)",
        goal: "Drop a Pawn on 2d (one rank short of the promotion zone) threatening an unstoppable Tokin on 2c next turn!",
        files: [4,3,2,1], ranks: [1,2,3,4,5],
        board: { "2b":["w","G"], "3a":["w","K"], "2f":["b","R"] }, handB: ["P"],
        steps: [{ prompt: "Drop the dangling Pawn on 2d (P*2d) — out of Gote's immediate reach yet threatening P2d-2c+!", expect: ["P*2d"], keepTurn: true }]
      },
      {
        tab: "3. Ryōdori", mode: "move", badge: "Tesuji 3/4",
        heading: "Ryōdori (Two-Piece Fork Drop)",
        goal: "Drop Sente's Knight from your komadai to fork Gote's Rook (6b) and Gold (4b) simultaneously!",
        files: [7,6,5,4,3], ranks: [1,2,3,4,5],
        board: { "6b":["w","R"], "4b":["w","G"] }, handB: ["N"],
        steps: [{ prompt: "Drop Knight on 5d (N*5d) to attack both R 6b and G 4b!", expect: ["N*5d"], keepTurn: true }]
      },
      {
        tab: "4. Warichi", mode: "move", badge: "Tesuji 4/4",
        heading: "Warichi no Gin (Splitting Silver Drop)",
        goal: "Gote's two Golds sit side-by-side with a 1-square gap (6a and 4a). Drop Sente's Silver right into the wedge between them!",
        files: [7,6,5,4,3], ranks: [1,2,3,4],
        board: { "6a":["w","G"], "4a":["w","G"], "5d":["b","P"] }, handB: ["S"],
        steps: [{ prompt: "Drop Silver on 5b (S*5b) to fork BOTH Golds on 6a and 4a!", expect: ["S*5b"], keepTurn: true }]
      }
    ]
  },

  // =========================================================================
  // LESSON 10: Elo ratings and Dan/Kyu grades
  // =========================================================================
  "10.1": {
    title: "Exercise 10.1 — FESA Elo Formula & K-Factor",
    mode: "check", showHands: false,
    heading: "Verify K-Factor, Expected Score & Upset Bonus",
    goal: "Player prior rating pr = 1200 (25 games played). Game 1: beats a 1200 opponent. Game 2: upsets a 1600 opponent! Verify the FESA Elo numbers.",
    files: [7,6,5,4,3], ranks: [4,5,6],
    board: { "5e":["b","K"] },
    questions: [
      { q: "What is the FESA K-factor k(1200) for a 1200-rated player?", type: "input", placeholder: "Enter number", accept: ["32"] },
      { q: "Including the under-1800 bonus (+3 per win), what is the total rating gain after beating 1200 (+19) and upsetting 1600 (+83)?", type: "input", placeholder: "e.g. +102", accept: ["102","+102"] }
    ],
    passMsg: "Verified! k(1200) = 32; Game 1 = +19, Game 2 = +83, tournament total = +102 → new rating 1302."
  },

  "10.2": {
    title: "Exercise 10.2 — Performance Ratings & Lower Limits",
    mode: "check", showHands: false,
    heading: "Classify Three FESA Player Profiles (§2–§4)",
    goal: "Apply FESA Elo §2–§4 to identify when Performance Rating, dummy draws, and the soft 400 / hard 1 lower limits trigger.",
    files: [7,6,5,4,3], ranks: [4,5,6],
    board: { "5e":["b","G"] },
    questions: [
      { q: "Player A has only 6 rated games so far (< 9 games). Which calculation applies?", opts: ["Standard Elo delta only","Performance Rating (§2)","Unrated forever"], ans: 1 },
      { q: "Player B scores 5/5 (100% wins) in their debut tournament. What adjustment prevents an infinite Performance Rating?", opts: ["Cap at 1500","Add a virtual 'dummy draw' against their own average opponent rating","Drop the strongest win"], ans: 1 }
    ],
    passMsg: "Verified! <9 games triggers Performance Rating; 100%/0% scores add a dummy draw; soft limit = 400, hard limit = 1."
  },

  "10.3": {
    title: "Exercise 10.3 — Kyu & Dan Grade Promotion Criteria",
    mode: "check", showHands: false,
    heading: "Verify 1 Kyu & 1 Dan FESA Grade Bounds (§7)",
    goal: "Confirm the official FESA Lower Bound (LB), Midpoint (MP), Upper Bound (UB), and Dan-opponent requirements.",
    files: [7,6,5,4,3], ranks: [4,5,6],
    board: { "5e":["b","+R"] },
    questions: [
      { q: "What are the Lower Bound (LB) and Upper Bound (UB) ratings for 1 Dan in the FESA table?", opts: ["LB 1560 / UB 1680","LB 1680 / UB 1800","LB 1800 / UB 1920"], ans: 1 },
      { q: "To earn a 1 Dan promotion under FESA §7a, how many rated games at or above MP (1740) — or LB (1680) — are required?", opts: ["7 games at MP (or 14 at LB), meeting Dan-opponent criteria","1 single game above 1680","50 games"], ans: 0 }
    ],
    passMsg: "Verified! 1 Dan = LB 1680 / MP 1740 / UB 1800 (#MP 7 or #LB 14, with Dan opponent requirements)."
  },

  "10.4": {
    title: "Exercise 10.4 — Minimum Rated Time Controls & Handicaps",
    mode: "check", showHands: false,
    heading: "Adjudicate Three FESA Rating Eligibility Cases",
    goal: "Check FESA Art. 15.4 and Elo §6/§8 on minimum time controls, Sennichite draws, and handicap offsets.",
    files: [7,6,5,4,3], ranks: [4,5,6],
    board: { "5e":["b","+B"] },
    questions: [
      { q: "Format A uses 10 min + 20s Byo-yomi. Is it eligible for FESA rating?", opts: ["Yes","No — below the FESA minimum (20 min + 40s or 30 min + 30s)"], ans: 1 },
      { q: "Format B ends in Sennichite and is replayed. Which game is rated under FESA Elo §6?", opts: ["Both games","Only the original draw (not the replay)","Only the replay"], ans: 1 }
    ],
    passMsg: "Verified! Format A is unrated (<20+40s / 30+30s); Format B rates only the original draw; handicap offsets apply symmetrically."
  },

  // =========================================================================
  // CAPSTONE: Complete Playable 9×9 Official Game Board
  // =========================================================================
  "cap1": {
    title: "Capstone Part 1 — Setup, Furigoma & Clock Launch",
    mode: "sandbox", start: "standard", furigoma: true, clock: true, showLog: true,
    sandboxCheck: true, minMoves: 2, sandboxCheckLabel: "Verify Game Launch (2+ Plies)",
    heading: "Run Furigoma, Start Clock & Play Opening Moves",
    goal: "Toss 5 Pawns with Furigoma, choose Even or Handicap setup, start Sente's clock, and play at least 2 opening plies on the full 9×9 board!"
  },
  "cap2": {
    title: "Capstone Part 2 — Play & Record a Live Official Game",
    mode: "sandbox", start: "standard", clock: true, showLog: true,
    sandboxCheck: true, minMoves: 6, sandboxCheckLabel: "Verify Kifu (6+ Plies Recorded)",
    heading: "Full 9×9 Official Shogi Board + Live Kifu Recorder",
    goal: "Play a full game (or replay an entire game from start to finish) for both sides. Every legal rule — promotions, komadai drops, Nifu, Uchifuzume, checkmate — is enforced automatically!"
  },
  "cap3": {
    title: "Capstone Part 3 — Live Kifu Audit & SFEN Generator",
    mode: "sandbox", start: "standard", showLog: true,
    sandboxCheck: true, minMoves: 4, sandboxCheckLabel: "Audit & Verify Live SFEN",
    heading: "Play to Your Turning Point & Copy Exact SFEN",
    goal: "Play at least 4 plies to reach a critical middlegame/endgame position, audit the 4-field SFEN below (every rank sums to 9, 40 pieces total), and press Copy SFEN."
  },
  "cap4": {
    title: "Capstone Part 4 — Kansou-sen Review & Elo Check",
    mode: "sandbox", start: "standard", showLog: true,
    heading: "Replay Critical Variations & Verify Post-Game Elo",
    goal: "Use the full board to test alternative lines from your game (Kansou-sen), and confirm the final FESA Elo check below.",
    questions: [
      { q: "After a 1200-rated player (k=32) wins an even rated game against a 1200-rated opponent, what is their new rating (including the +3 under-1800 bonus)?", type: "input", placeholder: "e.g. 1219", accept: ["1219"] }
    ],
    passMsg: "Capstone verified! 1200 + 16 + 3 = 1219. Congratulations on completing the Shogi Capstone!"
  },

  // =========================================================================
  // LESSON 11: Famous Classic Shogi Puzzles (All 6 Playable vs Auto-Gote!)
  // =========================================================================
  "11.1": {
    title: "Puzzle 11.1 — Mirror-Silver Horse Sacrifice (Mate in 3)",
    mode: "puzzle", badge: "Playable 3-Ply",
    heading: "Play & Solve: Mirror-Silver Horse Sacrifice",
    goal: "Sente (▲) to move and checkmate in 3 plies! Play directly on the board — Gote (△) defends automatically. (Every Sente move must be check.)",
    files: [7,6,5,4,3,2], ranks: [1,2,3,4,5],
    board: { "5a":["w","K"], "6a":["w","S"], "4a":["w","S"], "5c":["b","+P"], "2e":["b","+B"] },
    handB: ["S"],
    tree: {
      "+B2e-5b": { reply: "S6a-5b", next: { "S*6b": "MATE" } }
    },
    wrongNotes: {
      "S*6b": "Gote simply captures S6ax6b (or escapes via 4b) — both Silvers still guard the King!",
      "S*4b": "Gote simply captures S4ax4b (or escapes via 6b) — deflect one Silver first!"
    },
    hint: "Sacrifice your Dragon Horse (+B) right in front of Gote's King on 5b (defended by +P 5c)!"
  },

  "11.2": {
    title: "Puzzle 11.2 — Narazu no Myōshu: Unpromoted Silver (Mate in 3)",
    mode: "puzzle", badge: "Playable 3-Ply",
    heading: "Play & Solve: The Unpromoted Silver Twist",
    goal: "Zero pieces in hand! Play Sente's unique 3-ply forcing mate on the live board — watch your promotion choice on Move 1!",
    files: [5,4,3,2,1], ranks: [1,2,3,4],
    board: { "1b":["w","K"], "1a":["w","L"], "1c":["w","P"], "2c":["w","P"], "3a":["w","N"], "3b":["b","S"], "4c":["b","B"] },
    handB: [],
    tree: {
      "S3b-2a=": { reply: "K1b-2b", next: { "B4c-3b+": "MATE" } }
    },
    wrongNotes: {
      "S3b-2a+": "Promoting turns Silver into a Gold, which CANNOT attack 1b diagonally backward — not even check!",
      "B4c-3b=": "An unpromoted Bishop on 3b cannot check 2b orthogonally — you must promote (+) on Move 3!"
    },
    hint: "Move S3b → 2a and click DECLINE (= 不成) so it checks 1b backward and uncovers B 4c!"
  },

  "11.3": {
    title: "Puzzle 11.3 — Kado no Sutegoma: Corner Deflection (Mate in 3)",
    mode: "puzzle", badge: "Playable 3-Ply",
    heading: "Play & Solve: Corner Silver Deflection",
    goal: "Gote's Gold on 2b guards both 1b and 2a. Choose the exact piece to sacrifice first from your komadai!",
    files: [4,3,2,1], ranks: [1,2,3,4],
    board: { "1a":["w","K"], "2b":["w","G"], "3a":["w","S"], "1c":["w","P"], "2d":["b","N"], "3c":["b","N"] },
    handB: ["R","S"],
    tree: {
      "S*1b": { reply: "G2b-1b", next: { "R*2a": "MATE" } }
    },
    wrongNotes: {
      "R*1b": "After 1... G2b-1b, you only have a Silver left — and S*2a does NOT check 1a sideways!",
      "N2d-1b+": "Leaving 2d abandons the defense of 1b, so Gote plays K1ax1b!",
      "N3c-2a+": "2a becomes undefended after N3c moves, so Gote plays K1ax2a!"
    },
    hint: "Sacrifice the Silver on 1b first (defended by N 2d) so you still hold the Rook for 2a!"
  },

  "11.4": {
    title: "Puzzle 11.4 — Uchifuzume Kaihi: Pawn-Drop Paradox (Mate in 5)",
    mode: "puzzle", badge: "Playable 5-Ply",
    heading: "Play & Solve: The Pawn-Drop Mate Paradox",
    goal: "Try P*1b if you dare — the board will block illegal Uchifuzume! Find the 5-ply forcing sequence that makes P*1b legal.",
    files: [4,3,2,1], ranks: [1,2,3,4],
    board: { "1a":["w","K"], "2a":["w","L"], "3a":["w","B"], "1c":["w","P"], "2d":["b","N"], "3c":["b","S"] },
    handB: ["N","P"],
    tree: {
      "N*2c": {
        reply: "L2a-2c",
        next: {
          "P*1b": {
            reply: "K1a-2a",
            next: { "S3c-3b+": "MATE" }
          }
        }
      }
    },
    wrongNotes: {
      "S3c-2b+": "Gote's Bishop on 3a or Lance on 2a captures 2b, or King escapes!",
      "S3c-3b+": "Wait until Gote's King is forced onto 2a!"
    },
    hint: "1. Drop your Knight on 2c (N*2c) to pull Gote's Lance off 2a — then 2. P*1b is no longer Uchifuzume!"
  },

  "11.5": {
    title: "Puzzle 11.5 — Mino-Kuzushi: Cracking the Mino Castle (Mate in 5)",
    mode: "puzzle", badge: "Playable 5-Ply",
    heading: "Play & Solve: Cracking the Classic Mino Castle",
    goal: "Crack Gote's intact Classic Mino castle in 5 plies! Watch why S*7a succeeds where G*7a fails.",
    files: [9,8,7,6,5], ranks: [1,2,3],
    board: {
      "8b":["w","K"], "7b":["w","S"], "6a":["w","G"], "5b":["w","G"],
      "9a":["w","L"], "8a":["w","N"], "9c":["w","P"], "8c":["w","P"], "7c":["w","P"],
      "5a":["b","+R"], "6c":["b","N"]
    },
    handB: ["S","G"],
    tree: {
      "S*7a": {
        reply: "G6a-7a",
        next: {
          "+R5a-7a": {
            reply: "K8b-9b",
            next: { "G*8b": "MATE" }
          }
        }
      }
    },
    wrongNotes: {
      "G*7a": "After 1. G*7a K8b-9b, Gold on 7a cannot defend 8b diagonally backward — Gote escapes!",
      "G*8b": "8b is occupied by Gote's King!"
    },
    hint: "Drop Silver on 7a (S*7a) behind the Mino Silver! After 1... G6a-7a, crash in with +R5a-7a (defended by N 6c)!"
  },

  "11.6": {
    title: "Puzzle 11.6 — Renzoku Sutegoma: Twin-Lance Double Sac (Mate in 5)",
    mode: "puzzle", badge: "Playable 5-Ply",
    heading: "Play & Solve: Twin-Lance Battery Double Sacrifice",
    goal: "Sacrifice BOTH pieces in hand on consecutive turns to unmask and unleash Sente's stacked Twin-Lance battery (L 2d + L 2e)!",
    files: [4,3,2,1], ranks: [1,2,3,4,5],
    board: {
      "1a":["w","K"], "2b":["w","G"], "3a":["w","G"], "4b":["w","R"], "1d":["w","P"],
      "1c":["b","P"], "2d":["b","L"], "2e":["b","L"]
    },
    handB: ["R","S"],
    tree: {
      "S*1b": {
        reply: "G2b-1b",
        next: {
          "R*2a": {
            reply: "G3a-2a",
            next: { "L2d-2a+": "MATE" }
          }
        }
      }
    },
    wrongNotes: {
      "L2d-2b+": "Gote's Rook on 4b captures R4bx2b, keeping G 3a intact and shutting down file 2!",
      "R*1b": "After 1... G2b-1b, you only have a Silver left — S*2a is not even check!"
    },
    hint: "1. S*1b pulls G 2b off file 2, unmasking L 2d + L 2e. 2. R*2a (supported by L 2d!) pulls G 3a onto 2a!"
  }
};
