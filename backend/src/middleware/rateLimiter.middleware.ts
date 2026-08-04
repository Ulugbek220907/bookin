import rateLimit from 'express-rate-limit';
import { getRedisClient } from '../config/redis';
import { RateLimitError } from '../utils/errors';

// Create rate limiter with Redis store
const rateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    throw new RateLimitError();
  },
  skip: (req) => {
    // Skip rate limiting for health check
    return req.path === '/health';
  },
});

export default rateLimiter;
