import React, {createContext, useContext} from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

type Ctx = {step: number; starts: number[]};
const StepCtx = createContext<Ctx>({step: 0, starts: [0]});

export const StepProvider: React.FC<{starts: number[]; children: React.ReactNode}> = ({starts, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  let step = 0;
  starts.forEach((s, i) => {
    if (frame >= Math.round(s * fps)) step = i;
  });
  return <StepCtx.Provider value={{step, starts}}>{children}</StepCtx.Provider>;
};

export const useStep = () => useContext(StepCtx);

/** Fortschritt 0..1 der Einblendung für Schritt `at` (Feder-Animation, startet mit dem Sprechschritt). */
export function useReveal(at: number): number {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {starts} = useStep();
  const startSec = starts[Math.min(at, starts.length - 1)] ?? 0;
  const f = frame - Math.round(startSec * fps);
  if (f < 0) return 0;
  return spring({frame: f, fps, config: {damping: 200}, durationInFrames: 14});
}

export const Reveal: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const p = useReveal(at);
  return (
    <div style={{opacity: p, transform: `translateY(${interpolate(p, [0, 1], [26, 0])}px)`, ...style}}>{children}</div>
  );
};
