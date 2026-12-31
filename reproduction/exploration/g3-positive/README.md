# Partial g3 opening proof checkpoint — private
This is not a complete solution of 1.g3, nor a replacement for the existing 13-ply 1.Nc3 starting-position proof.

Every JSON certificate starts immediately after 1.g3 plus the filename's Black first reply. Exactly one legal White move is specified at each White node; every legally available Black response must be listed. Every leaf is a terminal White king catch. The direct replay includes the original three-metric tie robustness argument: no actual relocations occur, and potential Black non-king strikes must be masked by mandatory hunt/catch. Black promotions are absent, so no underpromotion replies omitted. Verify independently with `node audit.cjs`; it requires only Node.js and includes the independent algebraic-coordinate rule generator used in original public proof.

The proof-generation programs are included as historical search records, not as general minimax lower-bound solvers. Run them with a directory containing their parent candidate-rules.cjs. They impose selective White widths and prune relocation opportunities; "no restricted catch strategy" or "unknown" are NOT global negative results. The earliest fast search's horizon shortcut was overly conservative (missed some valid quiet Black moves when Black predator was already adjacent to White king), so even an exhausted restricted search must not be promoted to negative evidence. Checked positive branches are unaffected.

The original published rules: https://crashchess.com/guides/predator-chess-rules. The proof archive is included in this distribution.

Verified new certificates:

- e7e6 — h2h4, maximum 13 plies, 22 nodes, 5 terminal White catches.
- d7d5 — b1c3, maximum 15 plies, 748 nodes, 142 terminal White catches.
- g8h6 — b1c3, maximum 15 plies, 3,654 nodes, 714 terminal White catches.
- f7f5 — b1c3, maximum 15 plies, 4,050 nodes, 813 terminal White catches.
- c7c5 — f1h3, maximum 17 plies, 34,810 nodes, 7,058 terminal White catches.
- g8h6 — f1h3, maximum 17 plies, 32,682 nodes, 6,354 terminal White catches.
- d7d5 — f1h3, maximum 17 plies, 24,394 nodes, 4,845 terminal White catches.
