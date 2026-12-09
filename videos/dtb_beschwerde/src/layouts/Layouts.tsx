import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, TONE, FONT} from '../theme';
import type {Layout, Tone} from '../content/types';
import {Reveal, useReveal, useStep} from '../components/StepContext';
import {Rich} from '../components/Rich';

type L<T extends Layout['type']> = Extract<Layout, {type: T}>;
type P<T extends Layout['type']> = {l: L<T>; nSprech: number};

/** Grobe Schätzung der Zeilenzahl (Inter ~0.54 em je Zeichen) */
const lines = (text: string, fs: number, widthPx: number) =>
  text
    .replace(/\{[rygb]\d*\|([^}]*)\}/g, '$1')
    .split('\n')
    .reduce((n, seg) => n + Math.max(1, Math.ceil((seg.length * fs * 0.5) / Math.max(200, widthPx))), 0);

const card: React.CSSProperties = {
  background: C.white,
  borderRadius: 22,
  boxShadow: '0 6px 28px rgba(11,36,71,0.10)',
  border: `2px solid ${C.line}`,
};

/* ────────────────────────────────────────────── Aufzählung */
export const Bullets: React.FC<P<'bullets'>> = ({l, nSprech}) => {
  const off = Math.max(0, nSprech - l.items.length);
  const two = l.spalten === 2;
  const colW = two ? 860 : 1700;
  const noteW = (f: number) => (l.items.some((i) => i.note) ? Math.min(640, colW * 0.4) : 0);
  const itemH = (i: (typeof l.items)[number], fs: number) =>
    Math.max(lines(i.text, fs, colW - 150 - noteW(fs)), i.note ? lines(i.note, fs * 0.62, noteW(fs)) : 1) * fs * 1.3 + 44 + 22;
  const h = (fs: number) => l.items.reduce((sum, i) => sum + itemH(i, fs), 0) / (two ? 2 : 1);
  const fs = [60, 56, 52, 48, 44, 40, 37, 34].find((f) => h(f) <= 800) ?? 34;
  return (
    <div style={{display: 'grid', gridTemplateColumns: two ? '1fr 1fr' : '1fr', gap: two ? '22px 36px' : 22, alignContent: 'start'}}>
      {l.items.map((it, i) => (
        <Reveal key={i} at={it.at ?? i + off}>
          <div style={{...card, padding: '22px 36px', display: 'flex', alignItems: 'center', gap: 28, borderLeft: `12px solid ${C.red}`}}>
            <div style={{fontSize: fs, color: C.text, lineHeight: 1.3, flex: 1}}>
              <Rich text={it.text} />
            </div>
            {it.note && <div style={{fontSize: fs * 0.62, color: C.grey, lineHeight: 1.3, width: noteW(fs), textAlign: 'right'}}>{it.note}</div>}
          </div>
        </Reveal>
      ))}
    </div>
  );
};

