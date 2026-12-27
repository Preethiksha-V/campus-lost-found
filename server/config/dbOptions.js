const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const host = process.env.DATABASE_HOST || 'localhost';
const isLocal = ['localhost', '127.0.0.1', '::1'].includes(host);

module.exports = {
  host,
  port: parseInt(process.env.DATABASE_PORT, 10) || 3306,
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || '',
  // MySQL 8's default login needs the server's public key when TLS is off.
  // Accepting it is safe on this machine; over a network, use TLS instead.
  ...(isLocal ? { allowPublicKeyRetrieval: true } : {})
};
