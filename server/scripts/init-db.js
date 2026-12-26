const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function initDatabase() {
  console.log('====================================================');
  console.log('  VIT Campus Lost & Found Portal - Database Setup');
  console.log('====================================================');

  const config = {
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT, 10) || 3306,
    user: process.env.DATABASE_USER || 'root',
    password: process.env.DATABASE_PASSWORD || '',
    multipleStatements: true,
  };

  console.log(`Connecting to MySQL at ${config.host}:${config.port} as user "${config.user}"...`);

  let connection;
  try {
    connection = await mysql.createConnection(config);
    console.log('Connected to MySQL server successfully!');
  } catch (err) {
    console.error('\n[DATABASE CONNECTION ERROR]');
    console.error('Could not connect to MySQL server. Please verify:');
    console.error('1. MySQL server is running (e.g. MySQL 8.0 Windows Service or XAMPP).');
    console.error(`2. Check credentials in "server/.env": host=${config.host}, port=${config.port}, user=${config.user}.`);
    console.error(`3. Error details: ${err.message}\n`);
    process.exit(1);
  }

  try {
    const schemaPath = path.join(__dirname, '..', '..', 'database', 'schema.sql');
    const seedPath = path.join(__dirname, '..', '..', 'database', 'seed.sql');

    console.log('\n[1/2] Executing database schema (schema.sql)...');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await connection.query(schemaSql);
    console.log('Tables, foreign keys, and indexes created successfully!');

    console.log('\n[2/2] Seeding initial campus demo records (seed.sql)...');
    const seedSql = fs.readFileSync(seedPath, 'utf8');
    await connection.query(seedSql);
    console.log('Seed records inserted successfully!');

    // Ensure sample upload images directory exists
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Create placeholder SVG images if not already present
    const sampleImages = [
      'sample-laptop.svg',
      'sample-charger.svg',
      'sample-wallet.svg',
      'sample-idcard.svg',
      'sample-calculator.svg',
      'sample-bottle.svg',
      'sample-watch.svg'
    ];

    const minimalSvg = `<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#1e293b"/>
      <text x="50%" y="50%" font-family="sans-serif" font-size="20" fill="#94a3b8" text-anchor="middle" dominant-baseline="middle">VIT Lost &amp; Found Item</text>
    </svg>`;

    for (const imgName of sampleImages) {
      const imgPath = path.join(uploadsDir, imgName);
      if (!fs.existsSync(imgPath)) {
        fs.writeFileSync(imgPath, minimalSvg, 'utf8');
      }
    }

    console.log('\n====================================================');
    console.log('  Database setup complete!');
    console.log('====================================================');
    console.log('\nDemo Accounts (All use password: "Password@123"):');
    console.log('1. Student 1: 21bce1001@vitstudent.ac.in (Aarav Sharma - SCOPE)');
    console.log('2. Student 2: 22bce2045@vitstudent.ac.in (Sneha Patel - SCOPE)');
    console.log('3. Faculty:   rajesh.kumar@vit.ac.in    (Dr. Rajesh Kumar - SENSE)');
    console.log('4. Security:  security.ramesh@vit.ac.in (Officer Ramesh - Main Gate)');
    console.log('5. Admin:     admin.portal@vit.ac.in    (VIT Central Admin)');
    console.log('====================================================\n');
  } catch (err) {
    console.error('\n[SCHEMA / SEED EXECUTION ERROR]', err);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDatabase();
