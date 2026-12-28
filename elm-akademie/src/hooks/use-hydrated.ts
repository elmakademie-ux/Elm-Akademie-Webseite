import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * False on the server and during the first web render, then true. Use it for
 * anything the server cannot know, so both produce the same first HTML.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
