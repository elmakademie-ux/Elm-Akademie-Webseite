import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AmpelLight, Building, C, Person } from "./art";
import { Badge, SceneProps, Svg, Txt, clamp, usePop, usePopStatic } from "./Scenes";

/** Kopfzeile ab Szene 2: Nummer links, Titel daneben. */
export const Head: React.FC<{ n: string; title: string; at: number }> = ({ n, title, at }) => {
  const p = usePop(at + 6, 10, 200);
  return (
    <g>
      <Badge n={n} at={at} />
      <Txt x={290} y={330} size={72} color="#fff" anchor="start" stroke="#0b0b10" sw={12} opacity={clamp(p)}>{title}</Txt>
    </g>
  );
};
const Bubble: React.FC<{ x: number; y: number; w: number; text: string; at: number; tail?: number }> = ({ x, y, w, text, at, tail = -1 }) => {
  const p = usePop(at, 9, 200);
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.max(0.01, p)})`}>
      <path d={`M${tail * 60},50 L${tail * 120},140 L${tail * 20},50 Z`} fill="#fff" />
      <rect x={-w / 2} y={-60} width={w} height={120} rx={44} fill="#fff" />
      <Txt x={0} y={14} size={46} color="#0b0b10" weight="bold">{text}</Txt>
    </g>
  );
};

// ---------------------------------------------------------------- 1: Hook
export const D1: React.FC<SceneProps> = ({ lines }) => {
  const f = useCurrentFrame();
  const [L] = lines;
  const pulse = 1 + 0.05 * Math.sin(f / 4);
  const wink = f > L.relEnd - 20;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #3b1f7a 0%, #0f1b3d 80%)" }}>
      <Svg>
        <Person x={290} y={720} s={0.8} tone="b" expr="neutral" look={[0.6, 0]} bob={Math.sin(f / 6) * 4} />
        <g transform={`translate(290 700) scale(${pulse})`}>
          <circle r={210} fill="none" stroke={C.yellow} strokeWidth={22} />
          <path d="M150,150 L300,300" stroke={C.yellow} strokeWidth={34} strokeLinecap="round" />
        </g>
        <Person x={790} y={780} s={0.85} expr={wink ? "smirk" : "wait"} look={[-0.7, 0]} bob={Math.sin(f / 5) * 5} />
        {[0, 1, 2].map((i) => {
          const t = ((f + i * 15) % 45) / 45;
          return <Txt key={i} x={200 + i * 90} y={420 - t * 60} size={100 + i * 14} color={C.yellow} stroke="#0b0b10" sw={10} opacity={1 - t * 0.7} rot={i * 10 - 10}>?</Txt>;
        })}
      </Svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2: Pünktlichkeit
export const D2: React.FC<SceneProps> = ({ lines }) => {
  const f = useCurrentFrame();
  const [br, L1, L2] = lines;
  const enter = clamp((f - L1.relStart) / 14);
  const knock = L1.relEnd + 3;
  const door = clamp((f - knock - 14) / 14);
  const minute = interpolate(f, [L1.relStart, L1.relEnd], [45, 47], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const angry = f >= L2.relStart;
  const label = usePop(L1.relStart + 40, 9, 200);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #cfd8ee 0%, #9fb0d6 100%)" }}>
      <Svg>
        <Head n="1" title="PÜNKTLICHKEIT" at={br.relStart} />
        <rect y={1060} width={1080} height={70} fill="#7b88b0" />
        {/* Uhr */}
        <g transform="translate(700 560)">
          <circle r={150} fill="#fff" stroke="#0b0b10" strokeWidth={12} />
          {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-120} x2={0} y2={-136} stroke="#0b0b10" strokeWidth={8} transform={`rotate(${i * 30})`} />)}
          <line x1={0} y1={0} x2={0} y2={-70} stroke="#0b0b10" strokeWidth={14} strokeLinecap="round" transform={`rotate(${(14 + minute / 60) * 30})`} />
          <line x1={0} y1={0} x2={0} y2={-112} stroke="#d62839" strokeWidth={9} strokeLinecap="round" transform={`rotate(${minute * 6})`} />
          <circle r={12} fill="#0b0b10" />
        </g>
        <g transform={`translate(700 790) scale(${Math.max(0.01, label)})`}>
          <rect x={-200} y={-46} width={400} height={92} rx={22} fill={C.yellow} stroke="#0b0b10" strokeWidth={8} />
          <Txt x={0} y={14} size={40} color="#0b0b10" weight="bold">Termin: 15:00 Uhr</Txt>
        </g>
        {/* Tür */}
        <g transform="translate(640 880)">
          <rect x={-10} y={-10} width={300} height={440} fill="#2b3350" />
          <rect width={280} height={430} fill="#9a6a3c" />
          {door > 0 && <g><rect width={280} height={430} fill="#f0e6d2" /><Person x={140} y={150} s={0.45} expr="confused" look={[-0.8, 0.2]} /></g>}
          <g transform={`scale(${1 - door * 0.82} 1)`}><rect width={280} height={430} fill="#9a6a3c" stroke="#5e3f1f" strokeWidth={8} /><circle cx={240} cy={230} r={14} fill="#ffd23f" /></g>
        </g>
        <g transform={`translate(${-300 + enter * 590} 840)`}>
          <Person x={0} y={0} s={0.9} tone="b" expr={angry ? "angry" : "neutral"} look={[0.8, 0]} bob={Math.sin(f / 5) * 3} tilt={angry ? Math.sin(f / 3) * 3 : 0} />
        </g>
        <g transform={`translate(380 520) rotate(-8) scale(${Math.max(0.01, label)})`}>
          <rect x={-150} y={-52} width={300} height={104} rx={26} fill={C.red} stroke="#fff" strokeWidth={8} />
          <Txt x={0} y={22} size={64} color="#fff">+15 MIN</Txt>
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3: Grillen
export const D3: React.FC<SceneProps> = ({ lines }) => {
  const f = useCurrentFrame();
  const [br, L1, L2, , L4] = lines;
  const w = clamp((f - L2.relStart) / 20);
  const flashAt = L2.relEnd - 27;
  const flash = f >= flashAt && f < flashAt + 5;
  const proud = f >= L4.relStart;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${w > 0.2 ? "#4b5878" : "#7cc4ff"} 0%, ${w > 0.2 ? "#8a97b5" : "#e8f4ff"} 100%)` }}>
      <Svg>
        <Head n="2" title="GRILLEN" at={br.relStart} />
        <circle cx={880} cy={440} r={90} fill="#fff1c2" opacity={1 - w} />
        {w > 0 && [0, 1, 2].map((i) => <ellipse key={i} cx={240 + i * 300} cy={470 + (i % 2) * 40} rx={230} ry={90} fill={`rgba(40,48,72,${0.9 * w})`} />)}
        <rect y={940} width={1080} height={220} fill="#3f9e55" /><rect y={940} width={1080} height={14} fill="#2c7a40" />
        {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={i * 140 - 20} y={800} width={90} height={160} fill="#c4986b" />)}
        {/* Grill */}
        <g transform="translate(700 860)">
          <path d="M-150,0 A150,150 0 0 0 150,0 Z" fill="#2b2f3a" stroke="#0b0b10" strokeWidth={8} />
          <line x1={-120} y1={140} x2={-170} y2={280} stroke="#0b0b10" strokeWidth={14} /><line x1={120} y1={140} x2={170} y2={280} stroke="#0b0b10" strokeWidth={14} />
          <rect x={-150} y={-12} width={300} height={14} fill="#c9cee6" />
          {[0, 1, 2].map((i) => <ellipse key={i} cx={-70 + i * 70} cy={-30} rx={44} ry={16} fill="#a3472b" />)}
          <ellipse cx={0} cy={4} rx={130} ry={10} fill="#ff6a2b" opacity={0.7 + 0.3 * Math.sin(f / 3)} />
          {[0, 1, 2].map((i) => { const t = ((f + i * 20) % 60) / 60; return <circle key={i} cx={-40 + i * 50 + Math.sin(f / 7 + i) * 14} cy={-60 - t * 200} r={26 + t * 30} fill="#fff" opacity={0.5 * (1 - t)} />; })}
        </g>
        <Person x={290} y={720} s={0.85} tone="b" expr={proud ? "happy" : "neutral"} look={[0.8, 0.1]} bob={Math.sin(f / 6) * 3} />
        {/* Wetter */}
        {w > 0 && Array.from({ length: 36 }).map((_, i) => <line key={i} x1={(i * 97) % 1080} y1={((i * 53 + f * 38) % 1100) + 80} x2={((i * 97) % 1080) - 14} y2={((i * 53 + f * 38) % 1100) + 130} stroke="#bfe1ff" strokeWidth={5} opacity={w * 0.8} />)}
        {f > L2.relStart + 24 && Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={(i * 151 + Math.sin(f / 9 + i) * 40) % 1080} cy={((i * 71 + f * 9) % 1100) + 80} r={9} fill="#fff" />)}
        {flash && <path d="M560,100 L480,420 L560,420 L470,760 L660,360 L570,360 L640,100 Z" fill="#ffe94a" stroke="#fff" strokeWidth={8} />}
      </Svg>
      {flash && <AbsoluteFill style={{ background: "#fff", opacity: 0.55 }} />}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4: Regeln
