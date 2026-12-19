// Gemeinsame Bausteine: Farben, Kamera auf den Figur-Clip, Untertitel, Panels.
import {AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import React from 'react';

export const C = {
  bg: '#071027', panel: 'rgba(8,16,40,0.78)', line: 'rgba(150,180,255,0.25)',
  red: '#ff3b3b', blue: '#5cc8ff', white: '#eef3ff', gold: '#f2c14e', mute: 'rgba(220,230,255,0.7)',
};
export const FONT = '"Inter", "DejaVu Sans", "Helvetica Neue", Arial, sans-serif';
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);

export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};

// Interpolation über Schlüsselbilder [[t, wert], ...] mit weicher Kurve
export const keys = (t: number, k: [number, number][]) =>
  interpolate(t, k.map((x) => x[0]), k.map((x) => x[1]), {...clamp, easing: Easing.inOut(Easing.cubic)});

// Der Figur-Clip (1080×1920). Kamera: Fokuspunkt (fx, fy, normiert) landet bei (sx, sy) auf dem Bildschirm.
export const CLIP_W = 608, CLIP_H = 1080; // Grundgröße bei Zoom 1
export const Figure = ({clipStart, rate = 1, zoom, fx, fy, sx, sy, dim = 0}: {
  clipStart: number; rate?: number; zoom: number; fx: number; fy: number; sx: number; sy: number; dim?: number;
}) => {
  const {fps} = useVideoConfig();
  const w = CLIP_W * zoom, h = CLIP_H * zoom;
  const left = sx - fx * w, top = sy - fy * h;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.bg}}>
      {/* weicher Hintergrund aus demselben Clip */}
      <OffthreadVideo src={staticFile('clips/figur_lang.mp4')} muted startFrom={Math.round(clipStart * fps)} playbackRate={rate}
        style={{position: 'absolute', width: 1920, height: 1080, objectFit: 'cover', filter: 'blur(40px) brightness(0.35) saturate(0.8)', transform: 'scale(1.2)'}} />
      <OffthreadVideo src={staticFile('clips/figur_lang.mp4')} muted startFrom={Math.round(clipStart * fps)} playbackRate={rate}
        style={{position: 'absolute', left, top, width: w, height: h,
          maskImage: 'linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%)'}} />
      <AbsoluteFill style={{background: `rgba(4,8,20,${dim})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

// Bildschirmposition eines Punkts im Clip bei gegebener Kamera
export const proj = (px: number, py: number, cam: {zoom: number; fx: number; fy: number; sx: number; sy: number}) => [
  cam.sx + (px - cam.fx) * CLIP_W * cam.zoom, cam.sy + (py - cam.fy) * CLIP_H * cam.zoom,
];

export const Appear = ({at, t, children, dy = 30, out, style = {}}: any) => {
  const a = interpolate(t, [at, at + 0.5], [0, 1], {...clamp, easing: ease});
  const o = out === undefined ? 1 : interpolate(t, [out - 0.4, out], [1, 0], clamp);
  return <div style={{opacity: a * o, transform: `translateY(${(1 - a) * dy}px)`, ...style}}>{children}</div>;
};

export const Panel = ({children, style = {}}: any) => (
  <div style={{background: C.panel, border: `1px solid ${C.line}`, borderRadius: 22, padding: '30px 36px', fontFamily: FONT,
    color: C.white, boxShadow: '0 20px 60px rgba(0,0,0,0.35)', backdropFilter: 'blur(6px)', ...style}}>{children}</div>
);

export const Kicker = ({children, color = C.gold}: any) => (
  <div style={{fontFamily: FONT, fontSize: 24, fontWeight: 800, letterSpacing: 4, color, textTransform: 'uppercase'}}>{children}</div>
);

// Dynamische Untertitel: Zeile erscheint, aktuelles Wort leuchtet gold
export const Subtitles = ({lines, t}: {lines: any[]; t: number}) => {
  const cur = lines.find((l) => t >= l.s - 0.05 && t < l.e + 0.25);
  if (!cur) return null;
  const a = interpolate(t, [cur.s - 0.05, cur.s + 0.15], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, display: 'flex', justifyContent: 'center', opacity: a}}>
      <div style={{background: 'rgba(4,8,22,0.72)', borderRadius: 16, padding: '14px 30px', maxWidth: 1500, textAlign: 'center',
        fontFamily: FONT, fontSize: 46, fontWeight: 800, lineHeight: 1.25, color: C.white}}>
        {cur.words.map((w: any, i: number) => {
          const on = t >= w.s && t < w.e + 0.08;
          const said = t >= w.s;
          return (
            <span key={i} style={{color: on ? C.gold : said ? C.white : 'rgba(238,243,255,0.55)',
              display: 'inline-block', textShadow: on ? '0 0 18px rgba(242,193,78,0.55)' : 'none', margin: '0 7px'}}>
              {i === 0 ? cur.text.split(' ')[0] : cur.text.split(' ')[i] ?? w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const Glow = ({x, y, r, color = C.red, o = 1}: any) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', opacity: o,
    background: `radial-gradient(circle, ${color}cc 0%, ${color}55 35%, transparent 70%)`, mixBlendMode: 'screen'}} />
);

export const Label = ({x, y, tx, ty, text, t, at, color = C.red}: any) => {
  const a = interpolate(t, [at, at + 0.5], [0, 1], {...clamp, easing: ease});
  if (a <= 0) return null;
  const ex = x + (tx - x) * a, ey = y + (ty - y) * a;
  return (
    <>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <circle cx={x} cy={y} r={10} fill={color} opacity={a} />
        <circle cx={x} cy={y} r={22} fill="none" stroke={color} strokeWidth={2} opacity={a * 0.6} />
        <line x1={x} y1={y} x2={ex} y2={ey} stroke={color} strokeWidth={3} opacity={a} />
      </svg>
      <div style={{position: 'absolute', left: tx + 16, top: ty - 30, opacity: a, fontFamily: FONT, fontSize: 44, fontWeight: 900,
        color: C.white, textShadow: '0 3px 14px rgba(0,0,0,0.8)'}}>{text}</div>
    </>
  );
};
