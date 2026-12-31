# The bishop-to-d7 lure after g3

Conditional positive result: from the standard start, if Black answers
1.g3 with any of a6, a5, b6, b5, Na6, Nc6, c6, e5, f6, h5, h6,
White can choose 2.Bh3 and force a king catch within 13 total half-moves.
(The original first move Nc3 also forces a win within that bound against all replies.)
See `bait-*.json` for the full constructive strategies with the legal Black
response trees. Together these 11 partial strategy trees have 5,899 nodes
and 1,113 terminal White catches. No chosen relocation and no geometrically
possible Black nonking strike occurs anywhere in these verified trees.
For the other nine Black first replies (c5, d5, d6, e6, f5, g5, g6, Nf6, Nh6) this packet makes no claim of a winning
strategy or losing position. In particular the Bishop order is not a universal
13-ply strategy: a different team's lower proof supplies a delaying Black line.

The common motif appears in 1.g3 e5 2.Bh3 Nf6 3.Bxd7+ Xxd7 4.a3
Xxd2 5.Kxd2. The Black predator must react to the ordinary bishop check, and
once baited onto d7 it is drawn toward the White king by the d2 pawn.
A Black ...e6 can close the h3-d7 diagonal, so the superficial tactic is not
forced regardless of Black's defense.

Verification: unpack from the zip root, cd g3; run
`for f in bait-*.json; do node audit-g3.cjs "$f"; done`.
The verifier independently checks legality of the opening prefix, every
White choice, completeness of every Black response set, guarded king catch
terminal conditions, all move depths, and absence of relocation (including
otherwise possible alternative Black strikes). These are formal tests of the
specific strategy in the documented rules, not tests of every possible g3
strategy. Generator bait.cjs admits only relocation-free, catch-terminal
strategies; search timeouts and exhausted restricted searches are not losses.
