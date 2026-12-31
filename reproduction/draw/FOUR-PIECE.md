# Independent exact four-piece draw verifier

The attached 54-ply move list is a cooperative legal game from the ordinary
starting board. It reaches
`8/8/1k6/5X2/5K2/8/8/6x1 w - - 0 28 5,4`
with both kings and predators and no other pieces. Independently replay:
`node check-reach-standalone.cjs`. No relocations happened along the path,
so the route does not depend on tie handling. The White and Black feast counts
are 5 and 4, respectively. They remain fixed in this four-piece subgame as
there are no flock pieces to eat.

Compile and run the geometry-only, independently implemented retrograde code:
`g++ -O3 -std=c++17 retro-independent.cpp -o retro-independent && ./retro-independent`.

The number of legal positions modulo swapping the labels 'us' and 'them'
so the coordinates are always relative to the side to move is 13,660,584.
The classification is:

- immediate win in 1 ply: 1,434,720
- forced loss in 2 plies: 72
- forced win in 3 plies: 152
- draw: 12,225,640

The initial W1 classification captures every state where the next mover can
catch the enemy predator. With no flock and kings unable to be adjacent,
ordinary pieces never give check here. Among remaining states, L2 means every
legal successor is immediate W1 for the opponent and at least one successor
exists; W3 means there is a legal successor L2.

The closure check visits every residual position and every outgoing edge. It
verifies that no residual draw state has an edge to L2 and every residual state
has a draw successor (no stalemates in the four-piece subgame).
Thus either player can independently guarantee never to lose by choosing a
draw successor; if the opposing player blunders out of the residual set, the
next player has a W1 or W3 forced win. If both players choose draw successors,
no terminal catch occurs. This establishes the draw classification assuming
nontermination is considered a draw (or any repetition rule eventually
declares these cycles draws). The online guide does not spell out repetition
semantics; the finite stalemate examples in README.md are draws regardless.

The reachable sample has class 4 (draw). It is a reachable drawn position, not
a claim that a draw is the perfect-play outcome of the standard opening.
Repetition draws are semantically distinct from the independent composed
one-ply stalemates. No unproven reachability claim is made about those FENs.
