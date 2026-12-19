// Hochformat-Version (1080×1920) für YouTube Shorts / TikTok / Reels.
// Gleiche Stimme, Musik und Szenenlogik wie das 16:9-Video, aber eigenes Layout:
// Figur oben, Infotafeln in der Mitte, Untertitel oberhalb der Shorts-Bedienleiste.
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import DARI from '../public/dari.json';
import React from 'react';
import timelineFull from '../public/timeline.json';
import {Appear, C, FONT, Glow, Kicker, Panel, clamp, ease, keys} from './ui';

const W = 1080, H = 1920;
const BW = 1080, BH = 1920; // Clip-Grundgröße bei Zoom 1 (füllt das Bild)
const L = 60, R = 150; // Ränder (rechts Platz für Like/Kommentar-Buttons)
type Cam = {zoom: number; fx: number; fy: number; sx: number; sy: number};
type P = {t: number; seg: any};
const cue = (seg: any, w: string, fb = 1) => seg.cue[w] ?? fb;
const proj = (px: number, py: number, c: Cam) => [c.sx + (px - c.fx) * BW * c.zoom, c.sy + (py - c.fy) * BH * c.zoom];

const FigureV = ({clipStart, rate = 1, dim = 0, ...c}: Cam & {clipStart: number; rate?: number; dim?: number}) => {
  const {fps} = useVideoConfig();
  const w = BW * c.zoom, h = BH * c.zoom;
  const src = staticFile('clips/figur_lang.mp4');
  const from = Math.round(clipStart * fps);
  const mask = 'linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%)';
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.bg}}>
      {c.zoom < 1.02 && (
        <OffthreadVideo src={src} muted startFrom={from} playbackRate={rate}
          style={{position: 'absolute', width: W, height: H, objectFit: 'cover', filter: 'blur(40px) brightness(0.35)', transform: 'scale(1.2)'}} />
      )}
      <OffthreadVideo src={src} muted startFrom={from} playbackRate={rate}
        style={{position: 'absolute', left: c.sx - c.fx * w, top: c.sy - c.fy * h, width: w, height: h, maskImage: mask, WebkitMaskImage: mask}} />
      <AbsoluteFill style={{background: `rgba(4,8,20,${dim})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)'}} />
    </AbsoluteFill>
  );
};

// dunkler Verlauf hinter den Tafeln im unteren Bilddrittel
const Shade = ({from = 0.42}: {from?: number}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(5,10,26,0) ${from * 100 - 12}%, rgba(5,10,26,0.88) ${from * 100}%, rgba(5,10,26,0.92) 100%)`}} />
);
const Box = ({top, children}: any) => <div style={{position: 'absolute', left: L, right: R, top, fontFamily: FONT}}>{children}</div>;

// ---------- 1 Einstieg ----------
const Intro = ({t, seg}: P) => {
  const cam = {zoom: keys(t, [[0, 0.82], [seg.duration, 1.05]]), fx: 0.48, fy: 0.5, sx: 540, sy: 1180};
  return (
    <AbsoluteFill>
      <FigureV clipStart={seg.start} rate={0.5} {...cam} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,10,26,0.92) 0%, rgba(5,10,26,0.75) 30%, rgba(5,10,26,0) 48%)'}} />
      <Box top={250}>
        <Appear at={0.4} t={t}><Kicker>Zeitlupe · 5 Minuten am Tag</Kicker></Appear>
        <Appear at={0.8} t={t}>
          <div style={{fontSize: 72, fontWeight: 900, lineHeight: 1.08, color: C.white, marginTop: 18}}>
            Was passiert mit deinem Körper, wenn du jeden Tag nur <span style={{color: C.gold}}>5 Minuten</span> Seilspringen machst?
          </div>
        </Appear>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 2 Herz ----------
