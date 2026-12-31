from pathlib import Path
import hashlib
root=Path(__file__).resolve().parents[1]
n=0
for line in (root/'SHA256SUMS').read_text().splitlines():
    expected, rel=line.split('  ',1)
    f=root/rel
    if not f.is_file() or hashlib.sha256(f.read_bytes()).hexdigest()!=expected:
        raise SystemExit(f'FAIL {rel}')
    n+=1
print(f'Verified SHA-256 for {n} frozen files.')
