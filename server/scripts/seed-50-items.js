const mysql = require("mysql2/promise");
const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, "..", ".env"),
});

const items = [
  // 1
  {
    title: "Black Dell Laptop",
    type: "LOST",
    category: "Electronics",
    location: "SJT",
    specific: "SJT 4th Floor - Lab 412",
    description: "Black Dell laptop with a silver VIT sticker. Left near the last bench after a lab session. SEED50",
    date: "2026-09-05",
    time: "03:30 PM",
    notes: "Silver VIT sticker near the keyboard"
  },

  // 2
  {
    title: "Dell USB-C Power Adapter",
    type: "FOUND",
    category: "Electronics",
    location: "SJT",
    specific: "SJT 4th Floor - Near Lab 412",
    description: "Dell USB-C power adapter found near the laboratory entrance. SEED50",
    date: "2026-09-05",
    time: "04:15 PM",
    notes: "Dell logo printed on adapter"
  },

  // 3
  {
    title: "Blue Student ID Card",
    type: "FOUND",
    category: "ID Cards",
    location: "TT",
    specific: "TT Ground Floor - Main Corridor",
    description: "Student ID card found near the main corridor of TT building. SEED50",
    date: "2026-09-04",
    time: "11:20 AM",
    notes: "Blue card holder"
  },

  // 4
  {
    title: "Casio Scientific Calculator",
    type: "LOST",
    category: "Electronics",
    location: "TT",
    specific: "TT Room 305 - Third Row",
    description: "Casio scientific calculator misplaced during mathematics class. SEED50",
    date: "2026-09-03",
    time: "02:10 PM",
    notes: "Small blue sticker on battery cover"
  },

  // 5
  {
    title: "Black Leather Wallet",
    type: "LOST",
    category: "Wallets & Purses",
    location: "PRP",
    specific: "PRP Cafeteria Seating Area",
    description: "Black leather wallet containing cards and cash. Last seen near cafeteria seating area. SEED50",
    date: "2026-09-02",
    time: "01:15 PM",
    notes: "Small scratch on front"
  },

  // 6
  {
    title: "Green Water Bottle",
    type: "FOUND",
    category: "Water Bottles",
    location: "PRP",
    specific: "PRP Ground Floor - Waiting Area",
    description: "Green insulated water bottle found on a chair in the waiting area. SEED50",
    date: "2026-09-01",
    time: "10:40 AM",
    notes: "Black cap"
  },

  // 7
  {
    title: "Engineering Mathematics Book",
    type: "LOST",
    category: "Books",
    location: "SMV",
    specific: "SMV Library Entrance",
    description: "Engineering Mathematics textbook lost near the library entrance. SEED50",
    date: "2026-08-30",
    time: "09:30 AM",
    notes: "Name written on first page"
  },

  // 8
  {
    title: "Black Backpack",
    type: "FOUND",
    category: "Bags",
    location: "SMV",
    specific: "SMV First Floor - Staircase",
    description: "Black backpack found beside the staircase on the first floor. SEED50",
    date: "2026-08-29",
    time: "05:10 PM",
    notes: "Red zipper pull"
  },

  // 9
  {
    title: "House Keys with Blue Keychain",
    type: "LOST",
    category: "Keys",
    location: "MB",
    specific: "MB Main Entrance",
    description: "Set of keys with a blue keychain lost near the main entrance. SEED50",
    date: "2026-08-28",
    time: "08:45 AM",
    notes: "Three keys attached"
  },

  // 10
  {
    title: "USB Flash Drive 64GB",
    type: "FOUND",
    category: "Electronics",
    location: "MB",
    specific: "MB Lab 204 - Computer Desk",
    description: "64GB USB flash drive found on a computer desk. SEED50",
    date: "2026-08-27",
    time: "03:25 PM",
    notes: "Black metal body"
  },

  // 11
  {
    title: "Black Spectacles Case",
    type: "LOST",
    category: "Accessories",
    location: "MGB",
    specific: "MGB Auditorium - Row B",
    description: "Black spectacles case misplaced inside the auditorium. SEED50",
    date: "2026-08-26",
    time: "04:00 PM",
    notes: "Hard-shell rectangular case"
  },

  // 12
  {
    title: "Silver Wrist Watch",
    type: "FOUND",
    category: "Accessories",
    location: "MGB",
    specific: "MGB Ground Floor - Reception",
    description: "Silver wrist watch found near the reception area. SEED50",
    date: "2026-08-25",
    time: "12:20 PM",
    notes: "Black dial"
  },

  // 13
  {
    title: "Hostel Room Key",
    type: "LOST",
    category: "Keys",
    location: "Ladies Hostel",
    specific: "Ladies Hostel Block C - 2nd Floor Corridor",
    description: "Hostel room key lost in Ladies Hostel Block C on the second floor corridor. SEED50",
    date: "2026-08-24",
    time: "07:30 PM",
    notes: "Small yellow key tag"
  },

  // 14
  {
    title: "Pink Water Bottle",
    type: "FOUND",
    category: "Water Bottles",
    location: "Ladies Hostel",
    specific: "Ladies Hostel Block B - Common Lounge",
    description: "Pink water bottle found in Ladies Hostel Block B common lounge. SEED50",
    date: "2026-08-23",
    time: "06:15 PM",
    notes: "Sticker of a small flower"
  },

  // 15
  {
    title: "Student ID Card Holder",
    type: "LOST",
    category: "ID Cards",
    location: "Gents Hostel",
    specific: "Gents Hostel D-Block - 3rd Floor Corridor",
    description: "Student ID card holder lost in Gents Hostel D-Block third floor corridor. SEED50",
    date: "2026-08-22",
    time: "08:10 PM",
    notes: "Transparent plastic holder"
  },

  // 16
  {
    title: "Black Earphones",
    type: "FOUND",
    category: "Electronics",
    location: "Gents Hostel",
    specific: "Gents Hostel C-Block - Common Room",
    description: "Black wireless earphones found inside the common room. SEED50",
    date: "2026-08-21",
    time: "09:00 PM",
    notes: "Charging case included"
  },

  // 17
  {
    title: "Brown Leather Purse",
    type: "LOST",
    category: "Wallets & Purses",
    location: "Foodys",
    specific: "Foodys Counter #3 near Nescafe",
    description: "Brown leather purse lost near Foodys counter number 3 close to Nescafe. SEED50",
    date: "2026-08-20",
    time: "01:40 PM",
    notes: "Gold-colored zip"
  },

  // 18
  {
    title: "Blue Lunch Bag",
    type: "FOUND",
    category: "Bags",
    location: "Foodys",
    specific: "Foodys Seating Area - Table 8",
    description: "Blue lunch bag found under a table in the Foodys seating area. SEED50",
    date: "2026-08-19",
    time: "02:00 PM",
    notes: "Small white label attached"
  },

  // 19
  {
    title: "Black Notebook",
    type: "LOST",
    category: "Books",
    location: "Pathway",
    specific: "Pathway between SJT and TT near banyan tree",
    description: "Black notebook lost along the pathway between SJT and TT near the banyan tree. SEED50",
    date: "2026-08-18",
    time: "10:15 AM",
    notes: "First page contains handwritten notes"
  },

  // 20
  {
    title: "Silver Pen Set",
    type: "FOUND",
    category: "Accessories",
    location: "Pathway",
    specific: "Pathway near TT entrance bench",
    description: "Set of three silver pens found on a bench near the TT entrance. SEED50",
    date: "2026-08-17",
    time: "11:35 AM",
    notes: "Three matching pens"
  },

  // 21
  {
    title: "HP Laptop Charger",
    type: "LOST",
    category: "Electronics",
    location: "SJT",
    specific: "SJT 3rd Floor - Lab 308",
    description: "HP laptop charger left inside Lab 308 after practical class. SEED50",
    date: "2026-08-16",
    time: "04:20 PM",
    notes: "Black adapter with HP logo"
  },

  // 22
  {
    title: "Red Backpack",
    type: "FOUND",
    category: "Bags",
    location: "TT",
    specific: "TT Second Floor - Corridor near Room 215",
    description: "Red backpack found near the corridor outside Room 215. SEED50",
    date: "2026-08-15",
    time: "05:00 PM",
    notes: "Two front pockets"
  },

  // 23
  {
    title: "Aadhar Document Folder",
    type: "LOST",
    category: "Documents",
    location: "PRP",
    specific: "PRP Administrative Block Reception",
    description: "Document folder containing personal academic documents misplaced near reception. SEED50",
    date: "2026-08-14",
    time: "12:30 PM",
    notes: "Blue plastic folder"
  },

  // 24
  {
    title: "Black Umbrella",
    type: "FOUND",
    category: "Accessories",
    location: "SMV",
    specific: "SMV Main Entrance Umbrella Stand",
    description: "Black umbrella found in the umbrella stand near the main entrance. SEED50",
    date: "2026-08-13",
    time: "03:15 PM",
    notes: "Curved wooden handle"
  },

  // 25
  {
    title: "Wireless Mouse",
    type: "LOST",
    category: "Electronics",
    location: "MB",
    specific: "MB Computer Lab 105",
    description: "Wireless mouse misplaced inside Computer Lab 105. SEED50",
    date: "2026-08-12",
    time: "02:45 PM",
    notes: "Grey wireless mouse"
  },

  // 26
  {
    title: "Blue File Folder",
    type: "FOUND",
    category: "Documents",
    location: "MGB",
    specific: "MGB Second Floor - Seminar Hall",
    description: "Blue file folder found near the seminar hall entrance. SEED50",
    date: "2026-08-11",
    time: "11:10 AM",
    notes: "Contains printed academic papers"
  },

  // 27
  {
    title: "Black Wallet",
    type: "LOST",
    category: "Wallets & Purses",
    location: "Ladies Hostel",
    specific: "Ladies Hostel Block A - Dining Area",
    description: "Black wallet lost in the Ladies Hostel Block A dining area. SEED50",
    date: "2026-08-10",
    time: "08:00 PM",
    notes: "Small metal logo"
  },

  // 28
  {
    title: "White Sneakers",
    type: "FOUND",
    category: "Accessories",
    location: "Gents Hostel",
    specific: "Gents Hostel B-Block - Ground Floor",
    description: "Pair of white sneakers found near the Gents Hostel B-Block ground floor. SEED50",
    date: "2026-08-09",
    time: "07:00 PM",
    notes: "Black stripe on sides"
  },

  // 29
  {
    title: "Steel Water Bottle",
    type: "LOST",
    category: "Water Bottles",
    location: "Foodys",
    specific: "Foodys near Juice Counter",
    description: "Steel water bottle misplaced near the Foodys juice counter. SEED50",
    date: "2026-08-08",
    time: "01:00 PM",
    notes: "Matte silver finish"
  },

  // 30
  {
    title: "Bluetooth Earbuds",
    type: "FOUND",
    category: "Electronics",
    location: "Pathway",
    specific: "Pathway between PRP and SMV near lamp post",
    description: "Wireless Bluetooth earbuds found near the pathway lamp post. SEED50",
    date: "2026-08-07",
    time: "09:45 AM",
    notes: "White charging case"
  },

  // 31
  {
    title: "Programming Textbook",
    type: "LOST",
    category: "Books",
    location: "SJT",
    specific: "SJT Library - Reading Table 12",
    description: "Programming textbook left on Reading Table 12. SEED50",
    date: "2026-08-06",
    time: "06:00 PM",
    notes: "Name written on inside cover"
  },

  // 32
  {
    title: "Red Calculator",
    type: "FOUND",
    category: "Electronics",
    location: "TT",
    specific: "TT Room 210 - Teacher Desk Area",
    description: "Red scientific calculator found near the teacher desk. SEED50",
    date: "2026-08-05",
    time: "01:30 PM",
    notes: "Red protective cover"
  },

  // 33
  {
    title: "College ID Card",
    type: "LOST",
    category: "ID Cards",
    location: "PRP",
    specific: "PRP Main Gate - Security Queue",
    description: "College ID card lost near the PRP main gate security queue. SEED50",
    date: "2026-08-04",
    time: "08:50 AM",
    notes: "Blue card holder"
  },

  // 34
  {
    title: "Black Sling Bag",
    type: "FOUND",
    category: "Bags",
    location: "SMV",
    specific: "SMV Ground Floor - Waiting Hall",
    description: "Black sling bag found in the SMV waiting hall. SEED50",
    date: "2026-08-03",
    time: "04:40 PM",
    notes: "Small silver buckle"
  },

  // 35
  {
    title: "Car Keys",
    type: "LOST",
    category: "Keys",
    location: "MB",
    specific: "MB Parking Entrance",
    description: "Car keys lost near the MB parking entrance. SEED50",
    date: "2026-08-02",
    time: "09:20 AM",
    notes: "Two keys with black remote"
  },

  // 36
  {
    title: "Grey Notebook",
    type: "FOUND",
    category: "Books",
    location: "MGB",
    specific: "MGB Classroom 202",
    description: "Grey notebook found inside Classroom 202. SEED50",
    date: "2026-08-01",
    time: "03:00 PM",
    notes: "Graph paper pages"
  },

  // 37
  {
    title: "Hostel Access Card",
    type: "LOST",
    category: "ID Cards",
    location: "Ladies Hostel",
    specific: "Ladies Hostel Block D - Lift Lobby",
    description: "Hostel access card lost near the lift lobby in Block D. SEED50",
    date: "2026-07-31",
    time: "06:45 PM",
    notes: "White card with blue strip"
  },

  // 38
  {
    title: "Black Headphones",
    type: "FOUND",
    category: "Electronics",
    location: "Gents Hostel",
    specific: "Gents Hostel D-Block - Study Room",
    description: "Black over-ear headphones found inside the study room. SEED50",
    date: "2026-07-30",
    time: "08:30 PM",
    notes: "Foldable design"
  },

  // 39
  {
    title: "Green File",
    type: "LOST",
    category: "Documents",
    location: "Foodys",
    specific: "Foodys Counter #1 near billing queue",
    description: "Green document file lost near the Foodys billing queue. SEED50",
    date: "2026-07-29",
    time: "12:50 PM",
    notes: "Green plastic cover"
  },

  // 40
  {
    title: "Black Cap",
    type: "FOUND",
    category: "Accessories",
    location: "Pathway",
    specific: "Pathway near SJT main entrance",
    description: "Black cap found beside the pathway near SJT main entrance. SEED50",
    date: "2026-07-28",
    time: "05:30 PM",
    notes: "Small white logo"
  },

  // 41
  {
    title: "iPad Tablet",
    type: "LOST",
    category: "Electronics",
    location: "SJT",
    specific: "SJT Seminar Hall - Seat 24",
    description: "Tablet misplaced in the SJT seminar hall on seat 24. SEED50",
    date: "2026-07-27",
    time: "02:20 PM",
    notes: "Grey protective cover"
  },

  // 42
  {
    title: "Blue Pencil Case",
    type: "FOUND",
    category: "Accessories",
    location: "TT",
    specific: "TT Lab 402 - Back Row",
    description: "Blue pencil case found on a laboratory desk. SEED50",
    date: "2026-07-26",
    time: "04:15 PM",
    notes: "Contains several pens"
  },

  // 43
  {
    title: "Brown Notebook",
    type: "LOST",
    category: "Books",
    location: "PRP",
    specific: "PRP Library - Reading Zone B",
    description: "Brown notebook lost in PRP library reading zone B. SEED50",
    date: "2026-07-25",
    time: "11:45 AM",
    notes: "Elastic band around cover"
  },

  // 44
  {
    title: "Travel Backpack",
    type: "FOUND",
    category: "Bags",
    location: "SMV",
    specific: "SMV Main Gate - Security Area",
    description: "Travel backpack found near the SMV security area. SEED50",
    date: "2026-07-24",
    time: "07:20 PM",
    notes: "Large black backpack"
  },

  // 45
  {
    title: "Charging Cable",
    type: "LOST",
    category: "Electronics",
    location: "MB",
    specific: "MB Classroom 310",
    description: "USB-C charging cable lost inside Classroom 310. SEED50",
    date: "2026-07-23",
    time: "03:30 PM",
    notes: "White braided cable"
  },

  // 46
  {
    title: "ID Card Lanyard",
    type: "FOUND",
    category: "ID Cards",
    location: "MGB",
    specific: "MGB Auditorium Entrance",
    description: "ID card lanyard found near the auditorium entrance. SEED50",
    date: "2026-07-22",
    time: "10:30 AM",
    notes: "Maroon lanyard"
  },

  // 47
  {
    title: "Room Key with Red Tag",
    type: "LOST",
    category: "Keys",
    location: "Ladies Hostel",
    specific: "Ladies Hostel Block C - Common Staircase",
    description: "Room key with red tag lost near the common staircase. SEED50",
    date: "2026-07-21",
    time: "09:15 PM",
    notes: "Red rectangular key tag"
  },

  // 48
  {
    title: "Sports Water Bottle",
    type: "FOUND",
    category: "Water Bottles",
    location: "Gents Hostel",
    specific: "Gents Hostel A-Block - Recreation Room",
    description: "Sports water bottle found inside the recreation room. SEED50",
    date: "2026-07-20",
    time: "06:30 PM",
    notes: "Blue and black bottle"
  },

  // 49
  {
    title: "Black Document Folder",
    type: "LOST",
    category: "Documents",
    location: "Foodys",
    specific: "Foodys Seating Area near Table 15",
    description: "Black document folder lost near Table 15 in Foodys. SEED50",
    date: "2026-07-19",
    time: "01:25 PM",
    notes: "Zip-lock folder"
  },

  // 50
  {
    title: "Silver Keychain",
    type: "FOUND",
    category: "Keys",
    location: "Pathway",
    specific: "Pathway between TT and PRP near seating bench",
    description: "Silver keychain found near a pathway seating bench. SEED50",
    date: "2026-07-18",
    time: "04:50 PM",
    notes: "Round metal keychain"
  }
];

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT || 3306),
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME || "vit_lost_found",
  });

  console.log("\n========================================");
  console.log(" Campus Lost & Found - Seed 50 Items");
  console.log("========================================\n");

  // Get active users to use as reporters
  const [users] = await connection.execute(`
    SELECT id
    FROM users
    WHERE is_active = 1
    LIMIT 5
  `);

  if (users.length === 0) {
    throw new Error("No active users found. Create/login at least one user first.");
  }

  // Load categories
  const [categories] = await connection.execute(`
    SELECT id, name FROM categories
  `);

  // Load locations
  const [locations] = await connection.execute(`
    SELECT id, name FROM locations
  `);
  const categoryMap = {};

