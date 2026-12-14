"""Run the fixed 6-route x 2-seed campaign matrix in an isolated browser per sample.

Each cell uses the game's normal controls, upgrades and shop through tests/balance.html.
The seed list is fixed so retries compare the same starting sequences; no game files
are patched and no debug/skip actions are used. A loss exits check.py non-zero, but
the matrix deliberately continues to collect every cell. Raw output is retained.
"""
from pathlib import Path
import os
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
ROUTES = ('speed', 'geometry', 'crit', 'defense', 'ink', 'economy')
SEEDS = (129, 856)
RAW = ROOT / 'QA-balance-raw.txt'


def main():
    os.chdir(ROOT)
    lines = []
    wins = 0
    for route in ROUTES:
        for seed in SEEDS:
            page = f'tests/balance.html?route={route}&seed={seed}'
            run = subprocess.run([sys.executable, 'tests/check.py', page],
                                 capture_output=True, timeout=60)
            text = (run.stdout + run.stderr).decode('utf-8', 'replace')
            # check.py prints a failed assertion containing the literal 'PASS WON',
            # so only a zero exit code plus the page verdict is a real win.
            won = run.returncode == 0 and 'PASS WON' in text and 'AssertionError' not in text
            wins += won
            lines.append(f'=== {route}/{seed} ===\n{text}\n')
            print(f'{route}/{seed}: {"WON" if won else "FAILED"}')
    RAW.write_text(''.join(lines), encoding='utf-8')
    print(f'{wins}/{len(ROUTES)*len(SEEDS)} wins. Raw: {RAW.name}')
    # Finding a loss is not a test-harness error; preserve the distinction for CI.
    return 0 if wins == len(ROUTES) * len(SEEDS) else 2


if __name__ == '__main__':
    raise SystemExit(main())