/* ────────────────────────────────────────────── Karten (Redemittel) */
export const Cards: React.FC<P<'cards'>> = ({l}) => {
  const n = l.cards.length;
  const cols = n === 1 ? 1 : n === 2 ? 2 : n === 4 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const cw = (1800 - (cols - 1) * 28) / cols - 56;
  const cardH = (f: number) =>
    Math.max(
      ...l.cards.map(
        (c) =>
          lines(c.label, f + 4, cw) * (f + 4) * 1.25 + 36 +
          c.phrasen.reduce((h, p) => h + lines(p, f, cw) * f * 1.35 + 12, 0) + 44,
      ),
    );
  const phraseFs = [46, 42, 38, 35, 32, 29].find((f) => rows * cardH(f) + (rows - 1) * 28 <= 810) ?? 29;
  const labelFs = phraseFs + 4;
  return (
    <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 28, alignContent: 'start'}}>
      {l.cards.map((c, i) => (
        <Reveal key={i} at={c.at ?? i + 1}>
          <div style={{...card, overflow: 'hidden', height: '100%'}}>
            <div style={{background: TONE[c.ton ?? 'b'].strong, color: '#fff', padding: '18px 28px', fontSize: labelFs, fontWeight: 800, lineHeight: 1.25}}>{c.label}</div>
            <div style={{padding: '20px 28px', display: 'flex', flexDirection: 'column', gap: 12}}>
              {c.phrasen.map((p, j) => (
                <div key={j} style={{fontSize: phraseFs, color: C.text, lineHeight: 1.35}}>
                  <Rich text={p} />
                </div>
              ))}
              {c.hinweis && <div style={{fontSize: phraseFs * 0.8, color: C.grey}}>{c.hinweis}</div>}
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
};

/* ────────────────────────────────────────────── Tabelle */
export const Table: React.FC<P<'table'>> = ({l, nSprech}) => {
  const widths = l.breiten ?? l.kopf.map(() => 100 / l.kopf.length);
  const sum = widths.reduce((a, b) => a + b, 0);
  const grid = widths.map((w) => `${w}fr`).join(' ');
  const total = 1800;
  const hoehe = (fs: number) =>
    l.zeilen.reduce(
      (h, r) => h + Math.max(...r.map((c, j) => lines(c, fs, (total * widths[j]) / sum - 56))) * fs * 1.35 + 34,
      70,
    );
  const fs = [48, 44, 40, 37, 34, 31, 28].find((f) => hoehe(f) <= 770) ?? 28;
  return (
    <div style={{...card, overflow: 'hidden', alignSelf: 'stretch'}}>
      <div style={{display: 'grid', gridTemplateColumns: grid, background: C.navy, color: '#fff', fontSize: 34, fontWeight: 800}}>
        {l.kopf.map((k, i) => (
          <div key={i} style={{padding: '18px 28px'}}>{k}</div>
        ))}
      </div>
      {l.zeilen.map((r, i) => (
        <Reveal key={i} at={Math.min(l.at ? l.at[i] : i + 1, Math.max(0, nSprech - 1))}>
          <div style={{display: 'grid', gridTemplateColumns: grid, borderTop: `2px solid ${C.line}`, background: i % 2 ? '#FAFCFF' : '#fff', fontSize: fs, lineHeight: 1.35, color: C.text}}>
            {r.map((c, j) => (
              <div key={j} style={{padding: '17px 28px', fontWeight: j === 0 ? 700 : 400}}>
                <Rich text={c} />
              </div>
            ))}
          </div>
        </Reveal>
      ))}
    </div>
  );
};

/* ────────────────────────────────────────────── Falsch / Richtig */
export const Compare: React.FC<P<'compare'>> = ({l}) => {
  const n = l.paare.length;
  const cw = 880 - 56;
  const rowH = (f: number) =>
    l.paare.reduce((h, p) => h + Math.max(lines(p.falsch, f, cw), lines(p.richtig, f, cw)) * f * 1.35 + 44 + (p.warum ? 40 : 0) + 22, 50);
  const fs = [56, 50, 46, 42, 38, 35, 32, 29].find((f) => rowH(f) <= 790) ?? 29;
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 22}}>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, fontSize: 34, fontWeight: 800}}>
        <div style={{color: C.red}}>✗ {l.kopfLinks ?? 'Falsch'}</div>
        <div style={{color: C.ok}}>✓ {l.kopfRechts ?? 'Richtig'}</div>
      </div>
      {l.paare.map((p, i) => (
        <Reveal key={i} at={p.at ?? i + 1}>
          {p.warum && <div style={{fontSize: 28, color: C.grey, fontWeight: 700, marginBottom: 8}}>{p.warum}</div>}
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28}}>
            <div style={{...card, background: C.redSoft, borderColor: '#F3B8C0', padding: '22px 28px', fontSize: fs, lineHeight: 1.35, color: C.text}}>
              <Rich text={p.falsch} />
            </div>
            <div style={{...card, background: C.okSoft, borderColor: '#A8DFC0', padding: '22px 28px', fontSize: fs, lineHeight: 1.35, color: C.text}}>
              <Rich text={p.richtig} />
            </div>
          </div>
        </Reveal>
      ))}
      {n === 0 ? null : null}
    </div>
  );
};

