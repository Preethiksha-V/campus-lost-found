const mysql = require('mysql2/promise');
const dbOptions = require('./dbOptions');

const pool = mysql.createPool({
  ...dbOptions,
  database: process.env.DATABASE_NAME || 'vit_lost_found',
  waitForConnections: true,
  connectionLimit: 15,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  timezone: '+05:30' // Indian Standard Time for VIT
});

// Keep MySQL's NOW() in the same time zone the driver assumes above. Without
// this, on a server not set to IST, every new verification code looks expired.
pool.on('connection', (connection) => {
  connection.query("SET time_zone = '+05:30'");
});

// Test connection on startup
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log(`[MySQL] Successfully connected to database "${process.env.DATABASE_NAME || 'vit_lost_found'}"`);
    connection.release();
  } catch (err) {
    console.error('[MySQL] Database connection pool failed:', err.message);
  }
})();

module.exports = pool;
