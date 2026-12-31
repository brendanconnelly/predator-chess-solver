# Thirteen plies in Predator Chess
### A weak solution of the initial position and an exact four-piece endgame

**Brendan, Jack, Zach**  
Research draft for author review · December 2026 · Not peer reviewed

## Abstract

White can force a win from the standard Predator Chess opening in seven White moves. Seven is optimal: a strategy beginning **1.Nc3** wins by ply 13 against every Black reply, and a separate family of defenses prevents a White win through ply 11 after each of the twenty possible openings. The two bounds hold despite an ambiguity in the published relocation rule, for three specified distance metrics and every tie choice. This does not solve every position. In particular, a legal 54-ply sequence reaches a four-piece position from which neither player can force a win. We classify the entire king-and-predator versus king-and-predator subgame: 12,225,640 of 13,660,584 normalized placements are draws if infinite play counts as a draw. We also distinguish partial evidence for 1.g3 from a winning opening proof and test what the tactical solver can certify away from its opening book.

## 1. Rules and scope

Start with the orthodox board, replacing the queens on d1 and d8 with predators, written **X** and **x**. Use the ordinary moves of the other pieces, including king safety, castling and en passant; promotion is to a queen in the stated model. A predator slides like a queen but does not give check. It may eat only an enemy pawn, knight or bishop. At the start of each turn apply this priority:

1. If the king is adjacent to the enemy predator, the king must catch it and wins immediately, even in check or if the destination is guarded.
2. Otherwise, if the player's predator has any legal meal, choose one; no other move is available.
3. Otherwise play a legal move. A nonking ordinary piece striking the enemy predator displaces it to a nearest empty square. A player wins by checkmate or by having their predator eat all twelve opposing starting flock pieces. Stalemate is a draw.

The creator's public guide [1] does not specify a distance metric or a tie-break for displacement. The playing engine uses Chebyshev distance (king steps), with a fixed square order. Our opening theorem does not depend on that particular tie-break: the proof covers Chebyshev, Manhattan and Euclidean nearest squares with arbitrary choices among ties. It is not a claim about every conceivable interpretation of “nearest,” hidden app behavior, or third-party software. For nonterminating endgames we state the draw convention separately.

## 2. The opening theorem

**Theorem 1.** From the initial board White can force victory in at most 13 plies, and cannot force victory sooner. One optimal first move is 1.Nc3; uniqueness is not asserted.

A ply is one player's move. A certificate is a tree of positions, not an engine evaluation or a single best line. For a White win it is enough to give one legal move at each White node, but at each Black node every legal reply must appear. At each leaf the checker must recognize a White win. Induction from leaves to root then proves the bound: taking the maximum over Black replies accounts for a defender deliberately prolonging the game.

**Upper bound.** The White strategy has 2,368 nodes when paths are counted separately: 1,184 White decisions, 780 Black decisions and 404 terminal king catches. All twenty Black first replies are included. Of the leaves, 6 occur at ply 7, 320 at ply 9, 47 at ply 11 and 31 at ply 13. All longest paths start 1.Nc3 Nf6. These are path counts, not probabilities or a classification of all White strategies.

For a short illustration, **1.Nc3 e5 2.h4 Xxh4 3.Nd5 Xxf2 4.Kxf2**. Moving the e-pawn opens the d8–h4 diagonal. The offered h-pawn draws the predator to h4; the f-pawn then draws it beside the White king. A defender need not volunteer 1...e5. The certificate covers 1...Nf6 with 2.Nb5 and 1...c6 with 2.Na4, among other replies. The complete tree contains no displacements, promotions, castling or en passant. A separate geometric audit finds no possible Black nonking strike on White's predator at any of its 780 Black nodes, so unselected relocation ties cannot hide a Black reply.

**Lower bound.** Reverse the quantifiers. For *each* legal White first move, select one legal Black defense and enumerate *every* subsequent White move. Black answers 1.Nf3 with 1...Nc6 and every other first move with 1...Nf6. There are nine further plies to check after each first-move pair. The verifier rejects a White catch, feast or checkmate through ply 11, including mate delivered on the last White move. At a checked Black horizon it requires a legal escape; a stalemate is not a White win. Black's survival strategies need not win the rest of the game.

