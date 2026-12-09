// Schreibt build/slides.json (id, Sprechtext, Pausen) – wird von tts.py und make_skript.mjs genutzt.
import {mkdirSync, writeFileSync} from 'node:fs';
import {SLIDES} from '../src/content';

mkdirSync('build', {recursive: true});
const out = SLIDES.map((s) => ({
  id: s.id,
  kapitel: s.kapitel,
  titel: s.titel,
  sprech: s.sprech,
  // Quiz: nach Schritt 2 ("Überlegen Sie") 6 Sekunden Denkpause
  pauseNach: s.sprech.map((_, i) => (s.layout.type === 'quiz' && i === 2 ? 6 : 0)),
}));
writeFileSync('build/slides.json', JSON.stringify(out, null, 1));
console.log(out.length, 'Folien exportiert');