const HEART = 'M0,-30 C-8,-58 -52,-58 -52,-22 C-52,8 -20,30 0,56 C20,30 52,8 52,-22 C52,-58 8,-58 0,-30 Z';
const Herz = ({t, seg}: P) => {
  const zoom = keys(t, [[0, 1], [2.5, 1.75], [seg.duration, 1.9]]);
  const cam = {zoom, fx: 0.48, fy: 0.3, sx: 540, sy: 560};
  const [hx, hy] = proj(0.49, 0.29, cam);
  const bpm = interpolate(t, [0, seg.duration], [70, 120], clamp);
  const beat = Math.pow(Math.max(0, Math.sin(((t * bpm) / 60) * 2 * Math.PI)), 8);
  const show = interpolate(t, [1.5, 2.5], [0, 1], clamp);
  const ecg = Array.from({length: 160}, (_, i) => {
    const x = i * 5.1, p = ((i / 160) * 4 + (t * bpm) / 60) % 1;
    const y = p > 0.42 && p < 0.47 ? -60 * Math.sin(((p - 0.42) / 0.05) * Math.PI) : p > 0.47 && p < 0.5 ? 22 * Math.sin(((p - 0.47) / 0.03) * Math.PI) : 0;
    return `${i ? 'L' : 'M'}${x},${70 + y}`;
  }).join(' ');
  const kA = cue(seg, 'herz-kreislauf-system', 4), kB = cue(seg, 'ausdauer', 7);
  return (
    <AbsoluteFill>
      <FigureV clipStart={seg.start} {...cam} dim={0.2 * show} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: show}}>
        <defs><radialGradient id="hgv"><stop offset="0%" stopColor="#ff6b6b" /><stop offset="100%" stopColor="#a3101a" /></radialGradient></defs>
        {[...Array(10)].map((_, i) => {
          const a = (i / 10) * Math.PI * 2 + 0.3, Ln = 230 + (i % 3) * 110;
          const col = i % 2 ? C.blue : C.red;
          return <path key={i} d={`M${hx},${hy} Q${hx + Math.cos(a + 0.5) * Ln * 0.5},${hy + Math.sin(a + 0.5) * Ln * 0.6} ${hx + Math.cos(a) * Ln},${hy + Math.sin(a) * Ln * 1.2}`}
            stroke={col} strokeWidth={5} fill="none" strokeDasharray="18 16" strokeDashoffset={-t * (60 + bpm)} opacity={0.75} />;
        })}
        <g transform={`translate(${hx},${hy}) scale(${1.5 + 0.2 * beat})`}>
          <path d={HEART} fill="url(#hgv)" opacity={0.92} stroke="#ffd0d0" strokeWidth={2} />
          <path d="M-10,-40 C-10,-70 10,-80 30,-78" stroke="#ff8a8a" strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      </svg>
      <Glow x={hx} y={hy} r={200 + 60 * beat} o={0.5 * show} />
      <Shade from={0.52} />
      <Box top={940}>
        <Appear at={1.2} t={t}><Kicker>Herz &amp; Kreislauf</Kicker></Appear>
        <Appear at={1.6} t={t}>
          <Panel style={{marginTop: 16, padding: '22px 30px'}}>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
              <div style={{fontSize: 56, fontWeight: 900, color: C.red}}>Puls ↑</div>
              <div style={{fontSize: 26, color: C.mute}}>steigt nach kurzer Zeit</div>
            </div>
            <svg width={810} height={120}><path d={ecg} stroke={C.red} strokeWidth={4} fill="none" /></svg>
            <div style={{fontSize: 20, color: C.mute}}>Schematische Darstellung</div>
          </Panel>
        </Appear>
        <div style={{position: 'relative', marginTop: 20}}>
          <Appear at={kA} out={kB} t={t} style={{position: 'absolute', left: 0, right: 0}}>
            <Panel style={{borderColor: 'rgba(92,200,255,0.4)', padding: '22px 30px'}}>
              <div style={{fontSize: 38, fontWeight: 800}}>Herz-Kreislauf-System wird gefordert</div>
            </Panel>
          </Appear>
          <Appear at={kB} t={t} style={{position: 'absolute', left: 0, right: 0}}>
            <Panel style={{borderColor: 'rgba(242,193,78,0.5)', padding: '22px 30px'}}>
              <div style={{fontSize: 38, fontWeight: 800}}><span style={{color: C.gold}}>Ausdauer</span> kann sich verbessern</div>
              <div style={{fontSize: 24, color: C.mute, marginTop: 4}}>bei regelmäßigem Training</div>
            </Panel>
          </Appear>
        </div>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 3 Muskeln ----------