The lower verifier gives White *all* king-safe nearest-square outcomes under the union of the three metrics, even allowing the choice to change from move to move. Black's selected defenses, including needed last-ply evasions, require no displacement. Surviving against this enlarged White move set establishes the lower bound for every specified convention. The primary replay made 3,288,878 recursive calls. White can win only on a White move (mate counts on the move delivering it), so ruling out ply 11 rules out any win guarantee before ply 13. Together with the upper bound this proves the theorem.

**Verification scope.** A separate coordinate-based move generator replayed the entire upper tree and the full lower certificates for all twenty White openings, not a sample. Its lower replay visited 20,919,406 nodes, including 17,625,412 horizon states and 107,087 horizon check tests. It accounted for 3,048 White displacements and no selected Black displacement. Its visit count differs from the primary checker's because the implementations count internal work differently. Independent here means separate software implementations, not outside human review.

## 3. Draws are reachable

**Theorem 2.** With only the two kings and two predators remaining, and neither side having already feasted, exactly 12,225,640 of 13,660,584 normalized legal placements are draws when unending play is scored as a draw. A drawn placement is reachable from the normal start.

Normalize by recording the side to move as “us”; place both kings and both predators on distinct squares with the kings nonadjacent. There are 64 × 63 − 420 ordered pairs of distinct nonadjacent king squares: the 420 forbidden ordered adjacencies follow from the kings’ legal step geometry. Then there are 62 × 61 ways to place the distinct predators. This counts placements, not histories or frequencies of actual play. With no flock there can be no further meals; with no nonking ordinary piece there can be no relocation. A king catch ends play. There is no castling, en passant or check in this material class. Feast counters below twelve remain unchanged.

| Side-to-move outcome | Exact distance | Placements |
| --- | ---: | ---: |
| Win | 1 ply | 1,434,720 |
| Loss | 2 plies | 72 |
| Win | 3 plies | 152 |
| Draw | No forced finish | 12,225,640 |

First mark all immediate catches W1. Among the remainder, mark a position L2 if it has at least one move and every move gives the opponent W1. Mark W3 if it can give the opponent L2. An exhaustive scan of the remaining positions establishes two facts: none can move to L2, and each has a move that stays in the remaining set. Thus either player can avoid losing. If the opponent leaves the set, the player to move has a known win; if neither leaves, play continues. An independent geometric enumeration gave the same counts and scanned 316,243,840 outgoing edges from positions without an immediate catch. There are no stalemates within this four-piece class.

**A reachable witness.** The included 54-ply legal sequence, with no displacement, ends with White king f4, predator f5; Black king b6, predator g1; White to move, meal counts 5 and 4. It is one of the draws (about 89.5% of this material class). One continuation is **Xf6, ...Xh1, Xf5, ...Xg1**, returning to the same placement and mover. The cycle alone would not prove that either side can avoid defeat: that is what the closure computation establishes. The path to this position is cooperative, not optimal White opening play. We do not attribute a threefold-repetition or fifty-move rule to the official app.

**A finite draw without any repetition convention.** Place White king f8, predator c8, rooks a7 and b7; Black king h8, predator a8, knight b8. With White to move and zero prior meals, the compulsory Xxb8 is the sole legal move. Black's predator cannot eat either rook or the opposing predator; the White king covers g7 and g8, and the b7-rook covers h7. The Black king is not checked: stalemate. This is a composed, locally legal example. We have not established reachability of this particular diagram from the initial position.

## 4. Other openings and engine strength

**Is 1.g3 another solution?** The move clears g2 for **2.Bh3**, placing the bishop on the h3–d7 diagonal. Winning continuations have been certified against 16 of 20 Black first replies: 14 using 2.Bh3 and two using a different second move (2.h4 after ...e6; 2.Nc3 after ...f5). Against 1...Nf6, 1...d6, 1...g6 and 1...g5 no winning continuation from 1.g3 has yet been established here. A useful stress test is **1.g3 Nf6 2.Bh3 e6**: e6 blocks the diagonal, and Black can prevent a White win through ply 15 in the primary replay. That bounds this plan; it does not refute 1.g3, or even show this line draws. Four missing defenses cannot be averaged away.

