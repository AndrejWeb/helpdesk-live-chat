import { NextFunction, Request, Response } from 'express';

type KeyGenerator = (req: Request) => string;

interface RateLimitOptions {
  windowMs: number;
  max: number;
  message: string;
  keyGenerator?: KeyGenerator;
}

interface CounterState {
  count: number;
  resetAt: number;
}

const defaultKeyGenerator: KeyGenerator = (req) => req.ip || 'unknown-ip';

export function createRateLimiter(options: RateLimitOptions) {
  const counters = new Map<string, CounterState>();
  const keyGenerator = options.keyGenerator || defaultKeyGenerator;

  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, state] of counters.entries()) {
      if (state.resetAt <= now) counters.delete(key);
    }
  }, Math.max(options.windowMs, 60_000));
  cleanupTimer.unref();

  return (req: Request, res: Response, next: NextFunction): void => {
    const key = keyGenerator(req);
    const now = Date.now();

    const current = counters.get(key);
    if (!current || current.resetAt <= now) {
      counters.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    current.count += 1;
    if (current.count > options.max) {
      const retryAfterSeconds = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      res.status(429).json({ error: options.message });
      return;
    }

    counters.set(key, current);
    next();
  };
}

