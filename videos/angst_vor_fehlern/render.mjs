// Schritt 2: Bilder zeichnen und mit dem Ton zum Video verbinden.
//   node render.mjs                -> angst_vor_fehlern.mp4
//   node render.mjs --vorschau     -> Einzelbilder in vorschau/ (3 je Einstellung)
import { createRequire } from 'node:module'; import { spawn, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const { chromium } = createRequire(import.meta.url)('playwright');
const hier = path.dirname(new URL(import.meta.url).pathname), C = path.join(hier, '.cache'), FPS = 30, N = Math.min(4, os.cpus().length);
const plan = JSON.parse(fs.readFileSync(path.join(C, 'zeitplan.json'), 'utf8'));
async function seite() { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage(); p.on('pageerror', e => { console.error(e); process.exit(1); });
  await p.goto('file://' + path.join(hier, 'szene.html')); if (!await p.evaluate(z => laden(z), plan)) throw Error('Schrift fehlt'); return [b, p]; }
if (process.argv[2] === '--vorschau') {
  const V = path.join(hier, 'vorschau'); fs.rmSync(V, { recursive: true, force: true }); fs.mkdirSync(V);
  const ts = process.argv[3] ? process.argv[3].split(',').map(Number) : plan.shots.flatMap(s => [.25, .6, .93].map(k => s.a + (s.b - s.a) * k));
  await Promise.all([...Array(N).keys()].map(async w => { const [b, p] = await seite(); for (let i = w; i < ts.length; i += N) fs.writeFileSync(path.join(V, String(i).padStart(3, '0') + '.jpg'), Buffer.from(await p.evaluate(t => jpg(t), ts[i]), 'base64')); await b.close(); }));
  console.log(ts.length, 'Bilder in vorschau/');
} else {
  const ges = Math.round(plan.dauer * FPS), teile = [];
  await Promise.all([...Array(N).keys()].map(async w => { const a = Math.floor(ges * w / N), e = Math.floor(ges * (w + 1) / N), f = path.join(C, `teil${w}.mp4`); teile[w] = f; const [b, p] = await seite();
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '24', '-maxrate', '5M', '-bufsize', '10M', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '2', f], { stdio: ['pipe', 'inherit', 'inherit'] });
    const fertig = new Promise((ok, no) => ff.on('close', c => c ? no(Error('ffmpeg ' + c)) : ok()));
    for (let i = a; i < e; i++) { if (!ff.stdin.write(Buffer.from(await p.evaluate(t => jpg(t), i / FPS), 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); if (w === 0 && i % 100 === 0) console.log(Math.round(100 * i / e) + ' %'); }
    ff.stdin.end(); await fertig; await b.close(); }));
  fs.writeFileSync(path.join(C, 'liste.txt'), teile.map(f => `file '${f}'`).join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(C, 'liste.txt'), '-i', path.join(C, 'ton.wav'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', path.join(hier, 'angst_vor_fehlern.mp4')], { stdio: 'inherit' });
  console.log('fertig: angst_vor_fehlern.mp4');
}
