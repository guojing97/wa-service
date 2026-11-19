import rateLimit from 'express-rate-limit';
import ResponseHelper from '../utils/responseHelper.js';

/**
 * Rate limiter middleware
 * Limits requests per IP to prevent abuse
 */
export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, 
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    ResponseHelper.error(res, 'Too many requests, please try again later.', 429);
  },
});

export const messageLimiter = rateLimit({
  windowMs: 60 * 1000, 
  max: 100, 
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    ResponseHelper.error(res, 'Message rate limit exceeded. Max 100 messages per minute.', 429);
  },
});

export default { rateLimiter, messageLimiter };
