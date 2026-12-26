const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');
const { authLimiter, otpLimiter, otpAttemptLimiter } = require('../middleware/rateLimiter');

// Step 1: Request OTP for VIT registration
router.post('/register-request', otpLimiter, authController.requestRegistrationOtp);

// Step 2: Verify OTP and create user
router.post('/register-verify', authLimiter, otpAttemptLimiter, authController.verifyOtpAndRegister);

// Login
router.post('/login', authLimiter, authController.login);

// Forgot Password
router.post('/forgot-password', otpLimiter, authController.requestPasswordResetOtp);

// Reset Password
router.post('/reset-password', authLimiter, otpAttemptLimiter, authController.verifyOtpAndResetPassword);

// Get current user profile
router.get('/me', verifyToken, authController.getMe);

module.exports = router;
