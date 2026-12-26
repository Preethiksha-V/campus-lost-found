const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const pool = mysql.createPool({
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT, 10) || 3306,
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || '',
  database: process.env.DATABASE_NAME || 'vit_lost_found',
  waitForConnections: true,
  connectionLimit: 15,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  timezone: '+05:30' // Indian Standard Time for VIT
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
