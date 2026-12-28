import type { SupportedStorage } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

/**
 * Keeps the session in the iOS Keychain or in Android's Keystore-encrypted
 * storage. Some iOS versions reject values above about 2048 bytes and a session
 * is longer, so it is stored in parts.
 */
const PART_LENGTH = 1800;

const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

type Index = { version: number; parts: number };

const partKey = (key: string, version: number, part: number) => `${key}.${version}.${part}`;

async function readIndex(key: string): Promise<Index | null> {
  const value = await SecureStore.getItemAsync(key, options);
  return value === null ? null : JSON.parse(value);
}

async function deleteParts(key: string, { version, parts }: Index) {
  for (let part = 0; part < parts; part++) {
    await SecureStore.deleteItemAsync(partKey(key, version, part), options);
  }
}

export const sessionStorage: SupportedStorage = {
  async getItem(key) {
    const index = await readIndex(key);
    if (!index) return null;
    let encoded = '';
    for (let part = 0; part < index.parts; part++) {
      const value = await SecureStore.getItemAsync(partKey(key, index.version, part), options);
      if (value === null) return null;
      encoded += value;
    }
    return decodeURIComponent(encoded);
  },

  // The new parts are written before the index points to them. If the app stops
  // halfway, the previous session is still complete.
  async setItem(key, value) {
    const previous = await readIndex(key);
    // Percent-encoding makes one character one byte, also for names in Dari or Pashto.
    const encoded = encodeURIComponent(value);
    const next: Index = {
      version: previous?.version === 0 ? 1 : 0,
      parts: Math.ceil(encoded.length / PART_LENGTH),
    };
    for (let part = 0; part < next.parts; part++) {
      const text = encoded.slice(part * PART_LENGTH, (part + 1) * PART_LENGTH);
      await SecureStore.setItemAsync(partKey(key, next.version, part), text, options);
    }
    await SecureStore.setItemAsync(key, JSON.stringify(next), options);
    if (previous) await deleteParts(key, previous);
  },

  async removeItem(key) {
    const index = await readIndex(key);
    await SecureStore.deleteItemAsync(key, options);
    if (index) await deleteParts(key, index);
  },
};
