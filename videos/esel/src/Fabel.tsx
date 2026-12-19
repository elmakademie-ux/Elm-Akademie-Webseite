// Fabel-Short „Der Esel im Brunnen“ (1080×1920): flache 2D-Animation, Stimme, Musik, deutsche + Dari-Untertitel.
import {AbsoluteFill, Audio, Easing, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import React from 'react';
import TL from '../public/timeline.json';
import EV from '../public/events.json';
import DARI from '../public/dari.json';

const W = 1080, H = 1920;
const FONT = '"Inter", "DejaVu Sans", Arial, sans-serif';
const GOLD = '#f5c451';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.33, 1, 0.68, 1);
const io = Easing.inOut(Easing.cubic);
const keys = (t: number, k: [number, number][]) => interpolate(t, k.map((x) => x[0]), k.map((x) => x[1]), {...cl, easing: io});
const seg: Record<string, any> = Object.fromEntries(TL.segments.map((s: any) => [s.id, s]));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const fadeIn = (t: number, a: number, d = 0.4) => interpolate(t, [a, a + d], [0, 1], {...cl, easing: ease});

// ---------- Welt: Bauernhof mit Brunnen (Querschnitt) ----------
const GROUND = 560, WX0 = 380, WX1 = 700, BOTTOM = 1340, DEPTH = BOTTOM - GROUND;
const STEP = DEPTH / EV.rising.length;

const level = (T: number) => EV.rising.reduce((acc: number, r: number) => acc + STEP * interpolate(T, [r + 0.45, r + 0.85], [0, 1], {...cl, easing: io}), 0);

// Esel: Position der Hufe in Weltkoordinaten
const donkeyPos = (T: number) => {
  const feet = BOTTOM - level(T);
  const c = EV.climbOut;
  if (T < c) return {x: 540, y: feet, run: 0};
  const up = interpolate(T, [c, c + 0.6], [0, 1], {...cl, easing: io});
  const run = interpolate(T, [c + 0.5, c + 2.6], [0, 1], {...cl, easing: Easing.in(Easing.quad)});
  const hop = Math.sin(Math.PI * up) * 70;
  return {x: 540 + up * 160 + run * 700, y: GROUND - hop - Math.abs(Math.sin(T * 14)) * 14 * (run > 0 ? 1 : 0), run};
};

const Donkey = ({x, y, shake = 0, bray = 0, pile = 0, gallop = 0, T}: any) => {
  const j = shake * Math.sin(T * 55) * 7;
  const legSw = gallop ? Math.sin(T * 14) * 18 : 0;
  const head = -22 * bray + (gallop ? Math.sin(T * 14) * 4 : 0);
  return (
    <g transform={`translate(${x + j},${y}) rotate(${shake * Math.sin(T * 40) * 2.5})`}>
      <path d="M-108,-150 Q-142,-118 -132,-72" stroke="#6f6f78" strokeWidth={8} fill="none" strokeLinecap="round" />
      <ellipse cx={-132} cy={-66} rx={9} ry={17} fill="#3a3a40" />
      {[[-86, -1], [52, 1]].map(([lx, s], i) => (
        <g key={i} transform={`rotate(${s * legSw} ${lx + 11} -100)`}><rect x={lx} y={-100} width={20} height={100} rx={8} fill="#77777f" /><rect x={lx - 1} y={-12} width={22} height={12} rx={4} fill="#2e2e33" /></g>
      ))}
      <ellipse cx={-5} cy={-135} rx={112} ry={52} fill="#9b9ba4" />
      <ellipse cx={0} cy={-108} rx={78} ry={24} fill="#b8b8bf" />
      {[[-58, 1], [76, -1]].map(([lx, s], i) => (
        <g key={i} transform={`rotate(${s * legSw} ${lx + 11} -100)`}><rect x={lx} y={-100} width={20} height={100} rx={8} fill="#8d8d96" /><rect x={lx - 1} y={-12} width={22} height={12} rx={4} fill="#2e2e33" /></g>
      ))}
      <path d="M58,-168 L96,-242 L138,-226 L104,-128 Z" fill="#9b9ba4" />
      <path d="M62,-176 L98,-250" stroke="#3a3a40" strokeWidth={11} strokeLinecap="round" />
      <g transform={`translate(118,-242) rotate(${head})`}>
        <ellipse cx={0} cy={-52} rx={11} ry={38} fill="#83838c" transform="rotate(-28 0 -20)" />
        <ellipse cx={14} cy={-54} rx={12} ry={40} fill="#9b9ba4" transform="rotate(-8 14 -20)" />
        <ellipse cx={14} cy={-56} rx={5} ry={28} fill="#d9b9b9" transform="rotate(-8 14 -20)" />
        <rect x={-14} y={-28} width={100} height={54} rx={26} fill="#9b9ba4" />
        <ellipse cx={76} cy={6} rx={27} ry={23} fill="#d8d2cb" />
        <circle cx={90} cy={-2} r={3.5} fill="#55555c" />
        {bray > 0.05 && <ellipse cx={80} cy={26} rx={16} ry={10 * bray} fill="#4a2228" />}
        <circle cx={34} cy={-8} r={6.5} fill="#1d1d22" /><circle cx={36} cy={-10} r={2} fill="#fff" />
      </g>
      {pile > 0 && <path d={`M-90,-182 Q-40,${-182 - pile} 10,${-184 - pile * 0.8} Q60,${-182 - pile * 0.5} 80,-176 Z`} fill="#6b4a2b" />}
    </g>
  );
};

