import {AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import timeline from '../public/timeline.json';
import {Figure3D, kneeScreen, pose as pose3} from './Figure3D';

const FONT = '"Inter", "DejaVu Sans", "Helvetica Neue", Arial, sans-serif';
const MONO = '"DejaVu Sans Mono", "Courier New", monospace';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const RED = '#e0303a';
const GLOW = '#ff9a3c';
const CYAN = '#7fd6ff';

const fontHandle = delayRender('Vazirmatn');
new FontFace('Vazirmatn', `url(${staticFile('fonts/Vazirmatn-Bold.ttf')})`).load()
  .then((f) => { (document as any).fonts.add(f); continueRender(fontHandle); })
  .catch(() => continueRender(fontHandle));

type Seg = {id: string; start: number; duration: number; audio: string; voiceAt: number; subs: any[]; cues: Record<string, number>};
const SEGS = timeline.segments as Seg[];

// Je Woche: Knie-Beugung bei der Landung (Grad) und Sprungtempo
const STYLE: Record<string, {knee: number; period: number; xray?: boolean}> = {
  intro: {knee: 22, period: 0.5}, w1: {knee: 22, period: 0.5}, w2: {knee: 14, period: 0.46},
  w3: {knee: 10, period: 0.45, xray: true}, w4: {knee: 8, period: 0.44}, tipp: {knee: 8, period: 0.44},
  outro: {knee: 8, period: 0.44}, wort: {knee: 8, period: 0.44},
};

// ---------- Figur ----------
const rad = (d: number) => (d * Math.PI) / 180;
const pt = (x: number, y: number, len: number, angDeg: number) => [x + Math.sin(rad(angDeg)) * len, y + Math.cos(rad(angDeg)) * len];

const FLOOR = 1560;
const L1 = 225, L2 = 225, FOOT_H = 22;

function pose(t: number, knee: number, period: number) {
  const p = (t / period) % 1;
  const contact = 0.36;
  const k = p < contact ? knee * Math.sin((Math.PI * p) / contact) + 3 : 3;
  const air = p < contact ? 0 : 46 * Math.sin((Math.PI * (p - contact)) / (1 - contact));
  const phi = 2 * Math.PI * (p - (contact + (1 - contact) / 2)) + Math.PI / 2;
  const landing = p < contact ? Math.sin((Math.PI * p) / contact) : 0;
  return {k, air, phi, landing};
}

const Bone = ({a, b, w = 11, o = 1}: any) => (
  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={`rgba(240,246,255,${o})`} strokeWidth={w} strokeLinecap="round" />
);
const Muscle = ({a, b, w, o, glow = 0}: any) => (
  <>
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="url(#muscle)" strokeOpacity={o} strokeWidth={w} strokeLinecap="round" />
    {glow > 0.01 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GLOW} strokeOpacity={glow * 0.7} strokeWidth={w * 0.8}
      strokeLinecap="round" filter="url(#blur)" />}
  </>
);

