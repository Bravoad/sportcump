type Bucket = {
  count: number;
  expiresAt: number;
};

const globalRateLimitStore = globalThis as typeof globalThis & {
  __sportRateLimits?: Map<string, Bucket>;
};

function getStore(): Map<string, Bucket> {
  if (!globalRateLimitStore.__sportRateLimits) {
    globalRateLimitStore.__sportRateLimits = new Map();
  }

  return globalRateLimitStore.__sportRateLimits;
}

export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const store = getStore();
  const bucket = store.get(key);

  if (!bucket || bucket.expiresAt <= now) {
    store.set(key, { count: 1, expiresAt: now + windowMs });
    return true;
  }

  if (bucket.count >= limit) {
    return false;
  }

  bucket.count += 1;
  return true;
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');

  if (forwardedFor) {
    return forwardedFor.split(',')[0]?.trim() || 'unknown';
  }

  return request.headers.get('x-real-ip') || 'unknown';
}