const Farmer = ({x, y, ang, lean = 0, scratch = 0}: any) => (
  <g transform={`translate(${x},${y}) rotate(${lean * 14} 0 -100)`}>
    <rect x={-24} y={-98} width={18} height={98} rx={6} fill="#34445f" /><rect x={6} y={-98} width={18} height={98} rx={6} fill="#2c3a52" />
    <rect x={-28} y={-12} width={26} height={12} rx={5} fill="#3a2718" /><rect x={4} y={-12} width={28} height={12} rx={5} fill="#3a2718" />
    <rect x={-32} y={-205} width={64} height={115} rx={18} fill="#b8533c" />
    <path d="M-32,-170 L32,-170 M-32,-140 L32,-140 M-10,-205 L-10,-92 M12,-205 L12,-92" stroke="#943f2d" strokeWidth={4} />
    <circle cx={2} cy={-236} r={30} fill="#d7a072" />
    <path d="M-20,-222 Q2,-198 26,-220 L26,-212 Q2,-188 -20,-212 Z" fill="#6d5844" />
    <circle cx={16} cy={-240} r={3.5} fill="#2a1d14" />
    <ellipse cx={2} cy={-258} rx={54} ry={10} fill="#d9b45a" /><rect x={-26} y={-294} width={56} height={40} rx={12} fill="#e3c06a" />
    <rect x={-26} y={-266} width={56} height={8} fill="#a8582f" />
    {scratch > 0 ? (
      <path d={`M-26,-190 Q-52,-240 ${-18 + Math.sin(scratch * 30) * 4},-262`} stroke="#d7a072" strokeWidth={14} fill="none" strokeLinecap="round" />
    ) : null}
    <g transform={`rotate(${ang} 18 -180)`}>
      <path d="M18,-180 L70,-140" stroke="#b8533c" strokeWidth={16} strokeLinecap="round" />
      <circle cx={72} cy={-138} r={9} fill="#d7a072" />
      <line x1={20} y1={-196} x2={190} y2={-70} stroke="#8a5a32" strokeWidth={9} strokeLinecap="round" />
      <path d="M182,-80 L232,-56 L214,-18 L168,-44 Z" fill="#a9b1b8" stroke="#6d757c" strokeWidth={3} />
    </g>
  </g>
);

// Winkel der Schaufel: Ausholen und Werfen um jeden Wurf herum
const shovelAngle = (T: number) => {
  let a = 35;
  for (const t of EV.throws) {
    if (T > t - 0.5 && T < t + 0.4) {
      a = interpolate(T, [t - 0.5, t - 0.15, t, t + 0.4], [35, -10, -40, 35], {...cl, easing: io});
    }
  }
  return a;
};

const Clumps = ({T}: {T: number}) => (
  <>
    {EV.throws.map((t: number, i: number) => {
      const p = (T - t) / 0.45;
      if (p < 0 || p > 1.25) return null;
      const d = donkeyPos(t + 0.45);
      const tx = 540, ty = d.y - 170;
      return [...Array(7)].map((_, k) => {
        const q = Math.min(p, 1);
        const sx = 395 + rnd(i * 9 + k) * 20, sy = 462;
        const ex = tx - 80 + rnd(i * 13 + k) * 160, ey = ty + rnd(i * 7 + k) * 40;
        const px = sx + (ex - sx) * q, py = sy + (ey - sy) * q * q - Math.sin(Math.PI * q) * 60;
        const o = p > 1 ? 1 - (p - 1) * 4 : 1;
        return <circle key={`${i}-${k}`} cx={px} cy={py} r={9 + rnd(i + k * 3) * 10} fill={k % 2 ? '#6b4a2b' : '#7d5a37'} opacity={o} />;
      });
    })}
  </>
);

// Staub, der beim Schütteln wegfliegt
const Dust = ({x, y, t0, T, n = 12, spread = 140}: any) => {
  const p = (T - t0) / 0.7;
  if (p < 0 || p > 1) return null;
  return (
    <>
      {[...Array(n)].map((_, k) => {
        const a = rnd(k + t0 * 10) * Math.PI - Math.PI;
        const r = spread * ease(p) * (0.6 + rnd(k * 3 + t0) * 0.6);
        return <circle key={k} cx={x + Math.cos(a) * r * 1.4} cy={y + Math.sin(a) * r * 0.7 + p * p * 60} r={7 + rnd(k) * 8} fill="#8a6a46" opacity={(1 - p) * 0.9} />;
      })}
    </>
  );
};

