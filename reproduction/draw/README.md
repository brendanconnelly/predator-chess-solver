# Predator Chess: explicit nonterminal forced draws

The [official variant rules](https://crashchess.com/guides/predator-chess-rules)
specify a draw if the side to move has no legal move and is not in check.
Their compulsory predator-hunt rule permits **nonterminal positions in which
the sole legal continuation produces stalemate**. A tablebase or repetition
assumption is unnecessary to prove this fact.

## Seven-piece example

FEN (X denotes White predator, x Black):
`xnX2K1k/RR6/8/8/8/8/8/8 w - - 0 1`

White: K f8, X c8, R a7, R b7.
Black: k h8, x a8, N b8 (black knight).
Neither king is in check. White's predator can eat the only black flock piece,
the knight on b8, and must do so. White's sole legal move is **Xc8xb8**.
It is White's first recorded predator meal, well below the twelve-meal win.

The resulting Black turn is
`xX3K1k/RR6/8/8/8/8/8/8 b - - 0 1 1,0`.

- Black's predator a8 is blocked in all directions by two rooks and the enemy
  predator, none of which it can eat.
- Black's king h8 cannot move to g8 or g7 because White's king f8 guards them;
  it cannot move to h7 because White's rook b7 guards that square.
- Neither the king nor the predator can catch an enemy predator.
- Black is not in check. There are zero legal Black moves, so the result is
  stalemate, not a White win.

The legal strategy tree is a two-node chain with a draw leaf. Perfect play
therefore draws, under the specified rules, with no dependence on disputed
relocation conventions or repetition rules.

## Reproduce

Unzip and run `node draw-example.cjs`. It checks both the seven-piece
example and an independent nine-piece composed example using two separate
move generators: the fast game implementation and the algebraic-coordinate
audit implementation. Expected JSON in `draw-examples.json`.

## Scope

These are composed locally legal positions with both kings and predators and
ordinary allowable material counts. Neither is claimed to have a verified
path from the standard starting position. The known root weak solution for
White does not imply the same outcome from arbitrary positions. This packet
does not establish the proportion of drawn positions or a full strong
solution of the game. It does not modify the existing proof or website.
