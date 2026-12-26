const bcrypt = require('bcryptjs');
const { randomInt } = require('crypto');
const pool = require('../config/db');
const { signToken } = require('../config/jwt');
const { sendOtpEmail } = require('../services/emailService');
const { logAudit } = require('../services/auditService');
const { validateRegistrationInput, validateLoginInput } = require('../validators/authValidator');

/**
 * Helper to issue signed JWT token
 */
function generateToken(user) {
  return signToken({
    id: user.id,
    email: user.email,
    role: user.role,
    vit_id: user.vit_id
  });
}

/**
 * Codes are echoed in the response only for local development without SMTP.
 * Anywhere else that would let anyone reset any account's password.
 */
const exposeDevOtp = () =>
  process.env.NODE_ENV === 'development' && !process.env.EMAIL_HOST;

const generateOtp = () => randomInt(100000, 1000000).toString();

/**
 * Step 1: Request Registration OTP
 */
async function requestRegistrationOtp(req, res) {
  try {
    const validation = validateRegistrationInput(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0],
        errors: validation.errors
      });
    }

    const { email, vit_id } = req.body;
    const cleanEmail = email.trim().toLowerCase();
    const cleanVitId = vit_id.trim().toUpperCase();

    // Check duplicate email
    const [existingUsers] = await pool.query(
      'SELECT id, email, vit_id FROM users WHERE email = ? OR vit_id = ? LIMIT 1',
      [cleanEmail, cleanVitId]
    );

    if (existingUsers.length > 0) {
      const match = existingUsers[0];
      if (match.email.toLowerCase() === cleanEmail) {
        return res.status(409).json({
          success: false,
          message: 'An account with this VIT institutional email is already registered.'
        });
      }
      return res.status(409).json({
        success: false,
        message: 'An account with this Registration/Employee ID already exists.'
      });
    }

    // Generate random 6-digit numeric OTP
    const otpCode = generateOtp();

    // Invalidate prior unused OTPs for this email
    await pool.query(
      'UPDATE otp_verifications SET is_consumed = 1 WHERE email = ? AND purpose = ?',
      [cleanEmail, 'REGISTRATION']
    );

    // Save OTP expiring in 10 minutes
    await pool.query(
      `INSERT INTO otp_verifications (email, otp_code, purpose, expires_at)
       VALUES (?, ?, 'REGISTRATION', DATE_ADD(NOW(), INTERVAL 10 MINUTE))`,
      [cleanEmail, otpCode]
    );

    // Dispatch institutional email
    await sendOtpEmail(cleanEmail, otpCode, 'REGISTRATION');

    return res.status(200).json({
      success: true,
      message: `A 6-digit verification code has been dispatched to ${cleanEmail}. Valid for 10 minutes.`,
      email: cleanEmail,
      ...(exposeDevOtp() ? { devOtp: otpCode } : {})
    });
  } catch (error) {
    console.error('[Registration OTP Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to process verification code request. Please try again.'
    });
  }
}

/**
 * Step 2: Verify OTP and Create Account
 */
async function verifyOtpAndRegister(req, res) {
  try {
    const { email, otp, full_name, password, role, vit_id, department, year_or_category, phone } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and verification code are required.'
      });
    }

    // The browser sends the whole form again at this step, so check it again.
    // Trusting it would let a student switch their role to ADMIN here.
    const validation = validateRegistrationInput(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0],
        errors: validation.errors
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = otp.trim();

    // Check OTP record in database
    const [otpRows] = await pool.query(
      `SELECT id, otp_code, expires_at, is_consumed 
       FROM otp_verifications 
       WHERE email = ? AND purpose = 'REGISTRATION' AND is_consumed = 0
       ORDER BY created_at DESC LIMIT 1`,
      [cleanEmail]
    );

    if (otpRows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active verification code found for this email. Please request a new one.'
      });
    }

    const activeOtp = otpRows[0];

    // Check expiration
    if (new Date() > new Date(activeOtp.expires_at)) {
      return res.status(400).json({
        success: false,
        message: 'The verification code has expired. Please request a fresh OTP.'
      });
    }

    // Check code match
    if (activeOtp.otp_code !== cleanOtp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code. Please check the code sent to your VIT email.'
      });
    }

    // Resolve role ID
    const [roleRows] = await pool.query('SELECT id, name FROM roles WHERE name = ? LIMIT 1', [role]);
    if (roleRows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Selected role is not recognized by the institution.'
      });
    }
    const roleId = roleRows[0].id;

    // Hash password with bcrypt
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Security staff can see every claim and claimant, so an admin must
    // activate their account before it can be used.
    const needsApproval = roleRows[0].name === 'SECURITY_STAFF';

    // Insert user into database
    const [insertResult] = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role_id, vit_id, department, year_or_category, phone, is_active, is_verified)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        full_name.trim(),
        cleanEmail,
        passwordHash,
        roleId,
        vit_id.trim().toUpperCase(),
        department.trim(),
        year_or_category ? year_or_category.trim() : null,
        phone ? phone.trim() : null,
        needsApproval ? 0 : 1
      ]
    );

    const newUserId = insertResult.insertId;

    // Mark OTP consumed
    await pool.query('UPDATE otp_verifications SET is_consumed = 1 WHERE id = ?', [activeOtp.id]);

    // Construct user object
    const createdUser = {
      id: newUserId,
      full_name: full_name.trim(),
      email: cleanEmail,
      role: roleRows[0].name,
      vit_id: vit_id.trim().toUpperCase(),
      department: department.trim(),
      year_or_category: year_or_category ? year_or_category.trim() : null
    };

    // Log registration audit
    await logAudit({
      userId: newUserId,
      action: 'USER_REGISTER',
      entityType: 'USER',
      entityId: newUserId,
      req,
      details: `Registered as ${createdUser.role} (${createdUser.vit_id})`
    });

    if (needsApproval) {
      return res.status(201).json({
        success: true,
        pendingApproval: true,
        message: 'Email verified. An administrator must activate your security staff account before you can sign in.'
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Account created and verified successfully!',
      token: generateToken(createdUser),
      user: createdUser
    });
  } catch (error) {
    console.error('[Register Error]:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'An account with this email or registration ID is already registered.'
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Failed to create user account. Please try again.'
    });
  }
}