const Figure = ({t, st, focus}: {t: number; st: {knee: number; period: number; xray?: boolean}; focus: Record<string, number>}) => {
  const {k, air, phi, landing} = pose(t, st.knee, st.period);
  const cx = 540;
  const hipY = FLOOR - FOOT_H - (L1 + L2) * Math.cos(rad(k)) - air;
  const hip = [cx, hipY];
  const knee = pt(hip[0], hip[1], L1, k);
  const ankle = pt(knee[0], knee[1], L2, -k);
  const toe = [ankle[0] + 82, ankle[1] + FOOT_H];
  const heel = [ankle[0] - 22, ankle[1] + FOOT_H * 0.7];
  const lean = 4 + k * 0.25;
  const shoulder = pt(hip[0], hip[1], -300, -lean);
  const neck = pt(shoulder[0], shoulder[1], -40, -lean);
  const head = [neck[0] + 6, neck[1] - 62];
  const elbow = pt(shoulder[0], shoulder[1], 150, -12);
  const hand0 = pt(elbow[0], elbow[1], 135, 62);
  const hand = [hand0[0] + 9 * Math.cos(phi), hand0[1] + 9 * Math.sin(phi)];
  const mo = st.xray ? 0.22 : 0.9;
  const bo = st.xray ? 1 : 0.85;
  const calfGlow = (focus.calf ?? 0) * (0.4 + 0.6 * landing);
  const shinGlow = (focus.shin ?? 0) * (0.4 + 0.6 * landing);
  const legGlow = (focus.legs ?? 0) * (0.4 + 0.6 * landing);
  // Seil: Schleife um den Körper (vorne = rechts)
  const C = [cx + 30, (head[1] - 70 + FLOOR + 10) / 2];
  const R = [300, (FLOOR + 10 - (head[1] - 70)) / 2];
  const A = [C[0] + R[0] * Math.cos(phi), C[1] + R[1] * Math.sin(phi)];
  const mid = [(hand[0] + A[0]) / 2, (hand[1] + A[1]) / 2];
  const dir = [mid[0] - C[0], mid[1] - C[1]];
  const dl = Math.hypot(dir[0], dir[1]) || 1;
  const ctrl = [mid[0] + (dir[0] / dl) * 160, mid[1] + (dir[1] / dl) * 160];
  const behind = Math.cos(phi) < -0.2; // Seil hinter dem Körper
  const rope = <path d={`M ${hand[0]} ${hand[1]} Q ${ctrl[0]} ${ctrl[1]} ${A[0]} ${A[1]}`} stroke="#f4f1ea" strokeWidth={4} fill="none" opacity={0.9} />;
  const far = (dx: number) => ({transform: `translate(${dx}px, 0px)`, opacity: 0.55});
  const leg = (
    <>
      <Muscle a={hip} b={knee} w={86} o={mo} glow={legGlow} />
      <Muscle a={knee} b={pt(knee[0], knee[1], L2 * 0.55, -k)} w={64} o={mo} glow={Math.max(calfGlow, legGlow)} />
      <Muscle a={knee} b={ankle} w={34} o={mo} glow={Math.max(shinGlow, legGlow)} />
      <Bone a={hip} b={knee} o={bo} w={12} />
      <Bone a={knee} b={ankle} o={bo} w={10} />
      <Bone a={heel} b={toe} o={bo} w={9} />
      <Bone a={ankle} b={heel} o={bo} w={8} />
      <circle cx={knee[0]} cy={knee[1]} r={11} fill="#fff" opacity={bo} />
      {shinGlow > 0.01 && <line x1={knee[0]} y1={knee[1]} x2={ankle[0]} y2={ankle[1]} stroke={GLOW} strokeWidth={18} opacity={shinGlow} filter="url(#blur)" />}
    </>
  );
  const arm = (
    <>
      <Muscle a={shoulder} b={elbow} w={50} o={mo} />
      <Muscle a={elbow} b={hand0} w={38} o={mo} />
      <Bone a={shoulder} b={elbow} o={bo} w={9} />
      <Bone a={elbow} b={hand0} o={bo} w={8} />
      <circle cx={hand[0]} cy={hand[1]} r={13} fill="#2b2f3a" stroke="#cfd6e4" strokeWidth={3} />
    </>
  );
  const boneGlow = focus.bones ?? 0;
  return (
    <g>
      {/* Schatten */}
      <ellipse cx={cx + 20} cy={FLOOR + 14} rx={150 - air * 0.8} ry={18} fill="rgba(0,0,0,0.45)" />
      {behind && rope}
      <g style={far(-16)}>{leg}{arm}</g>
      {/* Rumpf */}
      <Muscle a={hip} b={pt(hip[0], hip[1], -120, -lean)} w={130} o={mo} />
      <Muscle a={pt(hip[0], hip[1], -110, -lean)} b={shoulder} w={118} o={mo} />
      <ellipse cx={hip[0] - 18} cy={hip[1] + 6} rx={62} ry={52} fill="url(#muscle)" opacity={mo} />
      {/* Becken, Wirbelsäule, Brustkorb */}
      <ellipse cx={hip[0]} cy={hip[1] - 14} rx={48} ry={30} fill="none" stroke="#f0f6ff" strokeWidth={7} opacity={bo} />
      <path d={`M ${hip[0] - 22} ${hip[1] - 20} Q ${hip[0] - 46} ${(hip[1] + shoulder[1]) / 2} ${neck[0] - 10} ${neck[1]}`}
        stroke="#f0f6ff" strokeWidth={9} strokeDasharray="12 7" fill="none" opacity={bo} />
      <ellipse cx={(hip[0] + shoulder[0]) / 2 + 4} cy={shoulder[1] + 92} rx={58} ry={88} fill="none" stroke="#f0f6ff"
        strokeWidth={6} strokeDasharray="20 10" opacity={bo * 0.9} />
      {boneGlow > 0.01 && (
        <g opacity={boneGlow} filter="url(#blur)">
          <line x1={knee[0]} y1={knee[1]} x2={ankle[0]} y2={ankle[1]} stroke={CYAN} strokeWidth={26} />
          <ellipse cx={hip[0]} cy={hip[1] - 14} rx={56} ry={36} fill={CYAN} opacity={0.6} />
          <path d={`M ${hip[0] - 22} ${hip[1] - 20} Q ${hip[0] - 46} ${(hip[1] + shoulder[1]) / 2} ${neck[0] - 10} ${neck[1]}`} stroke={CYAN} strokeWidth={22} fill="none" />
        </g>
      )}
      {/* Kopf */}
      <circle cx={head[0]} cy={head[1]} r={58} fill="url(#muscle)" opacity={mo * 0.8} />
      <circle cx={head[0]} cy={head[1]} r={50} fill="none" stroke="#f0f6ff" strokeWidth={8} opacity={bo} />
      <circle cx={head[0] + 22} cy={head[1] - 6} r={9} fill="#f0f6ff" opacity={bo * 0.8} />
      {leg}
      {arm}
      {!behind && rope}
      {/* Kniewinkel */}
      <g transform={`translate(${knee[0] + 60}, ${knee[1] + 10})`}>
        <text x={0} y={0} fill="#fff" fontFamily={FONT} fontSize={44} fontWeight={800}>{Math.round(k)}°</text>
        <text x={0} y={30} fill="rgba(255,255,255,0.7)" fontFamily={MONO} fontSize={18}>KNIEBEUGUNG</text>
      </g>
    </g>
  );
};

