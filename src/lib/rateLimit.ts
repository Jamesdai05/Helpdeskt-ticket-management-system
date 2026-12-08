import "server-only";

// In-memory fixed-window limiter for failed attempts.
// NOTE: state lives in this Node process only. With several instances or a
// serverless deployment, each instance has its own counters — swap the Map for
// a shared store (Redis/Upstash or a DB table) before relying on it in production.

type Bucket = { count: number; resetAt: number };

type LimitRule = { max: number; windowMs: number };

// Memory is capped with two generations instead of scanning/evicting entry by entry:
// new or updated keys go into `current`; when it fills up it becomes `previous` and
// the old `previous` is dropped in one O(1) step. So at most 2 × GENERATION_SIZE keys
// (~100 bytes each, ~10 MB) are kept, every operation is O(1), and a flood of junk keys
// can't make the limiter slow. Keys that keep getting attempts are moved to `current`,
// so they survive a rotation; only keys idle for a whole generation get dropped.
const GENERATION_SIZE = 50_000;

type Store = { current: Map<string, Bucket>; previous: Map<string, Bucket> };

// Keep the store on globalThis so dev hot-reloads don't wipe the counters.
const globalForLimiter = globalThis as unknown as { __failedAttemptStore?: Store };
const store = (globalForLimiter.__failedAttemptStore ??= { current: new Map(), previous: new Map() });

const remove = (key: string) => {
  store.current.delete(key);
  store.previous.delete(key);
};

// Put the bucket in the current generation, rotating first if it's full.
const save = (key: string, bucket: Bucket) => {
  store.previous.delete(key);
  if (!store.current.has(key) && store.current.size >= GENERATION_SIZE) {
    store.previous = store.current;
    store.current = new Map();
  }
  store.current.set(key, bucket);
};

const getActiveBucket = (key: string, now: number): Bucket | undefined => {
  const bucket = store.current.get(key) ?? store.previous.get(key);
  if (!bucket) return undefined;
  if (bucket.resetAt <= now) {
    remove(key);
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
  const bucket = getActiveBucket(key, now);
  if (bucket) {
    bucket.count += 1;
    save(key, bucket); // keep active keys in the current generation
  } else {
    save(key, { count: 1, resetAt: now + rule.windowMs });
  }
};

export const resetFailures = (key: string): void => {
  remove(key);
};

// Undo one recorded attempt (e.g. an attempt reserved up front turned out not to be a failure).
export const releaseAttempt = (key: string): void => {
  const bucket = getActiveBucket(key, Date.now());
  if (!bucket) return;
  bucket.count -= 1;
  if (bucket.count <= 0) remove(key);
};