/**
 * Institutional Login
 */
async function login(req, res) {
  try {
    const validation = validateLoginInput(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0],
        errors: validation.errors
      });
    }

    const { email, password } = req.body;
    const cleanEmail = email.trim().toLowerCase();

    // Query user with role
    const [users] = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.password_hash, u.vit_id, u.department, 
              u.year_or_category, u.is_active, u.is_verified, r.name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.email = ? LIMIT 1`,
      [cleanEmail]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your VIT email and password.'
      });
    }

    const user = users[0];

    // Check password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your VIT email and password.'
      });
    }

    // Check account status
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'This account has been not active. Please contact an administrator.'
      });
    }

    // Issue JWT token
    const token = generateToken(user);

    // Audit log
    await logAudit({
      userId: user.id,
      action: 'USER_LOGIN',
      entityType: 'USER',
      entityId: user.id,
      req,
      details: `Successful login as ${user.role}`
    });

    return res.status(200).json({
      success: true,
      message: 'Authentication successful',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        vit_id: user.vit_id,
        department: user.department,
        year_or_category: user.year_or_category
      }
    });
  } catch (error) {
    console.error('[Login Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'An error occurred during authentication.'
    });
  }
}

/**
 * Request Password Reset OTP
 */
async function requestPasswordResetOtp(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'VIT email address is required.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const [users] = await pool.query('SELECT id, is_active FROM users WHERE email = ? LIMIT 1', [cleanEmail]);
    if (users.length === 0) {
      // Return ambiguous message for privacy
      return res.status(200).json({
        success: true,
        message: 'If an account exists with this email, a reset code has been sent.'
      });
    }

    const otpCode = generateOtp();

    await pool.query(
      'UPDATE otp_verifications SET is_consumed = 1 WHERE email = ? AND purpose = ?',
      [cleanEmail, 'PASSWORD_RESET']
    );

    await pool.query(
      `INSERT INTO otp_verifications (email, otp_code, purpose, expires_at)
       VALUES (?, ?, 'PASSWORD_RESET', DATE_ADD(NOW(), INTERVAL 10 MINUTE))`,
      [cleanEmail, otpCode]
    );

    await sendOtpEmail(cleanEmail, otpCode, 'PASSWORD_RESET');

    return res.status(200).json({
      success: true,
      message: 'If an account exists with this email, a reset code has been sent.',
      ...(exposeDevOtp() ? { devOtp: otpCode } : {})
    });
  } catch (error) {
    console.error('[Forgot Password Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to process password reset request.'
    });
  }
}

/**
 * Verify OTP and Set New Password
 */
async function verifyOtpAndResetPassword(req, res) {
  try {
    const { email, otp, new_password, confirm_password } = req.body;

    if (!email || !otp || !new_password) {
      return res.status(400).json({
        success: false,
        message: 'Email, verification code, and new password are required.'
      });
    }

    if (new_password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.'
      });
    }

    if (confirm_password && new_password !== confirm_password) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = otp.trim();

    const [otpRows] = await pool.query(
      `SELECT id, otp_code, expires_at 
       FROM otp_verifications 
       WHERE email = ? AND purpose = 'PASSWORD_RESET' AND is_consumed = 0
       ORDER BY created_at DESC LIMIT 1`,
      [cleanEmail]
    );

    if (otpRows.length === 0 || new Date() > new Date(otpRows[0].expires_at)) {
      return res.status(400).json({
        success: false,
        message: 'Reset code is invalid or has expired.'
      });
    }

    if (otpRows[0].otp_code !== cleanOtp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code.'
      });
    }

    const newHash = await bcrypt.hash(new_password, 10);
    await pool.query('UPDATE users SET password_hash = ? WHERE email = ?', [newHash, cleanEmail]);
    await pool.query('UPDATE otp_verifications SET is_consumed = 1 WHERE id = ?', [otpRows[0].id]);

    await logAudit({
      action: 'PASSWORD_RESET',
      entityType: 'USER',
      req,
      details: `Password reset successfully for ${cleanEmail}`
    });

    return res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. You can now log in.'
    });
  } catch (error) {
    console.error('[Reset Password Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to reset password.'
    });
  }
}

/**
 * Get current authenticated user profile
 */
async function getMe(req, res) {
  try {
    return res.status(200).json({
      success: true,
      user: req.user
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile'
    });
  }
}

module.exports = {
  requestRegistrationOtp,
  verifyOtpAndRegister,
  login,
  requestPasswordResetOtp,
  verifyOtpAndResetPassword,
  getMe
};