export const D4: React.FC<SceneProps> = ({ lines }) => {
  const f = useCurrentFrame();
  const [br, L1, L2] = lines;
  const walk = interpolate(f, [L1.relStart, L1.relEnd], [90, 780], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shock = f >= L1.relEnd - 10;
  const bank = usePop(L2.relStart + 24, 9, 180);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #05081c 0%, #0f1b3d 70%)" }}>
      <Svg>
        {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={(i * 197) % 1080} cy={150 + ((i * 131) % 480)} r={2 + (i % 3)} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 18 + i))} />)}
        <Building x={-20} y={600} w={300} h={500} color="#111a3d" win="#ffd23f" />
        <Building x={800} y={640} w={300} h={460} color="#111a3d" win="#ffd23f" />
        <rect y={1090} width={1080} height={30} fill="#3a4470" /><rect y={1120} width={1080} height={300} fill="#161c36" />
        {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={i * 160 - 20} y={1260} width={90} height={12} fill="#c9cee6" opacity={0.7} />)}
        <Head n="3" title="REGELN" at={br.relStart} />
        <AmpelLight x={520} y={720} s={0.62} green={false} glow={1 + 0.06 * Math.sin(f / 4)} />
        <Person x={walk} y={560} s={0.5} full expr="smirk" look={[0.8, 0]} bob={Math.abs(Math.sin(f / 3)) * -10} />
        <g opacity={clamp((f - L1.relStart) / 10)}><Person x={900} y={600} s={0.6} tone="b" expr={shock ? "wow" : "neutral"} look={[-0.8, 0.2]} /></g>
        {shock && <Txt x={900} y={380} size={140} color={C.yellow} stroke="#0b0b10" sw={12} rot={8}>!!!</Txt>}
        {f >= L2.relStart + 24 && (
          <g transform={`translate(790 340) scale(${Math.max(0.01, bank) * 0.9})`}>
            <rect x={-170} y={-120} width={340} height={260} rx={50} fill="#fff" stroke="#0b0b10" strokeWidth={8} />
            <path d="M-120,-10 L0,-90 L120,-10 Z" fill="#c4986b" stroke="#0b0b10" strokeWidth={6} />
            {[-90, -30, 30, 90].map((x) => <rect key={x} x={x - 10} y={-10} width={20} height={80} fill="#e8d9bd" stroke="#0b0b10" strokeWidth={4} />)}
            <rect x={-130} y={70} width={260} height={22} fill="#c4986b" stroke="#0b0b10" strokeWidth={4} />
            <Txt x={0} y={118} size={36} color="#0b0b10" weight="bold">BANK</Txt>
            <g transform="translate(130 70) rotate(12)"><circle r={42} fill="#2ec27e" stroke="#0b0b10" strokeWidth={6} /><Txt x={0} y={16} size={48} color="#fff">€</Txt></g>
          </g>
        )}
      </Svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5: Mülltrennung
