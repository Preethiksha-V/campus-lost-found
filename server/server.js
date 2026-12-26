const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const app = require('./app');
const pool = require('./config/db');

const PORT = parseInt(process.env.PORT, 10) || 5000;

async function startServer() {
  try {
    // Check database connection before binding port
    const connection = await pool.getConnection();
    connection.release();

    app.listen(PORT, () => {
      console.log('======================================================');
      console.log('  VIT Campus Lost & Found Portal - REST API Server');
      console.log('======================================================');
      console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`  Server URL:  http://localhost:${PORT}`);
      console.log(`  Health Check: http://localhost:${PORT}/api/health`);
      console.log(`  Database:    ${process.env.DATABASE_NAME || 'vit_lost_found'} on ${process.env.DATABASE_HOST || 'localhost'}:${process.env.DATABASE_PORT || 3306}`);
      console.log('======================================================');
    });
  } catch (err) {
    console.error('CRITICAL: Server failed to connect to MySQL database:', err.message);
    console.error('Please make sure MySQL is running and run "npm run db:init".');
    process.exit(1);
  }
}

startServer();
