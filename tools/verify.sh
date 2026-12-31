#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MODE="${1:-quick}"
if [[ "$MODE" != quick && "$MODE" != full ]]; then echo "usage: bash tools/verify.sh quick|full" >&2; exit 1; fi
python3 "$ROOT/tools/check_hashes.py"
node "$ROOT/tools/app-worker.cjs"
WORK="$(mktemp -d -t predator-check.XXXXXXXX)"
trap 'rm -rf -- "$WORK"' EXIT
mkdir -p "$WORK/reproduction"
for d in upper-lower draw bench; do cp -R "$ROOT/reproduction/$d" "$WORK/reproduction/"; done
cd "$WORK/reproduction/upper-lower/scientific-supplement/upper"
node audit.cjs solved-start-data.json
node relocation-scope.cjs
cd "$WORK/reproduction/draw"
node draw-example.cjs
node check-reach-standalone.cjs
cd "$WORK/reproduction/bench"
node workers.cjs
if [[ "$MODE" == full ]]; then
 cp -R "$ROOT/reproduction/dense" "$WORK/reproduction/"
 cd "$WORK/reproduction/dense"
 node verify-dense.cjs
 cd "$WORK/reproduction/draw"
 g++ -O3 -std=c++17 retro-independent.cpp -o "$WORK/retro-independent"
 "$WORK/retro-independent"
 cd "$WORK/reproduction/bench"
 g++ -O3 -std=c++17 audit.cpp -o "$WORK/tb-audit"
 "$WORK/tb-audit"
 node fixture.cjs
 node arb.cjs proof
 node arb.cjs sound
 node arb.cjs play
 node arb.cjs match
fi
echo "PASS $MODE verification"