categories.forEach(row => {
  categoryMap[row.name.trim().toLowerCase()] = row.id;
});

// Allow our seed data's short names to match your actual DB names
const categoryAliases = {
  "electronics": "electronics & gadgets",
  "wallets & purses": "wallets & purses",
  "id cards": "id cards & access badges",
  "keys": "keys & keychains",
  "books": "books & stationery",
  "water bottles": "bottles & flasks",
  "bags": "bags & backpacks",
  "documents": "documents & files",
  "accessories": "clothing & accessories",
  "others": "others & miscellaneous"
};

const locationMap = {};

locations.forEach(row => {
  locationMap[row.name.trim().toLowerCase()] = row.id;
});

// Allow short campus names used in seed data
const locationAliases = {
  "sjt": "silver jubilee tower (sjt)",
  "tt": "technology tower (tt)",
  "prp": "periyar evr central library",
  "smv": "m. visvesvaraya block (smv)",
  "mb": "main building (mb)",
  "mgb": "gd naidu block (gdn)",
  "ladies hostel": "women's hostel block e",
  "gents hostel": "men's hostel block d",
  "foodys": "foodys & gazebo courtyard",
  "pathway": "outdoor sports stadium & gym"
};


  

  let inserted = 0;
  let skipped = 0;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    // Prevent duplicate insertion if script is run again
    const [existing] = await connection.execute(
      `SELECT id FROM items WHERE title = ? AND description LIKE '%SEED50%' LIMIT 1`,
      [item.title]
    );

    if (existing.length > 0) {
      skipped++;
      continue;
    }

    const categoryKey =
  categoryAliases[item.category.toLowerCase()] ||
  item.category.toLowerCase();

