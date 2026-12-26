const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // 30 requests per IP
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP address. Please try again in 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 10, // 10 OTP requests
  message: {
    success: false,
    message: 'Too many OTP requests. Please wait 10 minutes before requesting a new verification code.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Limits guesses per account, not just per IP: a 6-digit code must not be guessable.
const otpAttemptLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // Same as the code lifetime
  max: 5,
  keyGenerator: (req) => `${req.path}:${String(req.body?.email || '').trim().toLowerCase()}`,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: 'Too many incorrect attempts. Please wait 10 minutes and request a new code.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: {
    success: false,
    message: 'Too many requests dispatched to the campus portal. Please slow down.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { authLimiter, otpLimiter, otpAttemptLimiter, apiLimiter };