// ---------- Raum ----------
const Room = () => (
  <AbsoluteFill>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0a1028 0%, #121b44 60%, #0d1433 100%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: FLOOR - 90, bottom: 0, background: 'linear-gradient(180deg, #19244f 0%, #0a0f26 100%)'}} />
    <div style={{position: 'absolute', left: 140, right: 140, top: FLOOR - 60, height: 160, borderRadius: '50%',
      background: 'radial-gradient(ellipse at center, rgba(120,150,255,0.22), rgba(0,0,0,0) 70%)'}} />
    {/* Fenster */}
    <div style={{position: 'absolute', left: 790, top: 820, width: 150, height: 200, borderRadius: 6,
      background: 'linear-gradient(180deg, #ffcf6b, #f0a53a)', boxShadow: '0 0 90px rgba(255,190,90,0.55)'}}>
      <div style={{position: 'absolute', left: 72, top: 0, width: 6, height: '100%', background: '#3a2a12'}} />
      <div style={{position: 'absolute', top: 96, left: 0, height: 6, width: '100%', background: '#3a2a12'}} />
    </div>
    {/* Bild an der Wand */}
    <div style={{position: 'absolute', left: 110, top: 840, width: 120, height: 150, border: '6px solid #2a3566', background: '#1d2a5c'}} />
    {/* Lampe */}
    <div style={{position: 'absolute', left: 540 - 300, top: 470, width: 600, height: 300, borderRadius: '50%',
      background: 'radial-gradient(ellipse at center, rgba(255,214,150,0.18), rgba(0,0,0,0) 70%)'}} />
    <div style={{position: 'absolute', left: 515, top: 520, width: 50, height: 14, borderRadius: 7, background: '#ffe2a8', boxShadow: '0 0 40px #ffcf80'}} />
  </AbsoluteFill>
);