const Bubble = ({x, y, text, size = 46, color = '#fff', bg = '#ffffff', fg = '#1b1b22', o = 1, tail = true}: any) => (
  <g opacity={o}>
    <foreignObject x={x - 400} y={y - 140} width={800} height={150}>
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'flex-end', height: '100%'}}>
        <div style={{background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: size, padding: '14px 26px', borderRadius: 26,
          boxShadow: '0 8px 24px rgba(0,0,0,0.35)', whiteSpace: 'nowrap', border: color !== '#fff' ? `4px solid ${color}` : 'none'}}>{text}</div>
      </div>
    </foreignObject>
    {tail && <path d={`M${x - 14},${y + 8} L${x},${y + 34} L${x + 16},${y + 8} Z`} fill={bg} />}
  </g>
);

const World = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const T = f / fps;
  const b = seg.brunnen, e = seg.erde, a = seg.aufstieg, l = seg.lehre;
  const d = donkeyPos(T);
  const lv = level(T);
  // Kamera: Fokuspunkt (fx, fy) der Welt landet bei (540, sy) auf dem Bildschirm
  const zk: [number, number][] = [[0, 1.0], [2.5, 1.2], [b.cue['stundenlang'], 1.55], [b.cue['bauer'] - 0.2, 1.55], [b.cue['bauer'] + 0.6, 1.5],
    [e.start + 0.3, 1.5], [e.start + 1.6, 1.0], [EV.riseFrom, 1.0], [EV.riseFrom + 1.2, 1.25], [EV.climbOut, 1.25], [EV.climbOut + 1, 1.0], [l.start, 1.0], [l.start + 0.8, 1.1]];
  const fyk: [number, number][] = [[0, 960], [2.5, 1000], [b.cue['stundenlang'], 1180], [b.cue['bauer'] - 0.2, 1180], [b.cue['bauer'] + 0.6, 420],
    [e.start + 0.3, 420], [e.start + 1.6, 960], [EV.riseFrom, 960], [EV.riseFrom + 1.2, d.y - 140], [EV.climbOut, GROUND - 140], [EV.climbOut + 1, 700], [l.start, 700], [l.start + 0.8, 950]];
  const fxk: [number, number][] = [[0, 540], [b.cue['bauer'] - 0.2, 540], [b.cue['bauer'] + 0.6, 330], [e.start + 0.3, 330], [e.start + 1.6, 540]];
  const z = keys(T, zk), fy = T > EV.riseFrom + 1.2 && T < EV.climbOut ? d.y - 140 : keys(T, fyk), fx = keys(T, fxk);
  const sy = 820;
  const brayK = Math.max(0, ...EV.bray.map((t: number) => interpolate(T, [t - 0.1, t + 0.1, t + 0.4, t + 0.6], [0, 1, 1, 0], cl)));
  const firstRise = EV.rising[0];
  const pileN = EV.lands.filter((x: number) => x <= T && x < EV.riseFrom).length;
  const pile = T < firstRise + 0.25 ? Math.min(pileN, 8) * 7 : interpolate(T, [firstRise + 0.25, firstRise + 0.5], [56, 0], cl);
  const shake = Math.max(0, ...EV.rising.map((r: number) => interpolate(T, [r + 0.05, r + 0.15, r + 0.4, r + 0.5], [0, 1, 1, 0], cl)));
  const glowT = l.start + 0.5;
  const farmerLean = keys(T, [[a.start, 0], [a.start + 0.5, 1], [a.start + 3.5, 1], [a.start + 4.2, 0]]);
  const scratch = T > b.cue['bauer'] && T < b.duration ? 1 : 0;
  return (
    <AbsoluteFill style={{background: '#1c1626'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a1e3f" /><stop offset="55%" stopColor="#a8465a" /><stop offset="100%" stopColor="#f0a05a" />
          </linearGradient>
          <linearGradient id="well" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2b211b" /><stop offset="100%" stopColor="#120d0a" /></linearGradient>
          <linearGradient id="soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5a3d25" /><stop offset="100%" stopColor="#2c1d12" /></linearGradient>
        </defs>
        <g transform={`translate(${540 - fx * z},${sy - fy * z}) scale(${z})`}>
          {/* Himmel, Sonne, Hügel */}
          <rect x={-600} y={-800} width={2400} height={GROUND + 800} fill="url(#sky)" />
          <circle cx={820} cy={GROUND - 90} r={110} fill="#ffd27a" opacity={0.95} />
          <path d={`M-600,${GROUND} L-600,${GROUND - 120} Q0,${GROUND - 230} 420,${GROUND - 110} T1700,${GROUND - 140} L1700,${GROUND} Z`} fill="#5a2f4a" />
          <path d={`M-600,${GROUND} L-600,${GROUND - 60} Q300,${GROUND - 140} 760,${GROUND - 50} T1700,${GROUND - 70} L1700,${GROUND} Z`} fill="#3f2438" />
          {/* Hütte und Zaun */}
          <g transform={`translate(840,${GROUND})`}>
            <rect x={0} y={-150} width={190} height={150} fill="#7a4b33" /><path d="M-20,-150 L95,-235 L210,-150 Z" fill="#4a2a20" />
            <rect x={70} y={-80} width={50} height={80} fill="#3a2418" /><rect x={18} y={-120} width={36} height={32} fill="#ffcf73" />
          </g>
          {[...Array(9)].map((_, i) => <rect key={i} x={-120 + i * 52} y={GROUND - 70} width={10} height={70} fill="#4a3022" />)}
          <rect x={-130} y={GROUND - 58} width={430} height={9} fill="#4a3022" /><rect x={-130} y={GROUND - 30} width={430} height={9} fill="#4a3022" />
          {/* Boden und Erdschichten */}
          <rect x={-600} y={GROUND} width={2400} height={1600} fill="url(#soil)" />
          {[...Array(26)].map((_, i) => <ellipse key={i} cx={-200 + rnd(i) * 1500} cy={GROUND + 60 + rnd(i * 3) * 1200} rx={10 + rnd(i * 5) * 16} ry={6 + rnd(i * 7) * 8} fill="#3d2a1a" opacity={0.7} />)}
          <rect x={-600} y={GROUND - 6} width={2400} height={16} fill="#6f8f3d" />
          {/* Brunnen */}
          <rect x={WX0} y={GROUND} width={WX1 - WX0} height={DEPTH} fill="url(#well)" />
          {[0, 1].map((s) => {
            const x0 = s ? WX1 : WX0 - 40;
            return (
              <g key={s}>
                <rect x={x0} y={GROUND - 70} width={40} height={DEPTH + 70} fill="#7d7468" />
                {[...Array(14)].map((_, k) => <line key={k} x1={x0} y1={GROUND - 70 + k * 62} x2={x0 + 40} y2={GROUND - 70 + k * 62} stroke="#5d564d" strokeWidth={4} />)}
              </g>
            );
          })}
          <rect x={WX0 - 50} y={GROUND - 84} width={60} height={18} rx={6} fill="#8e857a" /><rect x={WX1 - 10} y={GROUND - 84} width={60} height={18} rx={6} fill="#8e857a" />
          {/* Erdfüllung in Schichten (eine Schicht je Schaufel) */}
          {EV.rising.map((r: number, k: number) => {
            const h = STEP * interpolate(T, [r + 0.45, r + 0.85], [0, 1], {...cl, easing: io});
            if (h <= 0) return null;
            const top = BOTTOM - STEP * k - h;
            const g = interpolate(T, [glowT + k * 0.22, glowT + k * 0.22 + 0.3], [0, 1], cl);
            return (
              <g key={k}>
                <rect x={WX0} y={top} width={WX1 - WX0} height={h + 1} fill={k % 2 ? '#6b4a2b' : '#7a5533'} />
                {g > 0 && <rect x={WX0} y={top} width={WX1 - WX0} height={8} fill={GOLD} opacity={g} />}
                {g > 0 && <rect x={WX0} y={top} width={WX1 - WX0} height={h} fill={GOLD} opacity={g * 0.18} />}
                {g > 0 && [0, 1].map((m) => <path key={m} d={`M${500 + m * 60 + (k % 2) * 30},${top + 22} q12,14 24,0`} stroke="#2a1a0e" strokeWidth={5} fill="none" opacity={g} />)}
              </g>
            );
          })}
          {/* Bauer */}
          <Farmer x={230} y={GROUND} ang={T > e.start + 1.5 && T < EV.rand + 0.5 ? shovelAngle(T) : 35} lean={farmerLean} scratch={scratch ? T : 0} />
          {T > b.cue['bauer'] && T < b.duration + 0.5 && <Bubble x={230} y={GROUND - 330} text="?" size={64} o={fadeIn(T, b.cue['bauer'])} />}
          {T > a.start + 0.3 && T < a.start + 4 && <Bubble x={250} y={GROUND - 340} text="!" size={70} color={GOLD} o={fadeIn(T, a.start + 0.3)} />}
          <Clumps T={T} />
          {/* Esel */}
          {d.x < 1500 && <Donkey x={d.x} y={d.y} T={T} shake={shake} bray={brayK} pile={pile} gallop={d.run > 0 ? 1 : 0} />}
          {EV.rising.map((r: number) => <Dust key={r} x={540} y={donkeyPos(r).y - 150} t0={r + 0.1} T={T} />)}
          {EV.bray.map((t: number, i: number) => {
            const p = (T - t) / 1.3;
            if (p < 0 || p > 1) return null;
            const big = i >= 3;
            return (
              <text key={i} x={560 + (i % 2 ? 60 : -40)} y={BOTTOM - 300 - p * (big ? 520 : 380)} fontFamily={FONT} fontWeight={900} fontSize={big ? 72 : 54}
                fill="#fff" stroke="#1b1b22" strokeWidth={6} paintOrder="stroke" textAnchor="middle" opacity={1 - p} transform={`rotate(${i % 2 ? 8 : -8} 560 ${BOTTOM - 300})`}>I-AAH!</text>
            );
          })}
        </g>
      </svg>
      {/* Tiefenanzeige */}
      {T > e.start + 2 && T < EV.climbOut + 1 && (
        <div style={{position: 'absolute', top: 230, left: 0, right: 0, display: 'flex', justifyContent: 'center',
          opacity: Math.min(fadeIn(T, e.start + 2), interpolate(T, [EV.climbOut + 0.5, EV.climbOut + 1], [1, 0], cl))}}>
          <div style={{background: 'rgba(14,10,8,0.82)', border: '3px solid #a3473a', borderRadius: 20, padding: '14px 28px', fontFamily: FONT, color: '#fff',
            display: 'flex', alignItems: 'center', gap: 18}}>
            <div style={{fontSize: 26, fontWeight: 800, letterSpacing: 3, color: '#ffb199'}}>TIEFE</div>
            <div style={{width: 300, height: 18, borderRadius: 9, background: 'rgba(255,255,255,0.15)', overflow: 'hidden'}}>
              <div style={{width: `${(1 - lv / DEPTH) * 100}%`, height: '100%', background: lv / DEPTH > 0.8 ? '#7bd88f' : '#ff7a59'}} />
            </div>
            <div style={{fontSize: 40, fontWeight: 900, minWidth: 120, textAlign: 'right'}}>{(10 * (1 - lv / DEPTH)).toFixed(1).replace('.', ',')} m</div>
          </div>
        </div>
      )}
      {/* Lehre */}
      {T > l.start && (
        <div style={{position: 'absolute', top: 230, left: 60, right: 60, textAlign: 'center', fontFamily: FONT}}>
          <div style={{opacity: fadeIn(T, l.start + 0.3), fontSize: 62, fontWeight: 900, color: '#fff', lineHeight: 1.12, textShadow: '0 6px 24px rgba(0,0,0,0.7)'}}>
            Die Erde, die ihn begraben sollte,</div>
          <div style={{opacity: fadeIn(T, EV.treppe), transform: `scale(${0.9 + 0.1 * fadeIn(T, EV.treppe)})`, fontSize: 86, fontWeight: 900, color: GOLD,
            marginTop: 10, textShadow: '0 0 30px rgba(245,196,81,0.6)'}}>wurde seine Treppe.</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- Szene „Du“ ----------
const BASE = 1250;
const BLOCKS = [
  {label: 'Akzent', icon: '😂'}, {label: 'Fehler', icon: '✏️'}, {label: 'Brief vom Amt', icon: '✉️'},
];
const blockGeo = (k: number) => ({x: 300 + k * 205, w: 230, top: BASE - (k + 1) * 125});

const Person = ({x, y, shake = 0, t, mood = 0}: any) => {
  const j = shake * Math.sin(t * 55) * 8;
  return (
    <g transform={`translate(${x + j},${y})`}>
      <rect x={-26} y={-120} width={22} height={120} rx={9} fill="#2f3d5c" /><rect x={4} y={-120} width={22} height={120} rx={9} fill="#28344f" />
      <rect x={-32} y={-14} width={30} height={14} rx={6} fill="#f2f2f2" /><rect x={2} y={-14} width={32} height={14} rx={6} fill="#f2f2f2" />
      <rect x={-40} y={-262} width={80} height={152} rx={26} fill="#3c7dbf" />
      <path d="M-40,-220 Q-62,-170 -52,-120" stroke="#3c7dbf" strokeWidth={22} strokeLinecap="round" fill="none" />
      <path d="M40,-220 Q62,-170 52,-120" stroke="#3c7dbf" strokeWidth={22} strokeLinecap="round" fill="none" />
      <circle cx={-52} cy={-116} r={11} fill="#c68e62" /><circle cx={52} cy={-116} r={11} fill="#c68e62" />
      <rect x={-12} y={-282} width={24} height={26} fill="#b47e55" />
      <circle cx={0} cy={-312} r={38} fill="#c68e62" />
      <path d="M-38,-318 Q-36,-362 0,-358 Q38,-362 38,-318 Q30,-338 0,-340 Q-30,-338 -38,-318 Z" fill="#1d1a18" />
      <path d="M-34,-300 Q-30,-266 0,-264 Q30,-266 34,-300 Q26,-284 0,-284 Q-26,-284 -34,-300 Z" fill="#2b2320" />
      <circle cx={-14} cy={-314} r={4.5} fill="#1b1410" /><circle cx={14} cy={-314} r={4.5} fill="#1b1410" />
      <path d={mood > 0 ? 'M-12,-292 Q0,-282 12,-292' : 'M-10,-290 L10,-290'} stroke="#5a2e22" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
};

const Laugher = ({x, y, t, o}: any) => (
  <g transform={`translate(${x},${y + Math.abs(Math.sin(t * 12)) * -8})`} opacity={o}>
    <rect x={-26} y={-120} width={22} height={120} rx={9} fill="#4a4a52" /><rect x={4} y={-120} width={22} height={120} rx={9} fill="#3e3e46" />
    <rect x={-40} y={-262} width={80} height={152} rx={26} fill="#8c3b3b" />
    <path d="M-40,-220 Q-20,-170 0,-170 Q20,-170 40,-220" stroke="#8c3b3b" strokeWidth={22} fill="none" strokeLinecap="round" />
    <circle cx={0} cy={-312} r={38} fill="#e0b48c" />
    <path d="M-38,-322 Q0,-370 38,-322 Q20,-340 -38,-322 Z" fill="#6b4a2b" />
    <path d="M-18,-318 q6,-8 12,0 M6,-318 q6,-8 12,0" stroke="#2a1a10" strokeWidth={4} fill="none" />
    <ellipse cx={0} cy={-292} rx={14} ry={10} fill="#5a1e22" />
  </g>
);

const Du = ({t, s}: {t: number; s: any}) => {
  const ev = EV.du, st = s.start;
  const drop = ev.drop.map((x: number) => x - st), shake = ev.shake.map((x: number) => x - st), step = ev.step.map((x: number) => x - st);
  // Position der Person: springt bei jedem „Tritt drauf“ auf den nächsten Block
  let px = 170, py = BASE;
  step.forEach((sk: number, k: number) => {
    const g = blockGeo(k);
    const p = interpolate(t, [sk, sk + 0.55], [0, 1], {...cl, easing: io});
    if (p > 0) { px = px + (g.x + g.w / 2 - px) * p; py = py + (g.top - py) * p - Math.sin(Math.PI * p) * 110; }
  });
  const sh = Math.max(0, ...shake.map((x: number) => interpolate(t, [x, x + 0.1, x + 0.6, x + 0.7], [0, 1, 1, 0], cl)));
  const laughO = interpolate(t, [s.cue['jemand'] - 0.2, s.cue['jemand'] + 0.2, shake[0] + 0.8, shake[0] + 1.2], [0, 1, 1, 0], cl);
  const fehlerO = interpolate(t, [s.cue['machst'] - 0.3, s.cue['machst'], step[1] - 0.2, step[1] + 0.2], [0, 1, 1, 0], cl);
  const fixed = t > shake[1];
  const letterO = interpolate(t, [s.cue['brief'] - 0.3, s.cue['brief'], step[2] - 0.2, step[2] + 0.2], [0, 1, 1, 0], cl);
  const askO = interpolate(t, [shake[2], shake[2] + 0.3], [0, 1], cl);
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <defs>
          <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1f2442" /><stop offset="60%" stopColor="#6b4a7a" /><stop offset="100%" stopColor="#e5946a" /></linearGradient>
        </defs>
        <rect width={W} height={BASE} fill="url(#sky2)" />
        {[...Array(9)].map((_, i) => {
          const bw = 110 + rnd(i) * 90, bh = 260 + rnd(i * 3) * 420, bx = -40 + i * 130;
          return (
            <g key={i}>
              <rect x={bx} y={BASE - bh} width={bw} height={bh} fill={i % 2 ? '#2d2a4a' : '#383257'} />
              {[...Array(8)].map((_, k) => rnd(i * 20 + k) > 0.55 && <rect key={k} x={bx + 18 + (k % 3) * 30} y={BASE - bh + 30 + Math.floor(k / 3) * 60} width={16} height={24} fill="#ffd27a" opacity={0.75} />)}
            </g>
          );
        })}
        <rect y={BASE} width={W} height={H - BASE} fill="#3a2f3a" /><rect y={BASE} width={W} height={14} fill="#5a4a55" />
        {BLOCKS.map((bl, k) => {
          const g = blockGeo(k);
          const dy = interpolate(t, [drop[k], drop[k] + 0.5], [-1600, 0], {...cl, easing: Easing.in(Easing.quad)});
          const land = drop[k] + 0.5;
          const bounce = t > land ? Math.sin(Math.min(1, (t - land) / 0.25) * Math.PI) * -18 : 0;
          const lit = interpolate(t, [step[k] + 0.4, step[k] + 0.8], [0, 1], cl);
          if (t < drop[k]) return null;
          return (
            <g key={k} transform={`translate(0,${dy + bounce})`}>
              <rect x={g.x} y={g.top} width={g.w} height={BASE - g.top} rx={10} fill="#6b4a2b" />
              {[...Array(6)].map((_, m) => <ellipse key={m} cx={g.x + 30 + rnd(k * 9 + m) * (g.w - 60)} cy={g.top + 40 + rnd(k * 5 + m) * (BASE - g.top - 60)} rx={12} ry={7} fill="#4e3520" />)}
              <rect x={g.x} y={g.top} width={g.w} height={10} rx={5} fill={lit > 0 ? GOLD : '#7d5a37'} />
              <text x={g.x + g.w / 2} y={g.top + 66} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={bl.label.length > 8 ? 28 : 36}
                fill={lit > 0 ? GOLD : '#f1e4d2'}>{bl.label}</text>
            </g>
          );
        })}
        {drop.map((dk: number, k: number) => <Dust key={k} x={blockGeo(k).x + 60} y={BASE - 40} t0={dk + 0.5} T={t} n={14} spread={170} />)}
        {shake.map((x: number, k: number) => <Dust key={`s${k}`} x={px} y={py - 300} t0={x + 0.1} T={t} n={10} spread={120} />)}
        <Laugher x={900} y={BASE} t={t} o={laughO} />
        {laughO > 0 && <Bubble x={820} y={BASE - 420} text="Haha, was für ein Akzent!" size={40} o={laughO} />}
        <Person x={px} y={py} t={t} shake={sh} mood={t > step[0] ? 1 : 0} />
        {fehlerO > 0 && (
          <Bubble x={Math.max(330, px + 140)} y={py - 420} o={fehlerO} size={42} color={fixed ? '#5cd68a' : '#ff6b6b'}
            text={fixed ? <span>Ich <span style={{color: '#1f9d55'}}>bin gegangen</span>. ✓</span> : <span>Ich <span style={{color: '#d92c2c', textDecoration: 'line-through'}}>habe gegeht</span>.</span>} />
        )}
        {letterO > 0 && (
          <g opacity={letterO} transform={`translate(${px + 200},${py - 470 + Math.sin(t * 3) * 10}) rotate(-6)`}>
            <rect x={-110} y={-80} width={220} height={150} rx={10} fill="#f6f1e6" stroke="#c9bfa8" strokeWidth={3} />
            <path d="M-110,-80 L0,0 L110,-80" stroke="#c9bfa8" strokeWidth={3} fill="none" />
            <text x={0} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#7a1f1f">Bescheid</text>
            <text x={130} y={-70} fontFamily={FONT} fontWeight={900} fontSize={56} fill="#ffffff" stroke="#1b1b22" strokeWidth={5} paintOrder="stroke">???</text>
          </g>
        )}
        {askO > 0 && t < step[2] + 0.2 && <Bubble x={Math.min(700, px + 120)} y={py - 640} o={askO * letterO} size={36} color={GOLD} text="Können Sie mir das erklären?" />}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Schluss ----------
const Ende = ({t, s}: {t: number; s: any}) => {
  const dec = s.cue['entscheidest'], hoeher = EV.hoeher - s.start, cta = EV.cta - s.start;
  const cardO = interpolate(t, [dec, dec + 0.4, cta - 0.3, cta], [0, 1, 1, 0], cl);
  const up = interpolate(t, [hoeher, hoeher + 0.5], [0, 1], cl);
  const rise = keys(t, [[0, 0], [s.duration, 1]]);
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <defs>
          <linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2a3a6a" /><stop offset="55%" stopColor="#c86b6b" /><stop offset="100%" stopColor="#ffc777" /></linearGradient>
          <radialGradient id="sun3"><stop offset="0%" stopColor="#fff3c4" /><stop offset="100%" stopColor="#ffd27a" stopOpacity={0} /></radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#sky3)" />
        <circle cx={760} cy={760 - rise * 120} r={340} fill="url(#sun3)" />
        <circle cx={760} cy={760 - rise * 120} r={120} fill="#fff1c2" />
        <path d="M0,1180 Q300,1060 600,1140 T1080,1100 L1080,1920 L0,1920 Z" fill="#4a2f45" />
        {/* Treppe aus Erde, nach oben goldene Kanten */}
        {/* kleiner Esel auf dem Hügel (hinter der Treppe) */}
        <g transform="translate(170,1132) scale(0.38)"><Donkey x={0} y={0} T={t} gallop={1} /></g>
        {[...Array(6)].map((_, k) => {
          const x = 60 + k * 150, top = 1380 - k * 75;
          const o = interpolate(t, [0.1 + k * 0.12, 0.4 + k * 0.12], [0, 1], cl);
          return (
            <g key={k} opacity={o}>
              <rect x={x} y={top} width={160} height={1920 - top} fill={k % 2 ? '#6b4a2b' : '#7a5533'} />
              <rect x={x} y={top} width={160} height={10} fill={GOLD} />
            </g>
          );
        })}
        <Person x={60 + 5 * 150 + 80} y={1380 - 5 * 75} t={t} mood={1} />
      </svg>
      <div style={{position: 'absolute', top: 230, left: 60, right: 60, textAlign: 'center', fontFamily: FONT}}>
        <div style={{opacity: fadeIn(t, 0.3) * interpolate(t, [cta - 0.3, cta], [1, 0], cl), fontSize: 64, fontWeight: 900, color: '#fff', lineHeight: 1.12, textShadow: '0 6px 24px rgba(0,0,0,0.6)'}}>
          Jedes Problem ist eine <span style={{color: GOLD}}>Schaufel Erde.</span></div>
      </div>
      {cardO > 0 && (
        <div style={{position: 'absolute', top: 420, left: 60, right: 60, display: 'flex', gap: 30, justifyContent: 'center', opacity: cardO, fontFamily: FONT}}>
          <div style={{flex: 1, background: 'rgba(20,16,24,0.82)', borderRadius: 24, padding: '26px 20px', textAlign: 'center', color: '#bdb6c4',
            opacity: 1 - 0.5 * up, border: '3px solid rgba(255,255,255,0.15)'}}>
            <div style={{fontSize: 70}}>↓</div><div style={{fontSize: 38, fontWeight: 900}}>begräbt dich</div>
          </div>
          <div style={{flex: 1, background: 'rgba(20,16,24,0.82)', borderRadius: 24, padding: '26px 20px', textAlign: 'center', color: GOLD,
            border: `3px solid ${GOLD}`, transform: `scale(${1 + 0.08 * up})`, boxShadow: `0 0 ${40 * up}px rgba(245,196,81,0.7)`}}>
            <div style={{fontSize: 70}}>↑</div><div style={{fontSize: 38, fontWeight: 900}}>bringt dich höher</div>
          </div>
        </div>
      )}
      {t > cta && (
        <div style={{position: 'absolute', top: 250, left: 70, right: 70, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT,
          opacity: fadeIn(t, cta), transform: `translateY(${(1 - fadeIn(t, cta)) * 30}px)`}}>
          <div style={{background: 'rgba(20,16,24,0.85)', borderRadius: 28, padding: '30px 36px', textAlign: 'center', border: `3px solid ${GOLD}`}}>
            <div style={{fontSize: 74}}>📤</div>
            <div style={{fontSize: 48, fontWeight: 900, color: '#fff', lineHeight: 1.15, marginTop: 6}}>Schick das jemandem,<br /><span style={{color: GOLD}}>der gerade im Brunnen steckt.</span></div>
          </div>
          <Img src={staticFile('logo.png')} style={{height: 110, borderRadius: 12, marginTop: 34}} />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- Untertitel: Deutsch (Karaoke) + Dari ----------
const Subs = ({s}: {s: any}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const ci = s.lines.findIndex((l: any) => t >= l.s - 0.05 && t < l.e + 0.25);
  if (ci < 0) return null;
  const cur = s.lines[ci];
  const fa = (DARI as any)[s.id][ci];
  const a = interpolate(t, [cur.s - 0.05, cur.s + 0.12], [0, 1], cl);
  const words = cur.text.split(' ');
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 1400, display: 'flex', justifyContent: 'center', opacity: a}}>
      <div style={{background: 'rgba(10,8,14,0.82)', borderRadius: 20, padding: '14px 26px 10px', textAlign: 'center', fontFamily: FONT, fontSize: 46,
        fontWeight: 800, lineHeight: 1.22, color: '#fff'}}>
        {cur.words.map((w: any, i: number) => {
          const on = t >= w.s && t < w.e + 0.08;
          return <span key={i} style={{color: on ? GOLD : t >= w.s ? '#fff' : 'rgba(255,255,255,0.55)', margin: '0 6px', display: 'inline-block',
            textShadow: on ? '0 0 18px rgba(245,196,81,0.55)' : 'none'}}>{words[i] ?? w.w}</span>;
        })}
        {fa && <div style={{fontFamily: 'Vazirmatn', direction: 'rtl', fontSize: 42, fontWeight: 700, lineHeight: 1.45, color: '#9fdcff', marginTop: 6}}>{fa}</div>}
      </div>
    </div>
  );
};

const XF = 12;
const Fade = ({dur, children, inF = true}: any) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, inF ? XF : 1, dur, dur + XF], [inF ? 0 : 1, 1, 1, 0], cl);
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};
const SceneT = ({C, s}: any) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <C t={f / fps} s={s} />;
};

export const Fabel = () => {
  const {fps, durationInFrames} = useVideoConfig();
  const f = useCurrentFrame();
  const [font] = React.useState(() => delayRender('Vazirmatn'));
  React.useEffect(() => {
    new FontFace('Vazirmatn', `url(${staticFile('fonts/Vazirmatn-Bold.ttf')})`).load()
      .then((ff) => { (document as any).fonts.add(ff); continueRender(font); }).catch(() => continueRender(font));
  }, [font]);
  const T = f / fps;
  const duck = Math.max(0, ...TL.segments.map((s: any) =>
    interpolate(T, [s.start + s.voiceAt - 0.3, s.start + s.voiceAt, s.start + s.voiceEnd, s.start + s.voiceEnd + 0.6], [0, 1, 1, 0], cl)));
  const musicVol = interpolate(f, [0, 20, durationInFrames - 45, durationInFrames], [0, 1, 1, 0], cl) * (0.5 - 0.28 * duck);
  const fr = (x: number) => Math.round(x * fps);
  const worldEnd = seg.du.start;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Sequence from={0} durationInFrames={fr(worldEnd) + XF}><Fade dur={fr(worldEnd)} inF={false}><World /></Fade></Sequence>
      <Sequence from={fr(seg.du.start)} durationInFrames={fr(seg.du.duration) + XF}><Fade dur={fr(seg.du.duration)}><SceneT C={Du} s={seg.du} /></Fade></Sequence>
      <Sequence from={fr(seg.ende.start)} durationInFrames={durationInFrames - fr(seg.ende.start)}><Fade dur={durationInFrames}><SceneT C={Ende} s={seg.ende} /></Fade></Sequence>
      {TL.segments.map((s: any) => (
        <Sequence key={`s${s.id}`} from={fr(s.start)} durationInFrames={fr(s.duration)}><Subs s={s} /></Sequence>
      ))}
      <Img src={staticFile('logo.png')} style={{position: 'absolute', top: 110, right: 50, height: 70, borderRadius: 8, opacity: 0.9}} />
      {TL.segments.map((s: any) => (
        <Sequence key={`v${s.id}`} from={fr(s.start + s.voiceAt)} layout="none"><Audio src={staticFile(s.audio)} /></Sequence>
      ))}
      <Audio src={staticFile('musik.wav')} volume={() => musicVol} />
      <Audio src={staticFile('sfx.wav')} volume={0.85} />
    </AbsoluteFill>
  );
};
