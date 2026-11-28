import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Head } from "./DeutscheScenes";
import panels from "./panels.json";
import { SceneProps, Svg } from "./Scenes";

type Cut = { p: number; at: number };
const META = panels as { id: number; w: number; h: number }[];
const file = (p: number) => `assets/tiktok-deutsche-bilder/p${String(p).padStart(2, "0")}.png`;

/** Ein Bild aus dem Storyboard: weichgezeichneter Hintergrund, Bild in voller Breite, langsamer Zoom, Einblendung beim Schnitt. */
const Panel: React.FC<{ p: number; local: number; len: number; index: number }> = ({ p, local, len, index }) => {
  const m = META[p - 1];
  const full = m.h >= 1900;
  const top = full ? 0 : p >= 10 && p <= 12 ? 380 : 170;   // Szene 5: Platz für die eigene Überschrift
  const t = interpolate(local, [0, Math.max(30, len)], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const enter = interpolate(local, [0, 7], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const kind = index % 3;
  const tx = kind === 1 ? (1 - enter) * 160 : 0;
  const zin = kind === 0 ? (1 - enter) * 0.12 : 0;
  return (
    <AbsoluteFill style={{ opacity: index === 0 ? 1 : enter, transform: `translateX(${tx}px) scale(${1 + zin})` }}>
      <Img src={staticFile(file(p))} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover", filter: "blur(34px) saturate(1.1) brightness(0.6)", transform: "scale(1.3)" }} />
      <div style={{ position: "absolute", left: 0, top, width: 1080, height: m.h, overflow: "hidden", boxShadow: full ? "none" : "0 20px 50px rgba(0,0,0,0.35)" }}>
        <Img src={staticFile(file(p))} style={{ width: 1080, height: m.h, display: "block", transformOrigin: "50% 28%", transform: `scale(${1 + 0.08 * t})` }} />
      </div>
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
const Head5: React.FC<{ at: number }> = ({ at }) => <Svg><Head n="4" title="MÜLLTRENNUNG" at={at} /></Svg>;
export const P5 = makeScene((L) => [{ p: 10, at: 0 }, { p: 11, at: L[2].relStart }, { p: 12, at: L[3].relEnd + 8 }], (_f, L) => <Head5 at={L[0].relStart} />);
export const P6 = makeScene((L) => [{ p: 13, at: 0 }, { p: 14, at: L[2].relEnd + 6 }, { p: 15, at: L[3].relStart }, { p: 16, at: L[3].relEnd - 30 }]);

export const P7 = makeScene(() => [{ p: 17, at: 0 }]);