const locationKey =
  locationAliases[item.location.toLowerCase()] ||
  item.location.toLowerCase();

const categoryId = categoryMap[categoryKey];
const locationId = locationMap[locationKey];
    if (!categoryId) {
      throw new Error(
        `Category not found: "${item.category}". Check your categories table.`
      );
    }

    if (!locationId) {
      throw new Error(
        `Location not found: "${item.location}". Check your locations table.`
      );
    }

    const reporterId = users[i % users.length].id;

    await connection.execute(
      `
      INSERT INTO items
      (
        title,
        item_type,
        category_id,
        location_id,
        specific_location,
        description,
        event_date,
        event_time,
        status,
        identifying_notes,
        reporter_id
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?)
      `,
      [
        item.title,
        item.type,
        categoryId,
        locationId,
        item.specific,
        item.description,
        item.date,
        item.time,
        item.notes,
        reporterId
      ]
    );

    inserted++;
  }

  const [countResult] = await connection.execute(
    `SELECT COUNT(*) AS total FROM items`
  );

  console.log(`Inserted : ${inserted}`);
  console.log(`Skipped  : ${skipped}`);
  console.log(`Total items in database : ${countResult[0].total}`);

  console.log("\nSeed completed successfully! ✅\n");

  await connection.end();
}

main().catch(error => {
  console.error("\n❌ Seed failed:");
  console.error(error.message);
  process.exit(1);
});