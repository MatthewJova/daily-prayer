type Hit = { count: number; resetAt: number };

const hits = new Map<string, Hit>();

export function isRateLimited(
  key: string,
  limit = 6,
  windowMs = 10 * 60 * 1000,
): boolean {
  const now = Date.now();
  const hit = hits.get(key);

  if (!hit || hit.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }

  if (hit.count >= limit) return true;

  hit.count += 1;
  return false;
}
