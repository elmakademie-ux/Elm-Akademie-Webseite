/** Brand palette. Components use the semantic `colors` below, never these raw values. */
export const palette = {
  purple: '#7C39E8',
  purpleLight: '#A855F7',
  purpleDark: '#5B21B6',
  purpleTint: '#EFE7FD',
  white: '#FFFFFF',
  mist: '#F7F5FC',
  ink: '#20202A',
  inkMuted: '#625F73',
  line: '#E4DFF0',
  gold: '#F5C542',
  red: '#B42318',
  redTint: '#FDEDEB',
} as const;

export const colors = {
  primary: palette.purple,
  primaryPressed: palette.purpleDark,
  primaryTint: palette.purpleTint,
  secondary: palette.purpleLight,
  accent: palette.gold,

  background: palette.mist,
  surface: palette.white,
  border: palette.line,

  text: palette.ink,
  textMuted: palette.inkMuted,
  textOnPrimary: palette.white,
  textOnAccent: palette.ink,

  danger: palette.red,
  dangerTint: palette.redTint,
} as const;

/**
 * White text only reaches AA contrast on the primary end of the gradient, so
 * the primary colour is held for the first part, where text is placed.
 */
export const gradients = {
  brand: {
    colors: [palette.purple, palette.purple, palette.purpleLight],
    locations: [0, 0.45, 1],
  },
} as const;

export type ColorToken = keyof typeof colors;