// ---------- HUD ----------
const Box = ({children, style = {}}: any) => (
  <div style={{background: 'rgba(10,16,40,0.94)', border: '1px solid rgba(160,180,255,0.28)', borderRadius: 10, padding: '18px 22px',
    fontFamily: MONO, color: '#e9eeff', ...style}}>{children}</div>
);
const Lbl = ({children, c = 'rgba(220,228,255,0.7)', s = 20}: any) => <div style={{fontSize: s, letterSpacing: 2, color: c}}>{children}</div>;

const Bar = ({v, label, color = '#5ee08f', right}: any) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 10}}>
    <div style={{width: 120, fontSize: 20, color: 'rgba(220,228,255,0.8)'}}>{label}</div>
    <div style={{flex: 1, height: 16, background: 'rgba(255,255,255,0.12)', borderRadius: 8}}>
      <div style={{width: `${Math.max(0, Math.min(1, v)) * 100}%`, height: '100%', background: color, borderRadius: 8}} />
    </div>
    {right && <div style={{width: 170, fontSize: 20}}>{right}</div>}
  </div>
);

const Fade = ({from, to, t, children}: any) => {
  const o = interpolate(t, [from, from + 0.35, to - 0.3, to], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  return <div style={{opacity: o, transform: `translateY(${(1 - o) * 20}px)`}}>{children}</div>;
};

const Panel = ({seg, t}: {seg: Seg; t: number}) => {
  const c = seg.cues, D = seg.duration;
  const P = (from: number, to: number, children: any) => (
    <div style={{position: 'absolute', left: 60, right: 60, top: 450}}><Fade from={from} to={to} t={t}>{children}</Fade></div>
  );
  if (seg.id === 'w1') return (<>
    {P(c.last, c.cells - 0.1, <Box><Lbl c={GLOW}>LANDUNG</Lbl><div style={{fontSize: 40, fontFamily: FONT, fontWeight: 800, marginTop: 6}}>Ein Mehrfaches des Körpergewichts</div><Lbl s={18}>wirkt bei jedem Aufprall auf Füße und Beine</Lbl></Box>)}
    {P(c.cells, c.calf - 0.1, <Box><Lbl c={CYAN}>KNOCHENZELLEN</Lbl><div style={{fontSize: 40, fontFamily: FONT, fontWeight: 800, marginTop: 6}}>„Hier mehr Stabilität!“</div><Lbl s={18}>Illustration</Lbl></Box>)}
    {P(c.brain, D, <Box><Lbl>STOLPERN ÜBER DAS SEIL · WOCHE 1</Lbl>
      <Bar label="Tag 1" v={0.85} color="#ff7a59" right="oft" />
      <Bar label="Tag 7" v={interpolate(t, [c.brain, c.brain + 1.5], [0.85, 0.22], clamp)} color="#5ee08f" right="selten" />
      <Lbl s={16}>Illustration</Lbl></Box>)}
  </>);
  if (seg.id === 'w2') return (<>
    {P(c.contact, c.heart - 0.1, <Box><Lbl>BODENKONTAKT PRO SPRUNG</Lbl>
      <Bar label="Woche 1" v={0.8} color="#ff7a59" />
      <Bar label="Woche 2" v={interpolate(t, [c.contact, c.contact + 1.2], [0.8, 0.55], clamp)} color="#5ee08f" right="kürzer" />
      <Lbl s={16}>Illustration</Lbl></Box>)}
    {P(c.heart, D, <Box><Lbl>ATMUNG NACH EINER RUNDE</Lbl>
      <svg width={900} height={120} style={{marginTop: 8}}>
        <path d={Array.from({length: 90}, (_, i) => `${i ? 'L' : 'M'} ${i * 10} ${60 - 45 * Math.exp(-i / 45) * Math.sin(i / 2.2)}`).join(' ')} stroke="#ff7a59" strokeWidth={3} fill="none" opacity={0.6} />
        <path d={Array.from({length: Math.floor(interpolate(t, [c.heart, c.heart + 2], [1, 90], clamp))}, (_, i) => `${i ? 'L' : 'M'} ${i * 10} ${60 - 45 * Math.exp(-i / 18) * Math.sin(i / 2.2)}`).join(' ')} stroke="#5ee08f" strokeWidth={4} fill="none" />
      </svg>
      <Lbl s={16}>rot: Woche 1 · grün: Woche 2 – beruhigt sich schneller (Illustration)</Lbl></Box>)}
  </>);
  if (seg.id === 'w3') {
    const n = Math.floor(interpolate(t, [c.bones, c.pause], [0, 48], clamp));
    const resp = t < c.pause ? Math.max(0.12, 1 - Math.max(0, n - 12) / 40) : interpolate(t, [c.pause, c.pause + 1], [0.12, 1], clamp);
    return (<>
      {P(c.bones, c.rounds - 0.1, <Box><Lbl c={CYAN}>REAKTION DER KNOCHENZELLEN</Lbl>
        <Bar label={t < c.pause ? `${n} Sprünge` : 'nach Pause'} v={resp} color={CYAN} />
        <Lbl s={16}>Illustration – nach einigen Dutzend Sprüngen lässt die Reaktion nach</Lbl></Box>)}
      {P(c.rounds, D, <Box><Lbl>BESSER</Lbl><div style={{fontSize: 40, fontFamily: FONT, fontWeight: 800, marginTop: 6}}>Mehrere kurze Runden ✓</div>
        <div style={{fontSize: 34, fontFamily: FONT, fontWeight: 600, marginTop: 4, opacity: 0.7}}>statt einer langen Runde</div></Box>)}
    </>);
  }
  if (seg.id === 'w4') return (<>
    {P(0.6, c.bones - 0.1, <Box><Lbl>NACH 4 WOCHEN</Lbl>
      {['leichter auf den Füßen', 'stabilere Knöchel', 'weniger außer Atem'].map((x, i) => (
        <div key={i} style={{fontSize: 36, fontFamily: FONT, fontWeight: 700, marginTop: 8, opacity: interpolate(t, [1 + i * 1.2, 1.4 + i * 1.2], [0, 1], clamp)}}>✓ {x}</div>))}
    </Box>)}
    {P(c.bones, D, <Box><Lbl c={CYAN}>KNOCHEN</Lbl><div style={{fontSize: 40, fontFamily: FONT, fontWeight: 800, marginTop: 6}}>Werden über Monate dichter</div><Lbl s={18}>Dranbleiben lohnt sich</Lbl></Box>)}
  </>);
  if (seg.id === 'tipp') return (<>
    {P(c.floor, c.pain - 0.1, <Box><Lbl>WO SPRINGEN?</Lbl>
      <div style={{fontSize: 36, fontFamily: FONT, fontWeight: 700, marginTop: 8}}>✓ Holzboden &nbsp; ✓ Gummimatte</div>
      <div style={{fontSize: 36, fontFamily: FONT, fontWeight: 700, marginTop: 6, color: '#ff7a59'}}>✗ Beton</div></Box>)}
    {P(c.pain, D, <Box style={{borderColor: '#ff7a59'}}><Lbl c="#ff7a59">SCHMERZ AM SCHIENBEIN?</Lbl><div style={{fontSize: 40, fontFamily: FONT, fontWeight: 800, marginTop: 6}}>Pause machen.</div></Box>)}
  </>);
  if (seg.id === 'outro') return P(0.2, D, <Box><Lbl>5 MINUTEN AM TAG</Lbl>
    {['stärkere Beine', 'mehr Ausdauer', 'stabilere Knochen'].map((x, i) => (
      <div key={i} style={{fontSize: 38, fontFamily: FONT, fontWeight: 800, marginTop: 8, opacity: interpolate(t, [1.2 + i * 0.8, 1.6 + i * 0.8], [0, 1], clamp)}}>{x}</div>))}
  </Box>);
  return null;
};

const ART: Record<string, string> = {der: '#4da3ff', die: '#ff6b7a', das: '#5ee08f'};
const WORDS = [
  ['das', 'Springseil', 'طناب ورزش'], ['die', 'Wade', 'ساق پا'], ['die', 'Achillessehne', 'زردپی آشیل'], ['der', 'Knochen', 'استخوان'],
];

const Vocab = ({seg, t}: {seg: Seg; t: number}) => (
  <AbsoluteFill style={{background: 'rgba(6,10,28,0.78)'}}>
    <div style={{position: 'absolute', left: 70, right: 70, top: 470, fontFamily: FONT}}>
      <div style={{color: '#fff', fontSize: 60, fontWeight: 900, marginBottom: 30}}>Neue Wörter</div>
      {WORDS.map(([a, w, fa], i) => {
        const at = seg.cues[`w${i + 1}`] ?? 1 + i;
        const o = interpolate(t, [at, at + 0.3], [0, 1], clamp);
        return (
          <div key={w} style={{opacity: o, transform: `translateX(${(1 - o) * -30}px)`, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255,255,255,0.15)', padding: '22px 0'}}>
            <div style={{fontSize: 58, fontWeight: 800, color: '#fff'}}><span style={{color: ART[a]}}>{a}</span> {w}</div>
            <div style={{fontFamily: 'Vazirmatn', direction: 'rtl', fontSize: 46, color: '#ffe08a'}}>{fa}</div>
          </div>
        );
      })}
      <div style={{marginTop: 40, display: 'flex', gap: 30, fontSize: 28, color: 'rgba(255,255,255,0.75)'}}>
        <span><b style={{color: ART.der}}>der</b> maskulin</span><span><b style={{color: ART.die}}>die</b> feminin</span><span><b style={{color: ART.das}}>das</b> neutral</span>
      </div>
    </div>
  </AbsoluteFill>
);

const Caption = ({subs, t}: {subs: any[]; t: number}) => {
  const cur = subs.find((s) => t >= s.start && t < s.end);
  if (!cur) return null;
  return (
    <div style={{position: 'absolute', top: 190, left: 60, right: 60, textAlign: 'center', fontFamily: FONT, fontSize: 58, fontWeight: 800,
      color: '#fff', lineHeight: 1.2, textShadow: '0 3px 14px rgba(0,0,0,0.8)'}}>{cur.text}</div>
  );
};

const DAYS: Record<string, [number, number, string]> = {
  intro: [1, 1, ''], w1: [1, 7, 'WOCHE 1'], w2: [8, 14, 'WOCHE 2'], w3: [15, 21, 'WOCHE 3'], w4: [22, 28, 'WOCHE 4'],
  tipp: [30, 30, 'TAG 30'], outro: [30, 30, 'TAG 30'], wort: [30, 30, ''],
};

export const Seil = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const T = f / fps;
  const seg = SEGS.find((s) => T >= s.start && T < s.start + s.duration) ?? SEGS[SEGS.length - 1];
  const t = T - seg.start;
  const st = STYLE[seg.id];
  const c = seg.cues;
  const on = (a?: number, b = 99) => (a === undefined ? 0 : interpolate(t, [a, a + 0.4, b - 0.3, b], [0, 1, 1, 0], clamp));
  const focus: Record<string, number> = {
    calf: seg.id === 'w1' ? on(c.calf, c.brain) : seg.id === 'w2' ? on(0.5, c.contact + 3) : 0,
    shin: seg.id === 'w1' ? on(c.last, c.calf) : seg.id === 'tipp' ? on(c.pain) : 0,
    bones: seg.id === 'w3' ? on(c.bones) : seg.id === 'w4' ? on(c.bones) : 0,
    legs: seg.id === 'outro' ? 0.6 : 0,
  };
  const [d0, d1, wk] = DAYS[seg.id];
  const day = Math.round(interpolate(t, [0, seg.duration], [d0, d1], clamp));
  return (
    <AbsoluteFill style={{background: '#0a1028'}}>
      <Room />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <ellipse cx={560} cy={FLOOR + 14} rx={170 - pose3(T, st.knee, st.period).air * 0.9} ry={20} fill="rgba(0,0,0,0.5)" />
      </svg>
      <AbsoluteFill><Figure3D t={T} knee={st.knee} period={st.period} xray={!!st.xray} focus={focus} /></AbsoluteFill>
      {(() => { const [x, y, k] = kneeScreen(T, st.knee, st.period); return (
        <div style={{position: 'absolute', left: x + 70, top: y - 26, fontFamily: FONT}}>
          <div style={{fontSize: 46, fontWeight: 800, color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.7)'}}>{Math.round(k)}°</div>
          <div style={{fontFamily: MONO, fontSize: 18, color: 'rgba(255,255,255,0.7)', letterSpacing: 1}}>KNIEBEUGUNG</div>
          <div style={{width: 60, height: 2, background: 'rgba(255,255,255,0.6)', marginTop: 4}} />
        </div>); })()}
      {/* HUD oben */}
      <div style={{position: 'absolute', left: 60, top: 330, display: 'flex', gap: 14, alignItems: 'stretch'}}>
        <Box style={{padding: '8px 16px', textAlign: 'center'}}><Lbl s={16}>TAG</Lbl><div style={{fontSize: 44, fontFamily: FONT, fontWeight: 800}}>{day}</div></Box>
        <Box style={{padding: '12px 16px'}}><Lbl s={18}>{wk || '30 TAGE'}</Lbl><Lbl s={18}>5 MIN / TAG</Lbl></Box>
      </div>
      <div style={{position: 'absolute', right: 60, top: 350, fontFamily: MONO, fontSize: 18, letterSpacing: 2, color: 'rgba(220,228,255,0.6)'}}>
        {st.xray ? 'RÖNTGENANSICHT' : 'ECHTZEIT'}</div>
      <Panel seg={seg} t={t} />
      {seg.id === 'wort' && <Vocab seg={seg} t={t} />}
      {seg.id === 'intro' && (
        <div style={{position: 'absolute', left: 60, right: 60, top: 470, textAlign: 'center', fontFamily: FONT,
          opacity: interpolate(t, [0, 0.4, seg.duration - 0.4, seg.duration], [0, 1, 1, 0], clamp)}}>
          <div style={{fontSize: 92, fontWeight: 900, color: '#fff', lineHeight: 1}}>30 TAGE</div>
          <div style={{fontSize: 52, fontWeight: 800, color: '#ff9a3c'}}>SEILSPRINGEN</div>
        </div>
      )}
      <Caption subs={seg.subs} t={t} />
      <Img src={staticFile('logo.png')} style={{position: 'absolute', top: 50, right: 50, height: 60, borderRadius: 6, opacity: 0.92}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 300, textAlign: 'center', fontFamily: FONT, fontSize: 22, color: 'rgba(255,255,255,0.45)'}}>
        Stilisierte Darstellung · kein Ersatz für ärztlichen Rat</div>
      {SEGS.map((s) => (
        <Sequence key={s.id} from={Math.round((s.start + s.voiceAt) * fps)} layout="none"><Audio src={staticFile(s.audio)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
