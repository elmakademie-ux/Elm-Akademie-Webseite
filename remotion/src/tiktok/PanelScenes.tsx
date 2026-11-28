import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Head } from "./DeutscheScenes";
import panels from "./panels.json";
import { SceneProps, Svg, Txt, clamp, usePop } from "./Scenes";

type Cut = { p: number; at: number };
const file = (p: number) => `assets/tiktok-deutsche-bilder/${p === 1 ? "c" : "p"}${String(p).padStart(2, "0")}.png`;
const META = panels as { id: number; w: number; h: number; top: string; bot: string }[];

/** Ein Bild aus dem Storyboard als Karte mit Rand (nichts wird angeschnitten) auf ruhigem Farbverlauf; kaum Zoom, Einblendung beim Schnitt. */
const Panel: React.FC<{ p: number; local: number; len: number; index: number }> = ({ p, local, len, index }) => {
  const m = META[p - 1];
  const full = m.h >= 1900;
  const s = p === 12 ? 0.8 : 0.926;                     // Breite der Karte (Anteil), Rand rechts/links
  const w = Math.round(1080 * s), h = Math.round(m.h * s), left = Math.round((1080 - w) / 2);
  const top = p >= 10 && p <= 12 ? 250 : 170;           // Szene 5: Platz für die eigene Überschrift
  const t = interpolate(local, [0, Math.max(30, len)], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const enter = interpolate(local, [0, 7], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const kind = index % 3;
  const tx = kind === 1 ? (1 - enter) * 160 : 0;
  const zin = kind === 0 ? (1 - enter) * 0.1 : 0;
  return (
    <AbsoluteFill style={{ opacity: index === 0 ? 1 : enter, transform: `translateX(${tx}px) scale(${1 + zin})` }}>
      {full ? (
        <Img src={staticFile(file(p))} style={{ width: 1080, height: 1920, objectFit: "cover", display: "block", transform: `scale(${1 + 0.02 * t})` }} />
      ) : (
        <>
          <AbsoluteFill style={{ background: `linear-gradient(180deg, ${m.top} 0%, ${m.top} 22%, ${m.bot} 100%)` }} />
          <div style={{ position: "absolute", left, top, width: w, height: h, borderRadius: 36, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.4)",
            transform: `scale(${1 + 0.03 * t})`, transformOrigin: "50% 30%" }}>
            <Img src={staticFile(file(p))} style={{ width: w, height: h, display: "block" }} />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/** Szene aus Storyboard-Bildern; `cuts` legt fest, wann welches Bild erscheint (an den Sprechzeiten orientiert). */
const makeScene = (cutsFn: (l: SceneProps["lines"]) => Cut[], extra?: (f: number, l: SceneProps["lines"]) => React.ReactNode): React.FC<SceneProps> =>
  ({ lines, duration }) => {
    const f = useCurrentFrame();
    const cuts = cutsFn(lines);
    return (
      <AbsoluteFill style={{ background: "#05081c" }}>
        {cuts.map((c, i) => {
          const next = cuts[i + 1];
          if (f < c.at || (next && f >= next.at + 8)) return null;
          return <Panel key={i} p={c.p} local={f - c.at} len={(next ? next.at : duration) - c.at + 8} index={i} />;
        })}
        {extra?.(f, lines)}
      </AbsoluteFill>
    );
  };

const MID = (a: number, b: number, k = 0.5) => Math.round(a + (b - a) * k);

export const P1 = makeScene(() => [{ p: 1, at: 0 }]);
export const P2 = makeScene((L) => [{ p: 2, at: 0 }, { p: 3, at: L[1].relStart }]);
export const P3 = makeScene((L) => [{ p: 4, at: 0 }, { p: 5, at: L[2].relStart }, { p: 6, at: L[3].relStart }]);
export const P4 = makeScene((L) => [{ p: 7, at: 0 }, { p: 8, at: MID(L[1].relStart, L[1].relEnd) }, { p: 9, at: L[2].relStart }]);
/** Kompakte Überschrift für Szene 5 (die Original-Überschrift war im Storyboard über zwei Bilder gezogen und abgeschnitten). */
const Head5: React.FC<{ at: number }> = ({ at }) => {
  const p = usePop(at, 8, 200);
  return (
    <Svg>
      <g transform={`translate(120 225) scale(${Math.max(0.01, p)})`}>
        <circle r={72} fill="#ffd23f" stroke="#0b0b10" strokeWidth={8} />
        <Txt x={0} y={34} size={96} color="#0b0b10">4</Txt>
      </g>
      <Txt x={215} y={248} size={52} color="#fff" anchor="start" stroke="#0b0b10" sw={9} opacity={clamp(p)}>MÜLLTRENNUNG</Txt>
    </Svg>
  );
};
export const P5 = makeScene((L) => [{ p: 10, at: 0 }, { p: 11, at: L[2].relStart }, { p: 12, at: L[3].relEnd + 8 }], (_f, L) => <Head5 at={L[0].relStart} />);
export const P6 = makeScene((L) => [{ p: 13, at: 0 }, { p: 14, at: L[2].relEnd + 6 }, { p: 15, at: L[3].relStart }, { p: 16, at: L[3].relEnd - 30 }]);

export const P7 = makeScene(() => [{ p: 17, at: 0 }]);
