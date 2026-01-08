import rateLimit from 'express-rate-limit';

// Generic login rate limiter (memory store). For Azure scale-out, replace with Redis store.
export const loginRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  limit: 20, // 20 attempts per IP per window
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again later.' }
});