/* ────────────────────────────────────────────── E-Mail-Fenster */
/**
 * E-Mail-Fenster mit fester Höhe. Passen die Absätze nicht hinein, scrollt der Text mit der Stimme mit
 * (Höhen werden geschätzt, mit Reserve), so bleibt die Schrift groß und lesbar.
 */
const MailFenster: React.FC<{
  label?: string;
  kopf: {von?: string; an?: string; betreff?: string; info?: string};
  absaetze: {text: string; at?: number; ton?: Tone}[];
  fs: number;
  height: number;
  breite: number;
  legende?: {ton: Tone; text: string}[];
}> = ({label, kopf, absaetze, fs, height, breite, legende}) => {
  const {step} = useStep();
  const nKopf = [kopf.von, kopf.an, kopf.betreff, kopf.info].filter(Boolean).length;
  const kopfH = nKopf * 41 + 30;
  const bodyH = height - 54 - kopfH - 2;
  const textW = breite - 60 - 28 - 36;
  const hs = absaetze.map((a) => lines(a.text, fs, textW) * fs * 1.42 + 16 + 14);
  const tops = hs.reduce<number[]>((acc, h, i) => [...acc, i === 0 ? 20 : acc[i - 1] + hs[i - 1]], []);
  const scrollFor = (st: number) => {
    let idx = -1;
    absaetze.forEach((a, i) => {
      if ((a.at ?? i + 1) <= st) idx = i;
    });
    if (idx < 0) return 0;
    return Math.max(0, tops[idx] + hs[idx] + 36 - bodyH);
  };
  const p = useReveal(step);
  const scroll = interpolate(p, [0, 1], [scrollFor(step - 1), scrollFor(step)]);
  return (
    <div style={{...card, overflow: 'hidden', flex: 1, height, display: 'flex', flexDirection: 'column'}}>
      <div style={{height: 54, flexShrink: 0, background: C.navy2, color: '#fff', padding: '0 26px', display: 'flex', alignItems: 'center', gap: 16, fontSize: 26, fontWeight: 700}}>
        <span style={{display: 'flex', gap: 8}}>
          {['#ff5f57', '#febc2e', '#28c840'].map((c) => <i key={c} style={{width: 14, height: 14, borderRadius: 7, background: c, display: 'block'}} />)}
        </span>
        <span>{label ?? 'E-Mail'}</span>
        {legende && (
          <span style={{marginLeft: 'auto', display: 'flex', gap: 18, fontSize: 24, fontWeight: 600}}>
            {legende.map((g) => (
              <span key={g.text} style={{display: 'flex', alignItems: 'center', gap: 8}}>
                <i style={{width: 18, height: 18, borderRadius: 5, background: TONE[g.ton].strong, display: 'block'}} />
                {g.text}
              </span>
            ))}
          </span>
        )}
      </div>
      <div style={{height: kopfH, flexShrink: 0, padding: '12px 30px 0', fontSize: 26, color: C.grey, lineHeight: '41px', borderBottom: `2px solid ${C.line}`, boxSizing: 'border-box'}}>
        {kopf.von && <div>Von: <b style={{color: C.text}}>{kopf.von}</b></div>}
        {kopf.an && <div>An: <b style={{color: C.text}}>{kopf.an}</b></div>}
        {kopf.betreff && <div>Betreff: <b style={{color: C.text}}>{kopf.betreff}</b></div>}
        {kopf.info && <div>{kopf.info}</div>}
      </div>
      <div style={{flex: 1, overflow: 'hidden', position: 'relative'}}>
        <div style={{padding: '20px 30px 0', display: 'flex', flexDirection: 'column', gap: 14, transform: `translateY(${-scroll}px)`}}>
          {absaetze.map((a, i) => {
            const at = a.at ?? i + 1;
            const aktiv = step === at;
            const col = a.ton ? TONE[a.ton].strong : C.line;
            return (
              <Reveal key={i} at={at}>
                <div
                  style={{
                    fontSize: fs,
                    lineHeight: 1.42,
                    color: C.text,
                    padding: '8px 18px',
                    borderLeft: `10px solid ${a.ton ? col : aktiv ? C.red : 'transparent'}`,
                    background: aktiv ? '#FFFBE0' : 'transparent',
                    borderRadius: 10,
                  }}
                >
                  <Rich text={a.text} />
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const Mail: React.FC<P<'mail'>> = ({l}) => <MailFenster label={l.label} kopf={l.kopf} absaetze={l.absaetze} fs={34} height={810} breite={1800} legende={l.legende} />;

/* ────────────────────────────────────────────── Aufgabe (Original-Layout) */
export const Aufgabe: React.FC<P<'aufgabe'>> = ({l}) => {
  const links = l.absaetze.length > 0;
  const rechts = !!l.mail2 && l.mail2.absaetze.length > 0;
  const beide = links && rechts;
  const hoehe = l.auftrag ? 590 : 810;
  const fs = beide ? 30 : 36;
  const breite = beide ? 886 : 1800;
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 22}}>
      <div style={{display: 'flex', gap: 28}}>
        {links && (
          <MailFenster
            label="E-Mail der Teamleiterin"
            kopf={{von: 'Marisa Leon (Teamleiterin)', betreff: 'FW Beschwerde Verschlechterung des Services', info: 'Erhalten: heute, 8:23 Uhr'}}
            absaetze={l.absaetze}
            fs={fs}
            height={hoehe}
            breite={breite}
          />
        )}
        {rechts && l.mail2 && <MailFenster label="Weitergeleitete E-Mail des Kunden" kopf={l.mail2.kopf} absaetze={l.mail2.absaetze} fs={fs} height={hoehe} breite={breite} />}
      </div>
      {l.auftrag && (
        <Reveal at={l.auftrag.at ?? 1}>
          <div style={{background: C.redSoft, border: `3px solid ${C.red}`, borderRadius: 20, padding: '18px 32px', fontSize: 36, lineHeight: 1.3, color: C.text, fontWeight: 600}}>
            <span style={{color: C.red, fontWeight: 800}}>Aufgabe 21 · </span>
            <Rich text={l.auftrag.text} />
            <div style={{fontSize: 28, color: C.grey, fontWeight: 400, marginTop: 4}}>Achten Sie auf eine angemessene Sprache (Anrede, Höflichkeit, formelle Sprache etc.).</div>
          </div>
        </Reveal>
      )}
    </div>
  );
};

/* ────────────────────────────────────────────── Ablauf (Schritte) */
export const Flow: React.FC<P<'flow'>> = ({l}) => {
  const n = l.schritte.length;
  const big = n <= 2;
  return (
    <div style={{display: 'flex', flexDirection: big ? 'column' : 'row', gap: big ? 30 : 18, alignItems: 'stretch', height: big ? undefined : 640}}>
      {l.schritte.map((s, i) => (
        <Reveal key={i} at={s.at ?? i + 1} style={{flex: 1, display: 'flex'}}>
          <div style={{...card, flex: 1, padding: big ? '34px 44px' : '30px 22px', borderTop: `12px solid ${C.red}`, display: 'flex', flexDirection: big ? 'row' : 'column', gap: big ? 36 : 18, alignItems: big ? 'center' : 'flex-start'}}>
            <div style={{background: C.navy, color: '#fff', borderRadius: 18, padding: '10px 22px', fontSize: big ? 50 : 64, fontWeight: 800, minWidth: big ? 170 : undefined, textAlign: 'center'}}>{s.nr}</div>
            <div>
              <div style={{fontSize: big ? 54 : 42, fontWeight: 800, color: C.navy, lineHeight: 1.2}}>{s.titel}</div>
              <div style={{fontSize: big ? 42 : 34, color: C.grey, marginTop: 12, lineHeight: 1.35}}>{s.text}</div>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
};

/* ────────────────────────────────────────────── Aufbau-Bausteine */
export const Aufbau: React.FC<P<'aufbau'>> = ({l}) => {
  const n = l.bausteine.length;
  const cols = n <= 4 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const tFs = n <= 5 ? 46 : 38;
  const sFs = n <= 5 ? 36 : 31;
  return (
    <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gridAutoRows: Math.min(300, (800 - (rows - 1) * 24) / rows), gap: 24}}>
      {l.bausteine.map((b, i) => (
        <Reveal key={i} at={b.at ?? i + 1} style={{height: '100%'}}>
          <div style={{...card, height: '100%', boxSizing: 'border-box', padding: '16px 26px', display: 'flex', gap: 24, alignItems: 'center', borderLeft: `16px solid ${TONE[b.ton ?? 'b'].strong}`}}>
            <div style={{background: C.navy, color: '#fff', width: 84, height: 84, borderRadius: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 800, flexShrink: 0}}>{b.nr}</div>
            <div>
              <div style={{fontSize: tFs, fontWeight: 800, color: C.navy, lineHeight: 1.2}}>{b.titel}</div>
              <div style={{fontSize: sFs, color: C.grey, marginTop: 8, lineHeight: 1.3}}>{b.text}</div>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
};

/* ────────────────────────────────────────────── Satz-für-Satz-Analyse */
export const Analyse: React.FC<P<'analyse'>> = ({l}) => {
  const {step} = useStep();
  const aktuell = l.saetze.find((s, i) => (s.at ?? i + 1) === step) ?? null;
  const textW = 1800 * 0.635 - 70;
  const fs = [36, 34, 32, 30, 28, 27, 25].find((f) => lines(l.saetze.map((x) => x.text).join(' '), f, textW) * f * 1.5 + 90 <= 800) ?? 25;
  return (
    <div style={{display: 'flex', gap: 28, flex: 1}}>
      <div style={{...card, flex: 1.75, padding: '24px 32px', fontSize: fs, lineHeight: 1.5, color: C.text, alignSelf: 'flex-start'}}>
        {l.kopf?.betreff && <div style={{color: C.grey, fontSize: 25, marginBottom: 10}}>Betreff: <b style={{color: C.text}}>{l.kopf.betreff}</b></div>}
        {l.saetze.map((s, i) => {
          const at = s.at ?? i + 1;
          const done = step >= at;
          const now = step === at;
          return (
            <span
              key={i}
              style={{
                background: now ? TONE[s.ton].bg : done ? `${TONE[s.ton].bg}66` : 'transparent',
                borderRadius: 8,
                padding: '2px 4px',
                color: done || step === 0 ? C.text : '#8A97B0',
                outline: now ? `3px solid ${TONE[s.ton].strong}` : 'none',
                boxDecorationBreak: 'clone',
                WebkitBoxDecorationBreak: 'clone',
              }}
            >
              {s.text}{' '}
            </span>
          );
        })}
      </div>
      <div style={{flex: 1, alignSelf: 'flex-start', position: 'sticky', top: 0}}>
        {aktuell ? (
          <div style={{...card, overflow: 'hidden', borderColor: TONE[aktuell.ton].strong, borderWidth: 4}}>
            <div style={{background: TONE[aktuell.ton].strong, color: '#fff', fontSize: 50, fontWeight: 800, padding: '22px 32px'}}>{aktuell.label}</div>
            <div style={{padding: '26px 32px', fontSize: 38, lineHeight: 1.4, color: C.text}}>{aktuell.erklaerung}</div>
          </div>
        ) : (
          <div style={{...card, padding: '30px 32px', fontSize: 34, color: C.grey}}>
            Die Funktionen:
            {(['y', 'r', 'b', 'g'] as Tone[]).map((t) => (
              <div key={t} style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 14, color: C.text}}>
                <i style={{width: 28, height: 28, borderRadius: 8, background: TONE[t].strong, display: 'block'}} />
                {{y: 'Einleitung / Schluss', r: 'Problem / Beschwerde', b: 'Begründung', g: 'Forderung / Lösung'}[t]}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ────────────────────────────────────────────── Quiz */
export const Quiz: React.FC<P<'quiz'>> = ({l}) => {
  const {step, starts} = useStep();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const buchst = ['A', 'B', 'C', 'D'];
  const denkStart = Math.round((starts[2] ?? 0) * fps);
  const denkEnde = Math.round((starts[3] ?? 0) * fps);
  const rest = interpolate(frame, [denkStart, denkEnde], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const loesung = step >= 3;
  const long = l.frage.length > 120;
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 26}}>
      <div style={{...card, padding: '26px 36px', fontSize: long ? 34 : 46, fontWeight: 700, color: C.navy, lineHeight: 1.35}}>{l.frage}</div>
      {l.optionen.map((o, i) => (
        <Reveal key={i} at={1}>
          <div
            style={{
              ...card,
              padding: '20px 32px',
              display: 'flex',
              gap: 26,
              alignItems: 'center',
              fontSize: 40,
              color: C.text,
              background: loesung ? (i === l.loesung ? C.okSoft : '#fff') : '#fff',
              borderColor: loesung && i === l.loesung ? C.ok : C.line,
              borderWidth: loesung && i === l.loesung ? 5 : 2,
              opacity: loesung && i !== l.loesung ? 0.45 : 1,
            }}
          >
            <span style={{background: loesung && i === l.loesung ? C.ok : C.navy, color: '#fff', borderRadius: 14, width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 38}}>{loesung && i === l.loesung ? '✓' : buchst[i]}</span>
            <span style={{flex: 1}}>{o}</span>
          </div>
        </Reveal>
      ))}
      {step === 2 && (
        <div style={{display: 'flex', alignItems: 'center', gap: 24, fontSize: 34, color: C.red, fontWeight: 800}}>
          Überlegen Sie …
          <div style={{flex: 1, height: 18, borderRadius: 9, background: C.line, overflow: 'hidden'}}>
            <div style={{width: `${rest * 100}%`, height: '100%', background: C.red}} />
          </div>
        </div>
      )}
      {loesung && (
        <Reveal at={3}>
          <div style={{background: C.okSoft, border: `3px solid ${C.ok}`, borderRadius: 20, padding: '20px 32px', fontSize: 36, color: C.text, lineHeight: 1.35}}>
            <b style={{color: C.ok}}>Lösung {buchst[l.loesung]}:</b> {l.erklaerung}
          </div>
        </Reveal>
      )}
    </div>
  );
};

/* ────────────────────────────────────────────── Satzbau (Verbposition) */
export const Satzbau: React.FC<P<'satzbau'>> = ({l}) => (
  <div style={{display: 'flex', flexDirection: 'column', gap: 40, paddingTop: 20}}>
    {l.zeilen.map((z, i) => (
      <Reveal key={i} at={z.at ?? i}>
        <div style={{fontSize: 30, color: C.grey, fontWeight: 700, marginBottom: 10}}>{z.label}</div>
        <div style={{display: 'flex', gap: 14, flexWrap: 'wrap'}}>
          {z.teile.map((t, j) => (
            <div key={j} style={{...card, padding: '18px 28px', fontSize: 46, fontWeight: 600, color: t.ton ? TONE[t.ton].ink : C.text, background: t.ton ? TONE[t.ton].bg : '#fff', borderColor: t.ton ? TONE[t.ton].strong : C.line}}>
              {t.text}
            </div>
          ))}
        </div>
      </Reveal>
    ))}
  </div>
);

/* ────────────────────────────────────────────── Zusammenfassung */
export const Ende: React.FC<P<'ende'>> = ({l}) => (
  <div style={{display: 'flex', flexDirection: 'column', gap: 26, alignContent: 'start'}}>
    {l.items.map((t, i) => (
      <Reveal key={i} at={l.at ? l.at[i] : i}>
        <div style={{...card, padding: '34px 44px', display: 'flex', alignItems: 'center', gap: 34, fontSize: 52, color: C.text, lineHeight: 1.3}}>
          <span style={{background: C.ok, color: '#fff', width: 64, height: 64, borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, flexShrink: 0}}>✓</span>
          <Rich text={t} />
        </div>
      </Reveal>
    ))}
  </div>
);

export const _unused = {useReveal, FONT};
