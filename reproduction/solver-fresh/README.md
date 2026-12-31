# Fresh 48-position V9 proof-search crossover

The paper's separate 48-position experiment used a new seed and rejected all positions in seven previous fixture sets. The frozen fixtures and results are intact; the checker/generator paths were adapted only to this repository layout. No move ordering or geometry logic changed.

From this directory, run `node audit.cjs` to regenerate the fixtures and test the structural gate (9,031 states, 179,665 legal moves, 126,967 skipped and zero skipped checks). Then run `node bench.cjs nodes` (fixed 20,000 recursive calls) and `node bench.cjs time` (180 ms). Output files are overwritten; work in a copy to preserve the recorded results.

The proof engines are the exact V8 base and V9 candidate in ../solver-experiments/structural. The seven prior fixture sets are frozen under prior/. The timings are not a guarantee of mobile performance or evidence of higher match win rate.
