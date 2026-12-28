/** 4-point spacing scale. */
export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  pill: 999,
} as const;

export const shadows = {
  card: '0px 1px 2px rgba(32, 32, 42, 0.04), 0px 6px 20px rgba(91, 33, 182, 0.06)',
  raised: '0px 2px 4px rgba(32, 32, 42, 0.05), 0px 12px 28px rgba(91, 33, 182, 0.12)',
} as const;

/** Minimum touch target on every platform. */
export const minTouchSize = 48;

export const maxContentWidth = 1120;

/** Lower bound (in dp / CSS px) of each layout size. */
export const breakpoints = {
  compact: 0,
  medium: 768,
  expanded: 1100,
} as const;

export type Breakpoint = keyof typeof breakpoints;

export function getBreakpoint(width: number): Breakpoint {
  if (width >= breakpoints.expanded) return 'expanded';
  if (width >= breakpoints.medium) return 'medium';
  return 'compact';
}
