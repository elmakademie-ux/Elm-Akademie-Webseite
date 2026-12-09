// Vorschaubilder: je Folie ein Standbild im Endzustand (alle Einblendungen sichtbar).
//   npx tsx scripts/stills.ts [folien-id ...]     -> out/stills/<id>.png
import path from 'node:path';
import {mkdirSync} from 'node:fs';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {TIMELINE} from '../src/timing';

async function main() {
  const root = path.resolve('.');
  const wanted = new Set(process.argv.slice(2));
  const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
  const comp = await selectComposition({serveUrl, id: 'Lektion', browserExecutable: '/opt/pw-browsers/chromium'});
  mkdirSync('out/stills', {recursive: true});
  for (const it of TIMELINE.items) {
    if (wanted.size && !wanted.has(it.slide.id)) continue;
    const lastStart = Math.round(it.starts[it.starts.length - 1] * 30);
    const frame = Math.min(it.from + it.frames - 12, it.from + lastStart + 45);
    await renderStill({composition: comp, serveUrl, frame, output: `out/stills/${it.slide.id}.png`, browserExecutable: '/opt/pw-browsers/chromium', scale: 0.5, imageFormat: 'png'});
    console.log(it.slide.id);
  }
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
