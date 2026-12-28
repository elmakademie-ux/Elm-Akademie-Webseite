import * as ExpoCrypto from 'expo-crypto';

/**
 * React Native has no Web Crypto. Without it, Supabase would create the secret
 * behind email links with Math.random(), which can be guessed.
 */
export function installCrypto() {
  if (typeof globalThis.crypto?.subtle !== 'undefined') return;

  Object.defineProperty(globalThis, 'crypto', {
    configurable: true,
    value: {
      getRandomValues: ExpoCrypto.getRandomValues,
      randomUUID: ExpoCrypto.randomUUID,
      subtle: {
        digest: (algorithm: string, data: BufferSource) =>
          ExpoCrypto.digest(algorithm as ExpoCrypto.CryptoDigestAlgorithm, data),
      },
    },
  });
}
