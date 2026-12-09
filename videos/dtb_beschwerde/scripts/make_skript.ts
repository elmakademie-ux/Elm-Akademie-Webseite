// Erzeugt docs/unterrichtsskript.md (Sprechtext + Folieninhalt) und docs/youtube_paket.md (mit Kapitelmarken).
import {readFileSync, writeFileSync} from 'node:fs';
import {SLIDES} from '../src/content';
import {TIMELINE, kapitelMarken} from '../src/timing';

const FPS = 30;
const mmss = (f: number) => `${Math.floor(f / FPS / 60)}:${String(Math.round(f / FPS) % 60).padStart(2, '0')}`;
const strip = (t: string) => t.replace(/\{[rygb]\d*\|([^}]*)\}/g, '**$1**');

let md = '# Unterrichtsskript – DTB B2 · Die Beschwerde-E-Mail\n\n';
md += '> Automatisch aus `src/content/*.ts` erzeugt (`npm run skript`). Sprechtext = Text, den die Stimme im Video spricht.\n';
md += '> **Markierung** = farbig hervorgehoben. Mustertexte sind Übungshilfen, keine offiziellen Lösungen.\n\n';
let kap = '';
for (const it of TIMELINE.items) {
  const s = it.slide;
  if (s.kapitel !== kap) {
    kap = s.kapitel;
    md += `\n---\n\n## ${kap}\n\n`;
  }
  md += `### ${s.titel}  \n*(${mmss(it.from)} · Folie \`${s.id}\` · Layout: ${s.layout.type})*\n\n`;
  s.sprech.forEach((t, i) => (md += `${i + 1}. ${strip(t)}\n`));
  md += '\n';
}
writeFileSync('docs/unterrichtsskript.md', md);

const words = SLIDES.reduce((n, s) => n + s.sprech.join(' ').split(/\s+/).length, 0);
const marken = kapitelMarken().map((k) => `${k.zeit} ${k.name}`).join('\n');
const yt = readFileSync('docs/youtube_vorlage.md', 'utf8')
  .replace('{{KAPITEL}}', marken)
  .replace('{{DAUER}}', mmss(TIMELINE.total))
  .replace('{{WOERTER}}', String(words));
writeFileSync('docs/youtube_paket.md', yt);
console.log('Skript:', words, 'Wörter ·', mmss(TIMELINE.total), 'Minuten');
