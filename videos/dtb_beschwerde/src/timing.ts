import timingsJson from './content/timings.json';
import {SLIDES} from './content';
import {FPS} from './theme';
import type {Slide} from './content/types';

type T = {starts: number[]; dauer: number};
const timings = timingsJson as Record<string, T>;

/** Fallback, falls für eine Folie noch keine Tonspur erzeugt wurde: Schätzung nach Wortzahl. */
function schaetze(s: Slide): T {
  let t = 0;
  const starts: number[] = [];
  for (const seg of s.sprech) {
    starts.push(t);
    t += seg.split(/\s+/).length / 2.2 + 0.55;
  }
  return {starts, dauer: t + 0.5};
}

export type Timed = {slide: Slide; from: number; frames: number; starts: number[]; hasAudio: boolean};

export function buildTimeline(): {items: Timed[]; total: number} {
  let from = 0;
  const items: Timed[] = SLIDES.map((slide) => {
    const real = timings[slide.id];
    const t = real ?? schaetze(slide);
    const frames = Math.round(t.dauer * FPS);
    const it = {slide, from, frames, starts: t.starts, hasAudio: !!real};
    from += frames;
    return it;
  });
  return {items, total: from};
}

export const TIMELINE = buildTimeline();

/** Kapitel-Zeitmarken für die YouTube-Beschreibung */
export function kapitelMarken(): {zeit: string; name: string}[] {
  const out: {zeit: string; name: string}[] = [];
  for (const it of TIMELINE.items) {
    if (!it.slide.kapitelStart) continue;
    const sec = Math.round(it.from / FPS);
    const m = Math.floor(sec / 60);
    const s = String(sec % 60).padStart(2, '0');
    out.push({zeit: `${m}:${s}`, name: it.slide.kapitel});
  }
  return out;
}