const MUSCLES = [
  {key: 'waden', name: 'Waden', p: [0.485, 0.73]},
  {key: 'oberschenkel', name: 'Oberschenkel', p: [0.475, 0.56]},
  {key: 'gesäßmuskeln', name: 'Gesäß', p: [0.45, 0.47]},
  {key: 'rumpfmuskulatur', name: 'Rumpf', p: [0.48, 0.37]},
];
const Muskeln = ({t, seg}: P) => {
  const at = MUSCLES.map((m, i) => cue(seg, m.key, 1.5 + i * 2.5));
  const kf = (idx: number) => at.map((a, i) => [a, MUSCLES[i].p[idx]] as [number, number]);
  const fy = keys(t, [[0, 0.5], ...kf(1), [at[3] + 3, 0.5]]);
  const fx = keys(t, [[0, 0.48], ...kf(0), [at[3] + 3, 0.48]]);
  const zoom = keys(t, [[0, 0.9], [at[0], 1.45], [at[3], 1.45], [at[3] + 3, 0.95]]);
  const cam = {zoom, fx, fy, sx: 540, sy: 560};
  return (
    <AbsoluteFill>
      <FigureV clipStart={seg.start} {...cam} />
      {MUSCLES.map((m, i) => {
        const [x, y] = proj(m.p[0], m.p[1], cam);
        const o = interpolate(t, [at[i], at[i] + 0.4], [0, 1], clamp) * (0.55 + 0.45 * Math.sin(t * 6) ** 2);
        return <Glow key={m.key} x={x} y={y} r={150 * zoom} o={o} />;
      })}
      <Shade from={0.54} />
      <Box top={960}>
        <Appear at={0.6} t={t}><Kicker color={C.red}>Aktive Muskeln</Kicker></Appear>
        <Panel style={{marginTop: 16, padding: '14px 30px'}}>
          {MUSCLES.map((m, i) => (
            <Appear key={m.key} at={at[i]} t={t}>
              <div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '10px 0', borderBottom: i < 3 ? `1px solid ${C.line}` : 'none'}}>
                <div style={{width: 20, height: 20, borderRadius: 10, background: C.red, boxShadow: `0 0 18px ${C.red}`}} />
                <div style={{fontSize: 44, fontWeight: 900}}>{m.name}</div>
                {i === 3 && <div style={{fontSize: 24, color: C.mute}}>hält den Körper stabil</div>}
              </div>
            </Appear>
          ))}
        </Panel>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 4 Koordination ----------
