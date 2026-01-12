import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { getRedisClient } from '../redis';
import { config } from '../config';

export const basicRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

export const redisRateLimiter = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const client = await getRedisClient();
    const identifier = (req as any).user?.userId || req.ip || 'anonymous';
    const key = `ratelimit:${identifier}`;
    const current = await client.incr(key);
    if (current === 1) {
      await client.expire(key, Math.ceil(config.rateLimit.windowMs / 1000));
    }
    
    if (current > config.rateLimit.maxRequests) {
      res.status(429).json({ 
        error: 'Too many requests, please try again later',
        retryAfter: Math.ceil(config.rateLimit.windowMs / 1000)
      });
      return;
    }
    res.setHeader('X-RateLimit-Limit', config.rateLimit.maxRequests);
    res.setHeader('X-RateLimit-Remaining', config.rateLimit.maxRequests - current);
    
    next();
  } catch (error) {
    console.error('Rate limiter error:', error);
    next();
  }
};

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 attempts per 15 minutes
  message: { error: 'Too many authentication attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});
