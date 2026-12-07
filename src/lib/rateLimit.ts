import "server-only";

// In-memory fixed-window limiter for failed attempts.
// NOTE: state lives in this Node process only. With several instances or a
// serverless deployment, each instance has its own counters — swap the Map for
// a shared store (Redis/Upstash or a DB table) before relying on it in production.

type Bucket = { count: number; resetAt: number };

type LimitRule = { max: number; windowMs: number };

// Keep the map on globalThis so dev hot-reloads don't wipe the counters.
const globalForLimiter = globalThis as unknown as { __failedAttempts?: Map<string, Bucket> };
const buckets = (globalForLimiter.__failedAttempts ??= new Map<string, Bucket>());

const MAX_BUCKETS = 10_000;

const pruneExpired = (now: number) => {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
};

const getActiveBucket = (key: string, now: number): Bucket | undefined => {
  const bucket = buckets.get(key);
  if (!bucket) return undefined;
  if (bucket.resetAt <= now) {
    buckets.delete(key);
    return undefined;
  }
  return bucket;
};

// Returns how many seconds the caller must wait, or 0 if not limited.
export const getRetryAfter = (key: string, rule: LimitRule): number => {
  const now = Date.now();
  const bucket = getActiveBucket(key, now);
  if (!bucket || bucket.count < rule.max) return 0;
  return Math.ceil((bucket.resetAt - now) / 1000);
};

export const recordFailure = (key: string, rule: LimitRule): void => {
  const now = Date.now();
  if (buckets.size >= MAX_BUCKETS) pruneExpired(now);

  const bucket = getActiveBucket(key, now);
  if (bucket) {
    bucket.count += 1;
  } else {
    buckets.set(key, { count: 1, resetAt: now + rule.windowMs });
  }
};

export const resetFailures = (key: string): void => {
  buckets.delete(key);
};

// Undo one recorded attempt (e.g. an attempt reserved up front turned out not to be a failure).
export const releaseAttempt = (key: string): void => {
  const bucket = getActiveBucket(key, Date.now());
  if (!bucket) return;
  bucket.count -= 1;
  if (bucket.count <= 0) buckets.delete(key);
};
