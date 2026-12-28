import { useWindowDimensions } from 'react-native';

import { getBreakpoint, type Breakpoint } from '@/theme';

import { useHydrated } from './use-hydrated';

/**
 * Current layout size. The web server does not know the window width, so the
 * first web render always uses `compact` to match the server's HTML.
 */
export function useBreakpoint(): Breakpoint {
  const { width } = useWindowDimensions();
  return getBreakpoint(useHydrated() ? width : 0);
}