**After 1.g3 Nf6 2.Bh3 e6.** White to move; uppercase pieces are White.

```board
8 r n b x k b . r
7 p p p p . p p p
6 . . . . p n . .
5 . . . . . . . .
4 . . . . . . . .
3 . . . . . . P B
2 P P P P P P . P
1 R N B X K . N R
  a b c d e f g h
```

**Is the playing engine a general solver?** No. The opening certificate is a weak solution: it resolves a specified start. The four-piece tablebase is exact within its material class. Outside those sources, the engine uses a bounded adversarial search, move ordering and cached results. Its tactical proof mode verifies forcing lines rather than assigning neural-network win probabilities. A budget timeout returns *unknown*, never an inferred draw.

On 24 predetermined, off-book, legally reached positions, V7 and V8 were each given a 12,000-recursive-call ceiling per position and a nine-ply horizon. V7 proved 13 outcomes (5 wins, 8 losses for the side to move); V8 proved 16 (6 wins, 10 losses), retaining the prior 13. Total calls fell from 158,702 to 110,612 (30.3%). All 16 positive claims passed a separate witness check. These counts characterize this test, not all positions. On a second set of 32 off-book positions at the same budget, V7 proved 9 and V8 proved 18, with no prior proof lost and all 18 replayed by a separate checker; recursive calls fell from 308,955 to 177,478. At 4,096 ordinary-search nodes the versions chose identical moves and scores on all 24. Sixteen color-swapped games at 600 nodes per move ended 8–8: this establishes a proof-coverage gain, not greater practical playing strength.

V9 filters impossible checks at the search horizon. On 48 fresh positions it retained the same 33 decisive outcomes and 343,509 proof calls, ran 7.8% faster in aggregate, and resolved 31 rather than 29 under a 180 ms limit. A separate audit of 179,665 legal moves found no missed checks. These measurements do not establish a match-strength gain.

## 5. Reproduction and attribution

Use the source package, not a score from the website. From the repository root try `bash tools/verify.sh quick` first, then `bash tools/verify.sh full`. The scripts use Python 3, Node.js and (for full mode) a C++17 compiler. To run the individual checks, including the alternate exhaustive lower replay, use the commands below. The parentheses keep each working directory local to one command.

```sh
S=reproduction/upper-lower/scientific-supplement
(cd "$S/upper" && node audit.cjs solved-start-data.json)
(cd reproduction/dense && node verify-dense.cjs)
node "$S/independent/run-all.cjs" "$PWD/reproduction/dense"
(cd reproduction/draw && node check-reach-standalone.cjs)
(cd reproduction/draw && node draw-example.cjs)
(cd reproduction/draw && c++ -O3 -std=c++17 retro-independent.cpp -o retro && ./retro)
(cd reproduction/bench && node arb.cjs proof && node arb.cjs sound)
```

The expected fingerprints are the 404 catches and depth 13 for the upper proof, all twenty successful survival checks for the lower proof, and the four tablebase counts above. The full alternate lower checker is computationally intensive. The archive contains moves and witness data as well as code. A duplicate implementation lowers the risk of a shared programming error; it cannot eliminate a shared misunderstanding of the rules.

**Contributions and status.** Brendan directed the investigation and proposed testing 1.g3/2.Bh3 and asking whether draws are possible. Jack and Zach analyzed moves and helped motivate the thought experiment. AI assistants developed the solver and checking software, ran the computations, compared implementations and drafted this text. No outside verification, peer review, priority or affiliation is claimed. This draft is for the named authors' review.

**References.** [1] Crash Chess, [Predator Chess Rules: The Complete Guide](https://crashchess.com/guides/predator-chess-rules), creator's variant rules. [2] [Opening certificate and project notes](https://brendanconnelly.com/predatorchess/research/), project reference.