const BINS = [{ c: "#7a4a2a", t: "BIO" }, { c: "#2a62c9", t: "PAPIER" }, { c: "#f2c230", t: "GELB" }, { c: "#6b7183", t: "REST" }];
export const D5: React.FC<SceneProps> = ({ lines }) => {
  const f = useCurrentFrame();
  const [br, L1, L2, L3] = lines;
  const t = clamp((f - (L1.relEnd - 32)) / 22);
  const bx = interpolate(t, [0, 1], [230, 560]), by = interpolate(t, [0, 1], [560, 860]) - Math.sin(t * Math.PI) * 220;
  const g = usePop(L2.relStart, 10, 180);
  const blink = f >= L3.relStart && Math.floor(f / 8) % 2 === 0;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #dfe6f5 0%, #b9c6e4 100%)" }}>
      <Svg>
        <Head n="4" title="MÜLLTRENNUNG" at={br.relStart} />
        <rect y={1060} width={1080} height={90} fill="#8d9bc2" />
        {BINS.map((b, i) => (
          <g key={i} transform={`translate(${70 + i * 235} 790)`}>
            <rect x={0} y={0} width={200} height={270} rx={18} fill={b.c} stroke="#0b0b10" strokeWidth={8} />
            <rect x={-12} y={-24} width={224} height={42} rx={12} fill={b.c} stroke="#0b0b10" strokeWidth={8} />
            <Txt x={100} y={150} size={i === 1 ? 42 : 52} color={i === 2 ? "#0b0b10" : "#fff"} weight="bold">{b.t}</Txt>
          </g>
        ))}
        <Person x={230} y={470} s={0.55} expr={f >= L1.relEnd ? "wow" : "smirk"} look={[0.8, 0.3]} />
        {f < L1.relEnd + 4 && <path d={`M${bx - 30},${by} q30,-50 60,0 q-30,16 -60,0 Z`} fill="#ffd23f" stroke="#0b0b10" strokeWidth={6} transform={`rotate(${t * 400} ${bx} ${by})`} />}
        {f >= L1.relEnd + 4 && <path d="M650,805 q30,-50 60,0 q-30,16 -60,0 Z" fill="#ffd23f" stroke="#0b0b10" strokeWidth={6} />}
        <g transform={`translate(${900 + (1 - g) * 400} 500)`}><Person x={0} y={0} s={0.7} tone="b" expr="angry" look={[-0.8, 0.3]} tilt={Math.sin(f / 3) * 3} /></g>
        {blink && <g transform="translate(300 700)"><path d="M0,0 h90 v-40 l90,70 l-90,70 v-40 h-90 Z" fill={C.red} stroke="#fff" strokeWidth={6} transform="rotate(-70 80 30) translate(-110 -50)" /></g>}
      </Svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6: Abschied
export const D6: React.FC<SceneProps> = ({ lines }) => {
  const f = useCurrentFrame();
  const [br, , L2, L3] = lines;
  const spin = f >= L2.relEnd + 4 && f < L3.relStart;
  const gone = f >= L3.relEnd - 20;
  const walkX = interpolate(f, [L3.relStart + 10, L3.relEnd - 24], [0, 380], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slam = clamp((f - (L3.relEnd - 16)) / 6);
  const mins = interpolate(f, [L2.relEnd + 4, L3.relStart - 4], [0, 5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const card = usePopStatic(f, L2.relEnd + 4);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #ffe7c4 0%, #e6b784 100%)" }}>
      <Svg>
        <Head n="5" title="ABSCHIED NEHMEN" at={br.relStart} />
        <rect y={1060} width={1080} height={80} fill="#b98856" />
        <g transform="translate(680 560)">
          <rect x={-10} y={-10} width={330} height={520} fill="#6b4a2b" />
          <rect width={310} height={500} fill="#f4efe6" />
          <rect width={310 * slam} height={500} fill="#9a6a3c" stroke="#5e3f1f" strokeWidth={8} />
        </g>
        {!gone && <g transform={`translate(${380 + walkX} 780)`}><Person x={0} y={0} s={1} tone="b" expr={f >= L2.relStart ? "happy" : "neutral"} look={[0.8, 0]} bob={Math.sin(f / 5) * 4} /></g>}
        {spin && (
          <g transform={`translate(540 640) scale(${Math.max(0.01, card)})`}>
            <circle r={250} fill="#fff" stroke="#0b0b10" strokeWidth={14} />
            {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-200} x2={0} y2={-228} stroke="#0b0b10" strokeWidth={10} transform={`rotate(${i * 30})`} />)}
            <line x1={0} y1={0} x2={0} y2={-120} stroke="#0b0b10" strokeWidth={18} strokeLinecap="round" transform={`rotate(${mins * 6 + 0})`} />
            <line x1={0} y1={0} x2={0} y2={-190} stroke={C.red} strokeWidth={12} strokeLinecap="round" transform={`rotate(${mins * 360 * 2})`} />
            <circle r={16} fill="#0b0b10" />
            <g transform="translate(0 340)"><rect x={-300} y={-56} width={600} height={104} rx={26} fill={C.yellow} stroke="#0b0b10" strokeWidth={8} /><Txt x={0} y={18} size={56} color="#0b0b10">5 MINUTEN SPÄTER</Txt></g>
          </g>
        )}
        {gone && <Txt x={540} y={620} size={150} color="#fff" stroke="#0b0b10" sw={14} rot={-6} scale={Math.max(0.01, usePopStatic(f, L3.relEnd - 20))}>WEG!</Txt>}
      </Svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7: Abschluss
const ANSWERS = ["Pünktlichkeit!", "Mülltrennung!", "Grillen im Regen!", "Rot ist Rot!"];
export const D7: React.FC<SceneProps> = ({ lines }) => {
  const f = useCurrentFrame();
  const [main] = lines;
  const intro = usePop(4, 10, 200);
  const box = usePop(main.relEnd - 60, 11, 190);
  const t0 = main.relEnd - 50;
  const idx = Math.floor(Math.max(0, f - t0) / 40) % ANSWERS.length;
  const typed = Math.min(ANSWERS[idx].length, Math.floor(((Math.max(0, f - t0) % 40) / 24) * ANSWERS[idx].length));
  const arrow = Math.sin(f / 4) * 18;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg, #ff4d8d 0%, #ff7a45 60%, #ffd23f 100%)" }}>
      <Svg>
        <g transform={`translate(${250 - (1 - intro) * 500} 640)`}><Person x={0} y={0} s={0.9} expr="smirk" look={[0.6, 0]} bob={Math.sin(f / 5) * 5} /></g>
        <g transform={`translate(${800 + (1 - intro) * 500} 640)`}><Person x={0} y={0} s={0.9} tone="b" expr="neutral" look={[-0.6, 0]} bob={Math.sin(f / 5 + 1) * 5} /></g>
        <g transform={`translate(540 330) rotate(-6) scale(${Math.max(0.01, intro)})`}>
          <rect x={-250} y={-100} width={500} height={200} rx={50} fill="#fff" stroke="#0b0b10" strokeWidth={10} />
          <Txt x={0} y={-4} size={120} color={C.pink}>?!</Txt>
          <Txt x={0} y={66} size={44} color="#0b0b10" weight="bold">Wirklich so?</Txt>
        </g>
        <g transform={`translate(470 ${1000 + (1 - box) * 400}) scale(${Math.max(0.01, box)})`} opacity={clamp(box)}>
          <rect x={-400} y={-90} width={800} height={180} rx={90} fill="#fff" stroke="#0b0b10" strokeWidth={10} />
          <circle cx={-315} cy={0} r={46} fill={C.teal} />
          <Txt x={-245} y={22} size={62} color="#0b0b10" anchor="start" weight="bold">{ANSWERS[idx].slice(0, typed)}{f % 16 < 9 ? "|" : ""}</Txt>
        </g>
        <g transform={`translate(${900 + arrow} 1000) scale(0.75)`} opacity={clamp(box)}>
          <path d="M-70,-40 h80 v-50 l120,110 l-120,110 v-50 h-80 Z" fill="#0b0b10" /><path d="M-60,-30 h80 v-40 l96,90 l-96,90 v-40 h-80 Z" fill={C.yellow} />
        </g>
      </Svg>
    </AbsoluteFill>
  );
};
