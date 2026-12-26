const { verifyJwt } = require('../config/jwt');
const pool = require('../config/db');

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is missing or malformed'
      });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = verifyJwt(token);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Session has expired or token is invalid. Please log in again.'
      });
    }

    // Fetch live user from database to verify active status and role
    const [rows] = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.vit_id, u.department, u.year_or_category, 
              u.is_active, u.is_verified, r.name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.id = ? LIMIT 1`,
      [decoded.id]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'User associated with this token no longer exists.'
      });
    }

    const user = rows[0];
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact campus administration.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('[Auth Middleware Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during authentication'
    });
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = verifyJwt(token);
      const [rows] = await pool.query(
        `SELECT u.id, u.full_name, u.email, u.vit_id, u.department, r.name AS role
         FROM users u
         JOIN roles r ON u.role_id = r.id
         WHERE u.id = ? AND u.is_active = 1 LIMIT 1`,
        [decoded.id]
      );
      if (rows.length > 0) {
        req.user = rows[0];
      }
    }
    next();
  } catch (err) {
    // If token is invalid in optionalAuth, just proceed without req.user
    next();
  }
};

module.exports = { verifyToken, optionalAuth };