const Koordination = ({t, seg}: P) => {
  const zoom = keys(t, [[0, 1.0], [1.5, 1.6], [seg.duration - 2, 1.7], [seg.duration, 1.2]]);
  const cam = {zoom, fx: 0.48, fy: 0.84, sx: 540, sy: 720};
  const [fx0, fy0] = proj(0.48, 0.88, cam);
  const [, hy] = proj(0.48, 0.2, cam);
  const items = [['koordination', 'Koordination'], ['gleichgewicht', 'Gleichgewicht'], ['rhythmusgefühl', 'Rhythmusgefühl']];
  return (
    <AbsoluteFill>
      <FigureV clipStart={seg.start} rate={0.4} {...cam} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {[0, 1, 2].map((i) => {
          const p = (t * 0.9 + i / 3) % 1;
          return <path key={i} d={`M${fx0 - 170},${fy0 - 40 - i * 30} Q${fx0},${fy0 - 240 - i * 40} ${fx0 + 170},${fy0 - 40 - i * 30}`}
            stroke={C.blue} strokeWidth={5} fill="none" strokeDasharray="600" strokeDashoffset={600 * (1 - p)} opacity={0.7 * (1 - p)} />;
        })}
        <line x1={fx0} y1={Math.max(0, hy)} x2={fx0} y2={fy0 + 30} stroke={C.gold} strokeWidth={3} strokeDasharray="10 10" opacity={0.8} />
        <circle cx={fx0} cy={fy0 + 30} r={14} fill={C.gold} />
      </svg>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,10,26,0.85) 0%, rgba(5,10,26,0) 20%)'}} />
      <Shade from={0.54} />
      <Box top={230}>
        <Appear at={cue(seg, 'gleichgewicht', 3)} t={t}>
          <Panel style={{padding: '18px 28px'}}>
            <div style={{fontSize: 22, color: C.mute, letterSpacing: 2}}>GLEICHGEWICHT</div>
            <div style={{position: 'relative', height: 54, marginTop: 12, borderRadius: 27, background: 'rgba(255,255,255,0.08)', border: `2px solid ${C.line}`}}>
              <div style={{position: 'absolute', left: '50%', top: 6, bottom: 6, width: 2, background: C.gold}} />
              <div style={{position: 'absolute', top: 8, width: 36, height: 36, borderRadius: 18, background: C.gold,
                left: `calc(50% - 18px + ${Math.sin(t * 2.2) * interpolate(t, [0, seg.duration], [120, 15], clamp)}px)`}} />
            </div>
            <div style={{fontSize: 20, color: C.mute, marginTop: 8}}>mit Übung zunehmend sicherer · Illustration</div>
          </Panel>
        </Appear>
      </Box>
      <Box top={980}>
        <Appear at={0.6} t={t}><Kicker color={C.blue}>Zeitlupe · Füße</Kicker></Appear>
        <Panel style={{marginTop: 16, padding: '14px 30px'}}>
          {items.map(([k, n], i) => (
            <Appear key={k} at={cue(seg, k, 1.5 + i)} t={t}>
              <div style={{fontSize: 46, fontWeight: 900, padding: '8px 0'}}><span style={{color: C.blue}}>✓</span> {n}</div>
            </Appear>
          ))}
        </Panel>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 5 Zeitleiste ----------
