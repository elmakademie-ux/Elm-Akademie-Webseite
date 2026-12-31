import { HttpError } from './http';

type Bucket = { hits: number[] };

/**
 * A simple sliding window per learner and route. It lives in the memory of one
 * server instance: it stops a runaway client, it does not replace a limit at
 * the OpenAI account or at the hosting provider.
 */
export function createRateLimiter(now: () => number = Date.now) {
  const buckets = new Map<string, Bucket>();
  return function check(key: string, max: number, windowMs: number): void {
    const time = now();
    const bucket = buckets.get(key) ?? { hits: [] };
    bucket.hits = bucket.hits.filter((hit) => time - hit < windowMs);
    if (bucket.hits.length >= max) {
      const retry = Math.max(1, Math.ceil((bucket.hits[0]! + windowMs - time) / 1000));
      throw new HttpError(429, 'rate_limited', 'Zu viele Anfragen. Bitte warte kurz.', {
        'Retry-After': String(retry),
      });
    }
    bucket.hits.push(time);
    buckets.set(key, bucket);
  };
}

export const checkRate = createRateLimiter();
