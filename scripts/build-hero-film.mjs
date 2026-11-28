// Builds the scroll-driven hero film from approved, licensed source clips.
//   1. put the downloaded clips in media-src/ (kept out of git)
//   2. list them with in/out points in scripts/hero-film.json
//   3. npm run build:film
// Output: public/media/hero/{hero-film-1080.mp4 (short-GOP, smooth scroll scrubbing),
//         hero-film-720.mp4 (mobile autoplay), hero-poster.jpg} + src/lib/heroFilm.json
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';

const cfgPath = process.argv[2] || 'scripts/hero-film.json';
const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
const { width: W, height: H, fps, crossfade: XF } = cfg.output;
const outDir = process.argv[3] || 'public/media/hero';
const jsonOut = process.argv[4] || 'src/lib/heroFilm.json';
mkdirSync(outDir, { recursive: true });

for (const c of cfg.clips) if (!existsSync(c.file)) throw new Error(`Missing source clip: ${c.file}`);
const lens = cfg.clips.map((c) => c.out - c.in);
const SHARPEN = cfg.output.sharpen ? `,unsharp=5:5:${cfg.output.sharpen}:5:5:0` : '';

// per-clip: trim, normalise fps/size (cover-crop), reset timestamps
const pre = cfg.clips.map((c, i) =>
  `[${i}:v]trim=start=${c.in}:end=${c.out},setpts=PTS-STARTPTS,fps=${fps},scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H}${SHARPEN},setsar=1,format=yuv420p[v${i}]`);
// crossfade chain
let chain = [], last = 'v0', t = lens[0];
for (let i = 1; i < cfg.clips.length; i++) {
  const off = (t - XF).toFixed(3);
  chain.push(`[${last}][v${i}]xfade=transition=fade:duration=${XF}:offset=${off}[x${i}]`);
  last = `x${i}`;
  t = t - XF + lens[i];
}
const g = cfg.grade;
const grade = `eq=contrast=${g.contrast}:saturation=${g.saturation},colorbalance=rm=${g.warmth}:gm=${g.warmth / 3}:bm=${-g.warmth}${g.vignette ? ',vignette=PI/5' : ''}`;
const graph = [...pre, ...chain, `[${last}]${grade}[out]`].join(';');
const inputs = cfg.clips.flatMap((c) => ['-i', c.file]);
const run = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });

const master = `${outDir}/_master.mp4`;
run([...inputs, '-filter_complex', graph, '-map', '[out]', '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', master]);
// desktop: keyframe every 6 frames so scroll-scrubbing seeks instantly
run(['-i', master, '-an', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '23', '-preset', 'slow',
  '-g', '6', '-keyint_min', '6', '-sc_threshold', '0', '-movflags', '+faststart', `${outDir}/hero-film-1080.mp4`]);
// mobile: 720p, normal GOP, autoplay loop
run(['-i', master, '-an', '-vf', 'scale=1280:720:flags=lanczos', '-c:v', 'libx264', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-crf', '26',
  '-preset', 'slow', '-movflags', '+faststart', `${outDir}/hero-film-720.mp4`]);
run(['-ss', '0.4', '-i', master, '-frames:v', '1', '-q:v', '3', `${outDir}/hero-poster.jpg`]);
execFileSync('rm', ['-f', master]);

const duration = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `${outDir}/hero-film-1080.mp4`]).toString());
const meta = {
  enabled: true,
  duration: Math.round(duration * 100) / 100,
  desktop: '/media/hero/hero-film-1080.mp4',
  mobile: '/media/hero/hero-film-720.mp4',
  poster: '/media/hero/hero-poster.jpg',
  credits: cfg.clips.map((c) => c.credit).filter((c) => c && c.author),
  note: cfg.note || '',
};
writeFileSync(jsonOut, JSON.stringify(meta, null, 2) + '\n');
const mb = (f) => (statSync(`${outDir}/${f}`).size / 1048576).toFixed(1) + ' MB';
console.log(`Hero film: ${meta.duration}s · 1080p ${mb('hero-film-1080.mp4')} · 720p ${mb('hero-film-720.mp4')}`);
