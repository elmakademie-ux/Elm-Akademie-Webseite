import { colors, getBreakpoint, palette, type ColorToken } from '@/theme';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

test('uses the brand colours from the brief', () => {
  expect(palette).toMatchObject({
    purple: '#7C39E8',
    purpleLight: '#A855F7',
    white: '#FFFFFF',
    mist: '#F7F5FC',
    ink: '#20202A',
    gold: '#F5C542',
  });
});

test.each<[ColorToken, ColorToken]>([
  ['text', 'background'],
  ['textMuted', 'background'],
  ['textMuted', 'surface'],
  ['textOnPrimary', 'primary'],
  ['textOnAccent', 'accent'],
  ['primaryPressed', 'primaryTint'],
  ['danger', 'surface'],
])('%s on %s meets WCAG AA', (foreground, background) => {
  expect(contrast(colors[foreground], colors[background])).toBeGreaterThanOrEqual(4.5);
});

test.each([
  [0, 'compact'],
  [767, 'compact'],
  [768, 'medium'],
  [1099, 'medium'],
  [1100, 'expanded'],
])('width %i is %s', (width, expected) => {
  expect(getBreakpoint(width)).toBe(expected);
});
