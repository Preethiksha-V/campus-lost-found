const jwt = require('jsonwebtoken');

const secret = process.env.JWT_SECRET;

// Refuse to start with a missing or placeholder secret: anyone who knows it
// can sign a token for any account, including admins.
if (!secret || secret.length < 32 || secret.startsWith('replace_')) {
  throw new Error(
    'Set JWT_SECRET in server/.env to a random value of at least 32 characters. ' +
    'Generate one with: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"'
  );
}

const signToken = (payload) =>
  jwt.sign(payload, secret, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const verifyJwt = (token) => jwt.verify(token, secret);

module.exports = { signToken, verifyJwt };
