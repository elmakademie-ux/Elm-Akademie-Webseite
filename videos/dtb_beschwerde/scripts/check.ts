// Konsistenzprüfung: Einblendungen vs. Sprechschritte, Markierungs-Syntax, Pflichtinhalte.
import {SLIDES} from '../src/content';

let fehler = 0;
const err = (id: string, m: string) => {
  fehler++;
  console.log(`✗ ${id}: ${m}`);
};
const ids = new Set<string>();
for (const s of SLIDES) {
  if (ids.has(s.id)) err(s.id, 'doppelte ID');
  ids.add(s.id);
  const n = s.sprech.length;
  const json = JSON.stringify(s.layout);
  for (const m of json.matchAll(/"at":(\d+)/g)) if (+m[1] > n - 1) err(s.id, `at=${m[1]} > letzter Sprechschritt ${n - 1}`);
  for (const m of json.matchAll(/\{[rygb](\d+)\|/g)) if (+m[1] > n - 1) err(s.id, `Markierung ab Schritt ${m[1]} > ${n - 1}`);
  if ((json.match(/\{/g) || []).length !== (json.match(/\}/g) || []).length - (json.match(/\}[,\]]*$/g) ? 0 : 0) && /\{[rygb]\d*\|[^}]*$/.test(json)) err(s.id, 'offene Markierung');
  s.sprech.forEach((t, i) => {
    if (/\d/.test(t.replace(/B2|B1|DTB/g, ''))) err(s.id, `Ziffer im Sprechtext (Schritt ${i + 1}): ${t.slice(0, 50)}…`);
  });
}
const need = ['weil', 'obwohl', 'dass', 'nachdem', 'deshalb', 'daher', 'dennoch', 'außerdem', 'Passiv', 'Konjunktiv', 'Nominalisierung', 'Sehr geehrter'];
const all = JSON.stringify(SLIDES);
for (const w of need) if (!all.includes(w)) err('global', `Pflichtthema fehlt: ${w}`);
console.log(fehler ? `${fehler} Problem(e)` : `OK – ${SLIDES.length} Folien konsistent`);
process.exit(fehler ? 1 : 0);
