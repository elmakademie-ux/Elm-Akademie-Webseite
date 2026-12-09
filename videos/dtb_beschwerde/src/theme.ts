import type {Tone} from './content/types';

export const FPS = 30;
export const W = 1920;
export const H = 1080;

export const C = {
  navy: '#0B2447',
  navy2: '#19376D',
  navySoft: '#E8EEF9',
  red: '#D7263D',
  redSoft: '#FDE8EB',
  white: '#FFFFFF',
  bg: '#F4F7FC',
  text: '#10213F',
  grey: '#5B6B88',
  line: '#D5DDEC',
  ok: '#1E9E5A',
  okSoft: '#E3F6EC',
};

/** Markierfarben: Hintergrund (Text-Highlight) und kräftige Variante (Balken, Chips) */
export const TONE: Record<Tone, {bg: string; strong: string; ink: string}> = {
  y: {bg: '#FFE88A', strong: '#F2B705', ink: '#4A3A00'},
  g: {bg: '#BDEFCB', strong: '#1E9E5A', ink: '#0B3D22'},
  b: {bg: '#BCD7FF', strong: '#2F6FE0', ink: '#0B2A5C'},
  r: {bg: '#FFC4CC', strong: '#D7263D', ink: '#5C0A15'},
};

export const FONT = 'Inter, "Helvetica Neue", Arial, sans-serif';
