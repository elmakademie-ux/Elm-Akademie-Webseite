// Die acht Szenen als eigene Komponenten. t = Sekunden seit Szenenbeginn, seg = Szene aus timeline.json.
import {AbsoluteFill, Img, interpolate, staticFile} from 'remotion';
import React from 'react';
import {Appear, C, FONT, Figure, Glow, Kicker, Label, Panel, clamp, ease, keys, proj} from './ui';

type P = {t: number; seg: any};
const cue = (seg: any, w: string, fb = 1) => seg.cue[w] ?? fb;
const RIGHT = {position: 'absolute' as const, left: 1010, right: 90};

// ---------- Szene 1: Einstieg ----------
export const Intro = ({t, seg}: P) => {
  const zoom = keys(t, [[0, 0.95], [seg.duration, 1.35]]);
  const cam = {zoom, fx: 0.48, fy: 0.5, sx: 1340, sy: 560};
  return (
    <AbsoluteFill>
      <Figure clipStart={seg.start} rate={0.5} {...cam} />
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(5,10,26,0.92) 0%, rgba(5,10,26,0.6) 45%, rgba(5,10,26,0) 70%)'}} />
      <div style={{position: 'absolute', left: 110, top: 230, width: 820, fontFamily: FONT}}>
        <Appear at={0.4} t={t}><Kicker>Zeitlupe · 5 Minuten am Tag</Kicker></Appear>
        <Appear at={0.8} t={t}>
          <div style={{fontSize: 74, fontWeight: 900, lineHeight: 1.08, color: C.white, marginTop: 18}}>
            Was passiert mit deinem Körper, wenn du jeden Tag nur <span style={{color: C.gold}}>5 Minuten</span> Seilspringen machst?
          </div>
        </Appear>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Szene 2: Herz und Kreislauf ----------
const HEART = 'M0,-30 C-8,-58 -52,-58 -52,-22 C-52,8 -20,30 0,56 C20,30 52,8 52,-22 C52,-58 8,-58 0,-30 Z';
export const Herz = ({t, seg}: P) => {
  const zoom = keys(t, [[0, 1], [2.5, 2.4], [seg.duration, 2.6]]);
  const cam = {zoom, fx: 0.475, fy: 0.3, sx: 520, sy: 520};
  const [hx, hy] = proj(0.49, 0.29, cam);
  const bpm = interpolate(t, [0, seg.duration], [70, 120], clamp);
  const ph = (t * bpm) / 60;
  const beat = Math.pow(Math.max(0, Math.sin(ph * 2 * Math.PI)), 8);
  const show = interpolate(t, [1.5, 2.5], [0, 1], clamp);
  const ecg = Array.from({length: 160}, (_, i) => {
    const x = i * 5, p = ((i / 160) * 4 + t * bpm / 60) % 1;
    const y = p > 0.42 && p < 0.47 ? -70 * Math.sin(((p - 0.42) / 0.05) * Math.PI) : p > 0.47 && p < 0.5 ? 25 * Math.sin(((p - 0.47) / 0.03) * Math.PI) : 0;
    return `${i ? 'L' : 'M'}${x},${80 + y}`;
  }).join(' ');
  return (
    <AbsoluteFill>
      <Figure clipStart={seg.start} {...cam} dim={0.25 * show} />
      {/* Herz und Gefäße als medizinische Visualisierung */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: show}}>
        <defs>
          <radialGradient id="hg"><stop offset="0%" stopColor="#ff6b6b" /><stop offset="100%" stopColor="#a3101a" /></radialGradient>
        </defs>
        {[...Array(10)].map((_, i) => {
          const a = (i / 10) * Math.PI * 2 + 0.3, L = 260 + (i % 3) * 120;
          const x2 = hx + Math.cos(a) * L, y2 = hy + Math.sin(a) * L * 1.4;
          const col = i % 2 ? C.blue : C.red;
          return <path key={i} d={`M${hx},${hy} Q${hx + Math.cos(a + 0.5) * L * 0.5},${hy + Math.sin(a + 0.5) * L * 0.7} ${x2},${y2}`}
            stroke={col} strokeWidth={5} fill="none" strokeDasharray="18 16" strokeDashoffset={-t * (60 + bpm)} opacity={0.75} />;
        })}
        <g transform={`translate(${hx},${hy}) scale(${1.25 + 0.18 * beat})`}>
          <path d={HEART} fill="url(#hg)" opacity={0.92} stroke="#ffd0d0" strokeWidth={2} />
          <path d="M-10,-40 C-10,-70 10,-80 30,-78" stroke="#ff8a8a" strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      </svg>
      <Glow x={hx} y={hy} r={180 + 60 * beat} o={0.5 * show} />
      <div style={{...RIGHT, top: 170}}>
        <Appear at={1.2} t={t}><Kicker>Herz &amp; Kreislauf</Kicker></Appear>
        <Appear at={1.6} t={t}>
          <Panel style={{marginTop: 20}}>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
              <div style={{fontSize: 64, fontWeight: 900, color: C.red}}>Puls ↑</div>
              <div style={{fontSize: 28, color: C.mute}}>steigt nach kurzer Zeit</div>
            </div>
            <svg width={800} height={160} style={{marginTop: 10}}>
              <path d={ecg} stroke={C.red} strokeWidth={4} fill="none" />
            </svg>
            <div style={{fontSize: 22, color: C.mute}}>Schematische Darstellung</div>
          </Panel>
        </Appear>
        <Appear at={cue(seg, 'herz-kreislauf-system', 4)} t={t}>
          <Panel style={{marginTop: 24, borderColor: 'rgba(92,200,255,0.4)'}}>
            <div style={{fontSize: 38, fontWeight: 800}}>Herz-Kreislauf-System wird gefordert</div>
          </Panel>
        </Appear>
        <Appear at={cue(seg, 'ausdauer', 7)} t={t}>
          <Panel style={{marginTop: 24, borderColor: 'rgba(242,193,78,0.5)'}}>
            <div style={{fontSize: 38, fontWeight: 800}}><span style={{color: C.gold}}>Ausdauer</span> kann sich verbessern</div>
            <div style={{fontSize: 24, color: C.mute, marginTop: 6}}>bei regelmäßigem Training</div>
          </Panel>
        </Appear>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Szene 3: Muskelaktivierung ----------
const MUSCLES = [
  {key: 'waden', name: 'Waden', p: [0.485, 0.73]},
  {key: 'oberschenkel', name: 'Oberschenkel', p: [0.475, 0.56]},
  {key: 'gesäßmuskeln', name: 'Gesäß', p: [0.45, 0.47]},
  {key: 'rumpfmuskulatur', name: 'Rumpf', p: [0.48, 0.37]},
];
export const Muskeln = ({t, seg}: P) => {
  const at = MUSCLES.map((m, i) => cue(seg, m.key, 1.5 + i * 2.5));
  const kf = (idx: number) => at.map((a, i) => [a, MUSCLES[i].p[idx]] as [number, number]);
  const fy = keys(t, [[0, 0.5], ...kf(1), [at[3] + 3, 0.5]]);
  const fx = keys(t, [[0, 0.48], ...kf(0), [at[3] + 3, 0.48]]);
  const zoom = keys(t, [[0, 1], [at[0], 2.0], [at[3], 2.0], [at[3] + 3, 1.05]]);
  const cam = {zoom, fx, fy, sx: 560, sy: 540};
  return (
    <AbsoluteFill>
      <Figure clipStart={seg.start} {...cam} />
      {MUSCLES.map((m, i) => {
        const [x, y] = proj(m.p[0], m.p[1], cam);
        const o = interpolate(t, [at[i], at[i] + 0.4], [0, 1], clamp) * (0.55 + 0.45 * Math.sin(t * 6) ** 2);
        return <Glow key={m.key} x={x} y={y} r={110 * zoom / 1.6} o={o} />;
      })}
      <div style={{...RIGHT, top: 170}}>
        <Appear at={0.6} t={t}><Kicker color={C.red}>Aktive Muskeln</Kicker></Appear>
        <Panel style={{marginTop: 20}}>
          {MUSCLES.map((m, i) => (
            <Appear key={m.key} at={at[i]} t={t}>
              <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '14px 0', borderBottom: i < 3 ? `1px solid ${C.line}` : 'none'}}>
                <div style={{width: 22, height: 22, borderRadius: 11, background: C.red, boxShadow: `0 0 18px ${C.red}`}} />
                <div style={{fontSize: 48, fontWeight: 900}}>{m.name}</div>
                {i === 3 && <div style={{fontSize: 26, color: C.mute}}>hält den Körper stabil</div>}
              </div>
            </Appear>
          ))}
        </Panel>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Szene 4: Koordination und Gleichgewicht ----------
export const Koordination = ({t, seg}: P) => {
  const zoom = keys(t, [[0, 1.1], [1.5, 2.3], [seg.duration - 2, 2.4], [seg.duration, 1.6]]);
  const cam = {zoom, fx: 0.48, fy: 0.84, sx: 560, sy: 600};
  const [fx0, fy0] = proj(0.48, 0.88, cam);
  const [hx, hy] = proj(0.48, 0.2, cam);
  const items = [['koordination', 'Koordination'], ['gleichgewicht', 'Gleichgewicht'], ['rhythmusgefühl', 'Rhythmusgefühl']];
  return (
    <AbsoluteFill>
      <Figure clipStart={seg.start} rate={0.4} {...cam} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {/* Bewegungslinien */}
        {[0, 1, 2].map((i) => {
          const p = ((t * 0.9 + i / 3) % 1);
          return <path key={i} d={`M${fx0 - 160},${fy0 - 40 - i * 30} Q${fx0},${fy0 - 220 - i * 40} ${fx0 + 160},${fy0 - 40 - i * 30}`}
            stroke={C.blue} strokeWidth={4} fill="none" strokeDasharray="600" strokeDashoffset={600 * (1 - p)} opacity={0.7 * (1 - p)} />;
        })}
        {/* Lot: Körperschwerpunkt über den Füßen */}
        <line x1={fx0} y1={Math.max(0, hy)} x2={fx0} y2={fy0 + 30} stroke={C.gold} strokeWidth={3} strokeDasharray="10 10" opacity={0.8} />
        <circle cx={fx0} cy={fy0 + 30} r={14} fill={C.gold} />
      </svg>
      <div style={{...RIGHT, top: 160}}>
        <Appear at={0.6} t={t}><Kicker color={C.blue}>Zeitlupe · Füße</Kicker></Appear>
        <Panel style={{marginTop: 20}}>
          {items.map(([k, n], i) => (
            <Appear key={k} at={cue(seg, k, 1.5 + i)} t={t}>
              <div style={{fontSize: 48, fontWeight: 900, padding: '12px 0'}}><span style={{color: C.blue}}>✓</span> {n}</div>
            </Appear>
          ))}
        </Panel>
        <Appear at={cue(seg, 'gleichgewicht', 3)} t={t}>
          <Panel style={{marginTop: 24}}>
            <div style={{fontSize: 24, color: C.mute, letterSpacing: 2}}>GLEICHGEWICHT</div>
            <div style={{position: 'relative', height: 60, marginTop: 14, borderRadius: 30, background: 'rgba(255,255,255,0.08)', border: `2px solid ${C.line}`}}>
              <div style={{position: 'absolute', left: '50%', top: 6, bottom: 6, width: 2, background: C.gold}} />
              <div style={{position: 'absolute', top: 10, width: 40, height: 40, borderRadius: 20, background: C.gold,
                left: `calc(50% - 20px + ${Math.sin(t * 2.2) * interpolate(t, [0, seg.duration], [120, 15], clamp)}px)`}} />
            </div>
            <div style={{fontSize: 22, color: C.mute, marginTop: 10}}>mit Übung zunehmend sicherer · Illustration</div>
          </Panel>
        </Appear>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Szene 5: Zeitleiste ----------
const STEPS = [
  ['Nach 1–2 Wochen', 'Gewöhnung an die Bewegung'],
  ['Nach 3–4 Wochen', 'mögliche Verbesserungen von Koordination und Ausdauer'],
  ['Nach 2–3 Monaten', 'weitere mögliche Verbesserungen der Leistungsfähigkeit'],
];
export const Wochen = ({t, seg}: P) => {
  const cam = {zoom: keys(t, [[0, 1.15], [seg.duration, 1.0]]), fx: 0.48, fy: 0.5, sx: 470, sy: 540};
  const at = [1.2, 3.2, 5.2];
  const prog = interpolate(t, [1, 7], [0, 1], {...clamp, easing: ease});
  return (
    <AbsoluteFill>
      <Figure clipStart={seg.start} {...cam} />
      <div style={{position: 'absolute', left: 900, right: 90, top: 140}}>
        <Appear at={0.4} t={t}><Kicker>Mögliche Entwicklung</Kicker></Appear>
        <div style={{position: 'relative', marginTop: 40, paddingLeft: 70}}>
          <div style={{position: 'absolute', left: 22, top: 20, width: 6, height: 560, background: 'rgba(255,255,255,0.12)', borderRadius: 3}} />
          <div style={{position: 'absolute', left: 22, top: 20, width: 6, height: 560 * prog, background: C.gold, borderRadius: 3, boxShadow: `0 0 16px ${C.gold}`}} />
          {STEPS.map(([h, d], i) => (
            <Appear key={h} at={at[i]} t={t} style={{position: 'relative', marginBottom: 46}}>
              <div style={{position: 'absolute', left: -62, top: 10, width: 30, height: 30, borderRadius: 15, background: C.gold, boxShadow: `0 0 20px ${C.gold}`}} />
              <Panel style={{padding: '24px 30px'}}>
                <div style={{fontSize: 44, fontWeight: 900, color: C.gold}}>{h}</div>
                <div style={{fontSize: 34, fontWeight: 600, marginTop: 6}}>{d}</div>
              </Panel>
            </Appear>
          ))}
        </div>
        <Appear at={cue(seg, 'individuell', 8)} t={t}>
          <div style={{fontFamily: FONT, fontSize: 28, color: C.mute, marginTop: 4}}>Keine garantierten Ergebnisse – Fortschritte sind individuell unterschiedlich.</div>
        </Appear>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Szene 6: Energiebilanz ----------
export const Abnehmen = ({t, seg}: P) => {
  const cam = {zoom: keys(t, [[0, 1.0], [seg.duration, 1.12]]), fx: 0.48, fy: 0.5, sx: 470, sy: 540};
  const tilt = interpolate(t, [cue(seg, 'garantieren', 4), cue(seg, 'garantieren', 4) + 1.2, cue(seg, 'energiebilanz', 8), cue(seg, 'energiebilanz', 8) + 1.2], [0, -9, -9, 0], {...clamp, easing: ease});
  return (
    <AbsoluteFill>
      <Figure clipStart={seg.start} {...cam} />
      <div style={{position: 'absolute', left: 900, right: 90, top: 130}}>
        <Appear at={0.4} t={t}><Kicker>Energiebilanz</Kicker></Appear>
        <Appear at={0.8} t={t}>
          <Panel style={{marginTop: 20}}>
            <svg width={840} height={330}>
              <polygon points="420,300 380,330 460,330" fill={C.gold} />
              <g transform={`rotate(${tilt} 420 300)`}>
                <rect x={60} y={294} width={720} height={12} rx={6} fill={C.white} />
                <line x1={140} y1={300} x2={140} y2={200} stroke={C.white} strokeWidth={3} />
                <line x1={700} y1={300} x2={700} y2={200} stroke={C.white} strokeWidth={3} />
                <rect x={40} y={140} width={200} height={70} rx={14} fill="rgba(92,200,255,0.25)" stroke={C.blue} strokeWidth={3} />
                <text x={140} y={185} fill={C.white} fontFamily={FONT} fontSize={28} fontWeight={800} textAnchor="middle">Aufnahme</text>
                <rect x={600} y={140} width={200} height={70} rx={14} fill="rgba(255,59,59,0.25)" stroke={C.red} strokeWidth={3} />
                <text x={700} y={185} fill={C.white} fontFamily={FONT} fontSize={28} fontWeight={800} textAnchor="middle">Verbrauch</text>
              </g>
              <text x={140} y={80} fill={C.mute} fontFamily={FONT} fontSize={24} textAnchor="middle">Essen &amp; Trinken</text>
              <text x={700} y={80} fill={C.mute} fontFamily={FONT} fontSize={24} textAnchor="middle">Grundumsatz + Bewegung</text>
            </svg>
          </Panel>
        </Appear>
        <Appear at={cue(seg, 'energie', 1.5)} t={t}>
          <Panel style={{marginTop: 22, borderColor: 'rgba(242,193,78,0.5)'}}>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 20}}>
              <div style={{fontSize: 60, fontWeight: 900, color: C.gold}}>≈ 50–70 kcal</div>
              <div style={{fontSize: 28, fontWeight: 700}}>in 5 Minuten*</div>
            </div>
            <div style={{fontSize: 20, color: C.mute, marginTop: 8}}>* grobe Schätzung für ca. 70 kg, je nach Tempo · Basis: Compendium of Physical Activities (MET-Werte)</div>
          </Panel>
        </Appear>
        <Appear at={cue(seg, 'garantieren', 4)} t={t}>
          <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 800, color: C.white, marginTop: 24}}>5 Minuten allein garantieren <span style={{color: C.red}}>keinen</span> Gewichtsverlust.</div>
        </Appear>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Szene 7: 5-Minuten-Routine ----------
const PLAN = [
  {d: 1, n: '1 Min Seilspringen', jump: true}, {d: 0.5, n: '30 s Pause'}, {d: 1, n: '1 Min Seilspringen', jump: true},
  {d: 0.5, n: '30 s Pause'}, {d: 1, n: '1 Min Seilspringen', jump: true}, {d: 1, n: '1 Min lockeres Gehen'},
];
export const Routine = ({t, seg}: P) => {
  const a = seg.voiceEnd - 1.5, b = seg.duration - 1; // Plan läuft im Zeitraffer durch
  const p = interpolate(t, [a, b], [0, 5], clamp);
  let acc = 0, idx = -1;
  PLAN.forEach((s, i) => { if (p >= acc && p < acc + s.d) idx = i; acc += s.d; });
  if (p >= 5) idx = 5;
  const active = t >= a ? PLAN[idx] : undefined;
  const dim = active && !active.jump ? 0.45 : 0;
  const cam = {zoom: 1.0, fx: 0.48, fy: 0.5, sx: 470, sy: 540};
  return (
    <AbsoluteFill>
      <Figure clipStart={seg.start} rate={active && !active.jump ? 0.15 : 1} {...cam} dim={dim} />
      {active && !active.jump && (
        <div style={{position: 'absolute', left: 170, width: 600, top: 470, textAlign: 'center', fontFamily: FONT, fontSize: 64, fontWeight: 900, color: C.blue,
          textShadow: '0 4px 20px rgba(0,0,0,0.8)'}}>{idx === 5 ? 'Locker gehen' : 'Pause'}</div>
      )}
      <div style={{position: 'absolute', left: 900, right: 90, top: 140}}>
        <Appear at={0.4} t={t}><Kicker>Die 5-Minuten-Routine · für Anfänger</Kicker></Appear>
        <Panel style={{marginTop: 22}}>
          {PLAN.map((s, i) => {
            let start = 0; for (let j = 0; j < i; j++) start += PLAN[j].d;
            const fill = interpolate(p, [start, start + s.d], [0, 1], clamp);
            const on = i === idx && t >= a;
            return (
              <Appear key={i} at={0.8 + i * 0.35} t={t}>
                <div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '10px 0'}}>
                  <div style={{width: 300 * s.d + 40, height: 46, borderRadius: 12, background: 'rgba(255,255,255,0.08)', position: 'relative', overflow: 'hidden',
                    border: on ? `2px solid ${C.gold}` : `1px solid ${C.line}`}}>
                    <div style={{position: 'absolute', inset: 0, width: `${fill * 100}%`, background: s.jump ? C.red : C.blue, opacity: 0.85}} />
                  </div>
                  <div style={{fontSize: 34, fontWeight: on ? 900 : 600, color: on ? C.gold : C.white}}>{s.n}</div>
                </div>
              </Appear>
            );
          })}
        </Panel>
        <Appear at={cue(seg, 'langsam', 2)} t={t}>
          <div style={{fontFamily: FONT, fontSize: 30, color: C.mute, marginTop: 20}}>Langsam beginnen · Belastung schrittweise steigern</div>
        </Appear>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Szene 8: Abschluss ----------
export const Ende = ({t, seg}: P) => {
  const endAt = seg.duration - 4.5;
  const zoom = keys(t, [[0, 1.7], [endAt, 0.95]]);
  const cam = {zoom, fx: 0.48, fy: 0.45, sx: 960, sy: 520};
  const lines = ['5 Minuten täglich.', 'Kleine Gewohnheit.', 'Mehr Bewegung.'];
  const card = interpolate(t, [endAt, endAt + 0.6], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Figure clipStart={seg.start} rate={0.5} {...cam} dim={0.55 * card} />
      <div style={{position: 'absolute', left: 90, top: 300, fontFamily: FONT, opacity: 1 - card}}>
        {lines.map((l, i) => (
          <Appear key={l} at={seg.voiceEnd - 2 + i * 0.8} t={t}>
            <div style={{fontSize: 76, fontWeight: 900, color: i === 2 ? C.gold : C.white, lineHeight: 1.15, textShadow: '0 4px 20px rgba(0,0,0,0.8)'}}>{l}</div>
          </Appear>
        ))}
      </div>
      {card > 0 && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: card}}>
          <Img src={staticFile('logo.png')} style={{height: 120, borderRadius: 14, marginBottom: 30}} />
          <div style={{fontFamily: FONT, fontSize: 64, fontWeight: 900, color: C.white, textAlign: 'center', maxWidth: 1400, lineHeight: 1.15}}>
            Abonniere den Kanal für mehr <span style={{color: C.gold}}>Fitness- und Gesundheitswissen!</span></div>
          <div style={{marginTop: 34, background: C.red, color: '#fff', fontFamily: FONT, fontSize: 40, fontWeight: 900, padding: '16px 46px', borderRadius: 14,
            transform: `scale(${1 + 0.04 * Math.sin(t * 5)})`}}>ABONNIEREN</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const SCENES: Record<string, React.FC<P>> = {
  intro: Intro, herz: Herz, muskeln: Muskeln, koordination: Koordination, wochen: Wochen, abnehmen: Abnehmen, routine: Routine, ende: Ende,
};
