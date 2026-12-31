# Predator Chess: a constructive starting-position win
December 30, 2026

**Claim.** Under the rules described in [Crash Chess's Predator Chess guide](https://crashchess.com/guides/predator-chess-rules), with ordinary legal king safety except for the explicit unconditional compulsory king–predator catch, White can force a victory in at most 13 half-moves from the normal starting arrangement by playing 1.Nc3. This is an upper bound, not a claim of shortest possible win. It establishes the starting outcome and winning strategy (a weak solution), not every arbitrary game's outcome.

The certificate is a nested tree of [algebraic move coordinate, subtree] pairs. At every White node there is exactly one chosen legal move. At every Black node the listed moves must equal the entire set of legal moves, with no duplicates. Every empty subtree is an actual White king catch. No line uses an ordinary predator relocation, promotion, castling or en passant. Thus the metric or tie-break for nearest-square relocations cannot affect this strategy. It relies on the documented rule making king catches mandatory and winning even when ordinarily unsafe.

## Verify locally
Requires only Node.js (no packages, network or other chess engine).
Unzip and open a terminal in the folder, then run:
```
node audit.cjs solved-start-data.json
```
The standalone algebraic-coordinate move generator, independent of the site's production engine, verifies the entire tree and writes a JSON audit. The expected result is 2,368 tree nodes; 1,184 White nonterminal nodes; 780 Black nonterminal nodes; 404 terminal White catches; longest branch 13 plies; zero predator relocations. The six shortest terminal branches end at ply 7, 320 at ply 9, 47 at ply 11, and 31 at ply 13. All 20 first Black replies are covered. The certificate SHA256 is d21d10937f2459e461214c36d9780048fa369e4301053e3ea922678a5f26209f.

The public interactive engine is linked from the top-level README. Start a new game as White and enter each actual Black reply, then follow the verified next White move. The application also verifies its compiled policy at runtime.

The result was checked by separate independent move oracles, exhaustive strategy-tree replay, two versions of the production rules, and the actual engine's policy traversal. It is independent work, not affiliated with or endorsed by Crash Chess. It has not been externally refereed; any implementation/interpretation discrepancy with the publisher's actual game should be checked.

## Additional relocation robustness check
Run `node relocation-scope.cjs`. This uses a copy of the independent
algebraic-coordinate rules with the pseudo-legal generator exported.
It checks every Black interior node for possible non-king strikes
against White's predator before checking king safety or compulsory
moves. Expected: 780 Black nodes, zero such strikes. Thus the
relocation convention cannot affect a missing Black legal move,
in addition to having no relocation in any actual strategy branch.

Published technical report: linked from the top-level README.
Research and verification code were produced using OpenAI ChatGPT and
multiple AI agents at Brendan's direction. This is a
self-published technical result, not a peer-reviewed paper or a
claim of externally established priority. This historical artifact predates the final manuscript’s first-name author credits. No institutional endorsement is claimed.
