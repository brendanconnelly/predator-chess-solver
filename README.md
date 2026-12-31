# Predator Chess: a 13-ply solution and reproducible engine

**Brendan · Jack · Zach**

A computational study of Predator Chess, with substantial computation, solver implementation and verification assistance from OpenAI ChatGPT (Dot) and multiple AI agents. The human contributors motivated the investigation and analyzed moves. This is an independent research artifact, not a claim of external refereeing, institutional affiliation, or priority.

## Result and scope

Under the explicitly specified variant model, White has a strategy from the normal starting arrangement that forces a king catch within **13 half-moves (7 White turns)** via 1.Nc3. A separate complete finite-horizon defensive policy survives through ply 11 after every legal White first move. Together, these establish exactly 13 plies for the fastest guaranteed White win under that model. This is a weak solution of the initial position and a proof of its minimax win length; it is not a strong solution of all positions.

The 404-leaf winning strategy contains no predator relocation, castling, en passant or promotion. The lower-bound model provides White with all king-safe nearest relocation outcomes across three distance metrics and arbitrary ties. The release's game rules use Chebyshev distance and board-order ties; this fixes ambiguous details of the variant. The generated lower bound is independently replayable. The original release-derived audit and final rules-independent replay both cover all twenty opening branches; see the complete numeric receipts.

There are also finite forced-stalemate examples and a reachable four-piece draw with both kings and both predators. The latter assumes infinite play is a draw; the stalemate examples do not. These are counterexamples to a universal "every position is won" claim.

The V8 practical engine and proof search are time-limited. An unknown result is **not** a draw or a disproof. V8 established 16 of 24 held-out positions vs. V7's 13 under identical recursive-node limits, and tied the paired match 8–8. It is not proven universally optimal or stronger in head-to-head play. V9 preserves the V8 practical search and adds sound geometric horizon pruning to the proof search; the separate 60-, 32-, and 48-root comparisons show identical fixed-budget proof outcomes and less work per recursive call. See the manuscript and solver receipts.

## Open the V9 browser engine locally

Requires Python 3 and a modern browser. No install, API keys, account, network requests, or third-party packages are needed for the engine itself.

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/app/ . The board and proof/analysis workers work locally. Start a new game as White to follow the winning strategy, use the exact endgame example or load a FEN (X/x are predators). The external rule-guide and online engine links are optional references.

[Live engine](https://brendanconnelly.com/predatorchess/)

## Reproduce the computational results

Requires Node.js 18+ (benchmark receipts used Node 24), POSIX shell and Python 3. Full four-piece audits also require a C++17 compiler, e.g. g++. No third-party JavaScript packages needed.

```sh
python3 tools/check_hashes.py
bash tools/verify.sh quick
bash tools/verify.sh full
```

Quick: verifies the complete upper certificate independently; no Black relocation-strike ambiguity; both composed draw examples and reachable four-piece path; production-style worker protocol examples. Full: adds all 20 dense lower-bound certificate branches, independent forward four-piece classification consistency, an independent second four-piece classifier, and all V8 benchmark modes. Lower-bound and benchmark counts can take minutes; timers vary by hardware. Scripts that generate results run in an isolated temporary copy, not over the frozen receipts.

For a deliberately additional, potentially slow rules-independent whole-game lower-bound verification:
```sh
cd reproduction/upper-lower/scientific-supplement
node independent/run-all.cjs ../../dense
```
The original release-derived verification fully covered all 20; the independent implementation has now also fully replayed all twenty branches, with 20,919,406 recursion calls. See the final receipts and summary under the supplement's independent/ directory. The full independent replay command is provided to reproduce this separate audit.

## Repository map

- `app/` exact ten V9 live chess assets, plus a local research-reference page. Assets were independently matched byte-for-byte against the public deployed engine.
- `reproduction/upper-lower/scientific-supplement/`: winning certificate, independent coordinate rule engine, lower-bound independent reader and audit receipts.
- `reproduction/dense/`: dense lower-bound defensive policies for all 20 initial moves, release-derived checker and union relocation model.
- `reproduction/draw/`: forced draws, reachable draw path, independently implemented retrograde classifier.
- `reproduction/bench/`: archived V7 and V8 comparison, frozen input set, recorded independent witness checks, four-piece audit, and worker smoke fixtures.
- `reproduction/solver-experiments/`, `reproduction/solver-independent/` and `reproduction/solver-fresh/`: proof search optimization benchmarks including a rejected history-ordering experiment and verified structural frontier improvement.
- `reproduction/exploration/`: separately scoped 1.g3 and 2.Bh3 experiments only. The eleven earlier conditional Bh3 proofs and seven further positive subtrees cover sixteen distinct Black first responses; the bounded g3/Bh3 defense through ply 15 is not a solution of that opening. Its earlier 13-ply bound was independently replayed; the stronger 15-ply certificate was replayed by the release-derived checking kernel, not fully by the second kernel.
- `paper/`: final manuscript and associated materials.
- `PROVENANCE.md`: original archive provenance and version scope.

No permanent open-source license has been selected; the absence of a license file is not an affirmative license grant. Contributors must decide on licensing before reuse. The file is prepared for review and a possible GitHub publication, not already uploaded.