const STEPS = [
  ['Nach 1–2 Wochen', 'Gewöhnung an die Bewegung'],
  ['Nach 3–4 Wochen', 'mögliche Verbesserungen von Koordination und Ausdauer'],
  ['Nach 2–3 Monaten', 'weitere mögliche Verbesserungen der Leistungsfähigkeit'],
];
const Wochen = ({t, seg}: P) => {
  const cam = {zoom: keys(t, [[0, 1.05], [seg.duration, 0.95]]), fx: 0.48, fy: 0.5, sx: 540, sy: 960};
  const at = [1.2, 3.2, 5.2];
  const prog = interpolate(t, [1, 7], [0, 1], {...clamp, easing: ease});
  return (
    <AbsoluteFill>
      <FigureV clipStart={seg.start} {...cam} dim={0.45} />
      <Box top={470}>
        <Appear at={0.4} t={t}><Kicker>Mögliche Entwicklung</Kicker></Appear>
        <div style={{position: 'relative', marginTop: 30, paddingLeft: 64}}>
          <div style={{position: 'absolute', left: 20, top: 20, width: 6, height: 600, background: 'rgba(255,255,255,0.12)', borderRadius: 3}} />
          <div style={{position: 'absolute', left: 20, top: 20, width: 6, height: 600 * prog, background: C.gold, borderRadius: 3, boxShadow: `0 0 16px ${C.gold}`}} />
          {STEPS.map(([h, d], i) => (
            <Appear key={h} at={at[i]} t={t} style={{position: 'relative', marginBottom: 34}}>
              <div style={{position: 'absolute', left: -58, top: 10, width: 28, height: 28, borderRadius: 14, background: C.gold, boxShadow: `0 0 20px ${C.gold}`}} />
              <Panel style={{padding: '22px 28px'}}>
                <div style={{fontSize: 44, fontWeight: 900, color: C.gold}}>{h}</div>
                <div style={{fontSize: 33, fontWeight: 600, marginTop: 6, lineHeight: 1.2}}>{d}</div>
              </Panel>
            </Appear>
          ))}
        </div>
        <Appear at={cue(seg, 'individuell', 8)} t={t}>
          <div style={{fontSize: 27, color: C.mute}}>Keine garantierten Ergebnisse – Fortschritte sind individuell unterschiedlich.</div>
        </Appear>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 6 Energiebilanz ----------
const Abnehmen = ({t, seg}: P) => {
  const cam = {zoom: keys(t, [[0, 0.95], [seg.duration, 1.05]]), fx: 0.48, fy: 0.5, sx: 540, sy: 960};
  const g = cue(seg, 'garantieren', 4), e = cue(seg, 'energiebilanz', 8);
  const tilt = interpolate(t, [g, g + 1.2, e, e + 1.2], [0, -9, -9, 0], {...clamp, easing: ease});
  return (
    <AbsoluteFill>
      <FigureV clipStart={seg.start} {...cam} dim={0.45} />
      <Box top={520}>
        <Appear at={0.4} t={t}><Kicker>Energiebilanz</Kicker></Appear>
        <Appear at={0.8} t={t}>
          <Panel style={{marginTop: 16, padding: '20px 20px'}}>
            <svg width={830} height={320} viewBox="0 0 840 330">
              <polygon points="420,300 380,330 460,330" fill={C.gold} />
              <g transform={`rotate(${tilt} 420 300)`}>
                <rect x={60} y={294} width={720} height={12} rx={6} fill={C.white} />
                <line x1={140} y1={300} x2={140} y2={200} stroke={C.white} strokeWidth={3} />
                <line x1={700} y1={300} x2={700} y2={200} stroke={C.white} strokeWidth={3} />
                <rect x={30} y={135} width={220} height={76} rx={14} fill="rgba(92,200,255,0.25)" stroke={C.blue} strokeWidth={3} />
                <text x={140} y={184} fill={C.white} fontFamily={FONT} fontSize={32} fontWeight={800} textAnchor="middle">Aufnahme</text>
                <rect x={590} y={135} width={220} height={76} rx={14} fill="rgba(255,59,59,0.25)" stroke={C.red} strokeWidth={3} />
                <text x={700} y={184} fill={C.white} fontFamily={FONT} fontSize={32} fontWeight={800} textAnchor="middle">Verbrauch</text>
              </g>
              <text x={140} y={80} fill={C.mute} fontFamily={FONT} fontSize={28} textAnchor="middle">Essen &amp; Trinken</text>
              <text x={680} y={80} fill={C.mute} fontFamily={FONT} fontSize={28} textAnchor="middle">Grundumsatz + Bewegung</text>
            </svg>
          </Panel>
        </Appear>
        <Appear at={cue(seg, 'energie', 1.5)} t={t}>
          <Panel style={{marginTop: 20, borderColor: 'rgba(242,193,78,0.5)', padding: '22px 30px'}}>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
              <div style={{fontSize: 58, fontWeight: 900, color: C.gold}}>≈ 50–70 kcal</div>
              <div style={{fontSize: 28, fontWeight: 700}}>in 5 Minuten*</div>
            </div>
            <div style={{fontSize: 20, color: C.mute, marginTop: 8, lineHeight: 1.3}}>* grobe Schätzung für ca. 70 kg, je nach Tempo · Basis: Compendium of Physical Activities (MET-Werte)</div>
          </Panel>
        </Appear>
        <Appear at={g} t={t}>
          <div style={{fontSize: 36, fontWeight: 800, color: C.white, marginTop: 22}}>5 Minuten allein garantieren <span style={{color: C.red}}>keinen</span> Gewichtsverlust.</div>
        </Appear>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 7 Routine ----------
const PLAN = [
  {d: 1, n: '1 Min Seilspringen', jump: true}, {d: 0.5, n: '30 s Pause'}, {d: 1, n: '1 Min Seilspringen', jump: true},
  {d: 0.5, n: '30 s Pause'}, {d: 1, n: '1 Min Seilspringen', jump: true}, {d: 1, n: '1 Min lockeres Gehen'},
];
const Routine = ({t, seg}: P) => {
  const a = seg.voiceEnd - 1.5, b = seg.duration - 1;
  const p = interpolate(t, [a, b], [0, 5], clamp);
  let acc = 0, idx = -1;
  PLAN.forEach((s, i) => { if (p >= acc && p < acc + s.d) idx = i; acc += s.d; });
  if (p >= 5) idx = 5;
  const active = t >= a ? PLAN[idx] : undefined;
  const rest = !!active && !active.jump;
  const cam = {zoom: 0.95, fx: 0.48, fy: 0.5, sx: 540, sy: 960};
  return (
    <AbsoluteFill>
      <FigureV clipStart={seg.start} rate={rest ? 0.15 : 1} {...cam} dim={rest ? 0.6 : 0.42} />
      {rest && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: FONT, fontSize: 80, fontWeight: 900, color: C.blue,
          textShadow: '0 4px 20px rgba(0,0,0,0.8)'}}>{idx === 5 ? 'Locker gehen' : 'Pause'}</div>
      )}
      <Box top={560}>
        <Appear at={0.4} t={t}><Kicker>5-Minuten-Routine · für Anfänger</Kicker></Appear>
        <Panel style={{marginTop: 16, padding: '18px 26px'}}>
          {PLAN.map((s, i) => {
            let start = 0; for (let j = 0; j < i; j++) start += PLAN[j].d;
            const fill = interpolate(p, [start, start + s.d], [0, 1], clamp);
            const on = i === idx && t >= a;
            return (
              <Appear key={i} at={0.8 + i * 0.35} t={t}>
                <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '10px 0'}}>
                  <div style={{width: 260 * s.d + 30, height: 50, borderRadius: 12, background: 'rgba(255,255,255,0.08)', position: 'relative', overflow: 'hidden',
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
          <div style={{fontSize: 30, color: C.mute, marginTop: 18}}>Langsam beginnen · Belastung schrittweise steigern</div>
        </Appear>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 8 Abschluss ----------
const Ende = ({t, seg}: P) => {
  const endAt = seg.duration - 4.5;
  const cam = {zoom: keys(t, [[0, 1.35], [endAt, 0.85]]), fx: 0.48, fy: 0.45, sx: 540, sy: 1050};
  const lines = ['5 Minuten täglich.', 'Kleine Gewohnheit.', 'Mehr Bewegung.'];
  const card = interpolate(t, [endAt, endAt + 0.6], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <FigureV clipStart={seg.start} rate={0.5} {...cam} dim={0.6 * card} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,10,26,0.85) 0%, rgba(5,10,26,0.5) 25%, rgba(5,10,26,0) 40%)', opacity: 1 - card}} />
      <Box top={270}>
        <div style={{opacity: 1 - card}}>
          {lines.map((l, i) => (
            <Appear key={l} at={seg.voiceEnd - 2 + i * 0.8} t={t}>
              <div style={{fontSize: 82, fontWeight: 900, color: i === 2 ? C.gold : C.white, lineHeight: 1.15, textShadow: '0 4px 20px rgba(0,0,0,0.8)'}}>{l}</div>
            </Appear>
          ))}
        </div>
      </Box>
      {card > 0 && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: card, padding: '0 70px', paddingBottom: 200}}>
          <Img src={staticFile('logo.png')} style={{height: 140, borderRadius: 14, marginBottom: 34}} />
          <div style={{fontFamily: FONT, fontSize: 66, fontWeight: 900, color: C.white, textAlign: 'center', lineHeight: 1.15}}>
            Abonniere den Kanal für mehr <span style={{color: C.gold}}>Fitness- und Gesundheitswissen!</span></div>
          <div style={{marginTop: 40, background: C.red, color: '#fff', fontFamily: FONT, fontSize: 44, fontWeight: 900, padding: '18px 52px', borderRadius: 14,
            transform: `scale(${1 + 0.04 * Math.sin(t * 5)})`}}>ABONNIEREN</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const SCENES_V: Record<string, React.FC<P>> = {
  intro: Intro, herz: Herz, muskeln: Muskeln, koordination: Koordination, wochen: Wochen, abnehmen: Abnehmen, routine: Routine, ende: Ende,
};

// Untertitel höher als üblich (über Titel/Kanalname der Shorts-Oberfläche)
// Mit dari: deutsche Zeile + Dari-Übersetzung darunter (etwas höher angesetzt, kleinere Schrift)
const SubsV = ({lines, t, fa}: {lines: any[]; t: number; fa?: string[]}) => {
  const ci = lines.findIndex((l) => t >= l.s - 0.05 && t < l.e + 0.25);
  if (ci < 0) return null;
  const cur = lines[ci];
  const a = interpolate(t, [cur.s - 0.05, cur.s + 0.15], [0, 1], clamp);
  const words = cur.text.split(' ');
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: fa ? 1395 : 1450, display: 'flex', justifyContent: 'center', opacity: a}}>
      <div style={{background: 'rgba(4,8,22,0.8)', borderRadius: 18, padding: fa ? '12px 24px 10px' : '14px 26px', textAlign: 'center',
        fontFamily: FONT, fontSize: fa ? 44 : 50, fontWeight: 800, lineHeight: 1.22, color: C.white}}>
        {cur.words.map((w: any, i: number) => {
          const on = t >= w.s && t < w.e + 0.08;
          return (
            <span key={i} style={{color: on ? C.gold : t >= w.s ? C.white : 'rgba(238,243,255,0.55)', display: 'inline-block',
              textShadow: on ? '0 0 18px rgba(242,193,78,0.55)' : 'none', margin: '0 6px'}}>{words[i] ?? w.w}</span>
          );
        })}
        {fa && fa[ci] && (
          <div style={{fontFamily: 'Vazirmatn', direction: 'rtl', fontSize: 42, fontWeight: 700, lineHeight: 1.45, color: '#9fdcff', marginTop: 6}}>{fa[ci]}</div>
        )}
      </div>
    </div>
  );
};

const XF = 12;
const SceneWrapV = ({seg, dari}: {seg: any; dari?: boolean}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = Math.round(seg.duration * fps);
  const S = SCENES_V[seg.id];
  const o = interpolate(f, [0, seg.id === 'intro' ? 20 : XF, dur, dur + XF], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{opacity: o}}>
      <S t={f / fps} seg={seg} />
      <SubsV lines={seg.lines} t={f / fps} fa={dari ? (DARI as any)[seg.id] : undefined} />
    </AbsoluteFill>
  );
};

export const SeilShort = ({tl = timelineFull, musik = 'musik.wav', sfx = 'sfx.wav', dari = false}: {tl?: any; musik?: string; sfx?: string; dari?: boolean}) => {
  const timeline = tl;
  const [font] = React.useState(() => (dari ? delayRender('Vazirmatn') : null));
  React.useEffect(() => {
    if (font === null) return;
    new FontFace('Vazirmatn', `url(${staticFile('fonts/Vazirmatn-Bold.ttf')})`).load()
      .then((ff) => { (document as any).fonts.add(ff); continueRender(font); })
      .catch(() => continueRender(font));
  }, [font]);
  const {fps, durationInFrames} = useVideoConfig();
  const f = useCurrentFrame();
  const T = f / fps;
  const duck = Math.max(0, ...timeline.segments.map((s: any) =>
    interpolate(T, [s.start + s.voiceAt - 0.4, s.start + s.voiceAt, s.start + s.voiceEnd, s.start + s.voiceEnd + 0.8], [0, 1, 1, 0], clamp)));
  const music = interpolate(f, [0, 30, durationInFrames - 60, durationInFrames], [0, 1, 1, 0], clamp) * (0.42 - 0.3 * duck);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {timeline.segments.map((s: any) => (
        <Sequence key={s.id} from={Math.round(s.start * fps)} durationInFrames={Math.round(s.duration * fps) + XF}>
          <SceneWrapV seg={s} dari={dari} />
        </Sequence>
      ))}
      <Img src={staticFile('logo.png')} style={{position: 'absolute', top: 120, right: 50, height: 72, borderRadius: 8, opacity: 0.9}} />
      <div style={{position: 'absolute', left: L, top: 132, width: 640, fontFamily: FONT, fontSize: 20, lineHeight: 1.3, color: 'rgba(255,255,255,0.5)'}}>
        3D-Animation KI-generiert (Google Flow) · Schematische Darstellung</div>
      {timeline.segments.map((s: any) => (
        <Sequence key={`v${s.id}`} from={Math.round((s.start + s.voiceAt) * fps)} layout="none"><Audio src={staticFile(s.audio)} /></Sequence>
      ))}
      <Audio src={staticFile(musik)} volume={() => music} />
      <Audio src={staticFile(sfx)} volume={0.8} />
    </AbsoluteFill>
  );
};
