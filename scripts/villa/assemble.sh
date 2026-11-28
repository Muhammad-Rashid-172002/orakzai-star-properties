#!/usr/bin/env bash
# Turn rendered frames (any subset of the 30 fps timeline, e.g. f_0001, f_0003, f_0005, ...) into a
# smooth 30 fps master: each frame is placed at its true time, gaps are filled by motion-compensated
# interpolation (clean when gaps are 1–2 frames; camera-only motion).
# usage: scripts/villa/assemble.sh <frames_dir> <out.mp4>
set -euo pipefail
DIR=$1; OUT=${2:-media-src/villa-cgi-master.mp4}
LIST=$(mktemp)
python3 - "$DIR" "$LIST" <<'PY'
import sys, os, re
d, out = sys.argv[1], sys.argv[2]
fr = sorted((int(re.findall(r'\d+', f)[0]), f) for f in os.listdir(d) if f.startswith('f_') and f.endswith('.jpg'))
with open(out, 'w') as fh:
    for (n, f), nxt in zip(fr, fr[1:] + [None]):
        fh.write(f"file '{os.path.abspath(os.path.join(d, f))}'\nduration {((nxt[0] - n) if nxt else 1) / 30:.6f}\n")
    fh.write(f"file '{os.path.abspath(os.path.join(d, fr[-1][1]))}'\n")
print(f'{len(fr)} rendered frames, span {fr[0][0]}–{fr[-1][0]}')
PY
mkdir -p "$(dirname "$OUT")"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$LIST" \
  -vf "minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,scale=1920:1080:flags=lanczos" \
  -c:v libx264 -crf 12 -preset medium -pix_fmt yuv420p "$OUT"
rm -f "$LIST"; echo "master: $OUT"
