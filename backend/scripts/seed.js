/**
 * Seeds BetLink MySQL with demo users and Ethiopian rental listings.
 *
 * DESTRUCTIVE: truncates existing BetLink tables before inserting demo rows.
 *
 * Required confirmation (either works):
 *   CONFIRM_SEED=YES npm run seed
 *   npm run seed -- --confirm-seed
 *
 * Demo password for all seeded users: Password123!
 */
const path = require("path");
const bcrypt = require("bcryptjs");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const mysql = require("mysql2/promise");

function seedConfirmed() {
  const args = process.argv.slice(2);
  return (
    process.env.CONFIRM_SEED === "YES" ||
    args.includes("--confirm-seed")
  );
}

async function main() {
  if (process.env.NODE_ENV === "production") {
    console.error("Seed aborted: refuse to run while NODE_ENV=production.");
    console.error("Production databases must remain empty-by-default.");
    process.exit(1);
  }

  if (!seedConfirmed()) {
    console.error("Seed aborted to protect existing data.");
    console.error("This script TRUNCATES BetLink tables before inserting demo rows.");
    console.error("If you really want to wipe and reseed, run:");
    console.error("  CONFIRM_SEED=YES npm run seed");
    console.error("or:");
    console.error("  npm run seed -- --confirm-seed");
    process.exit(1);
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "betlink",
    multipleStatements: true
  });

  console.log("Connected. CONFIRM_SEED accepted — wiping and seeding BetLink data...");

  const passwordHash = await bcrypt.hash("Password123!", 10);

  await connection.query("SET FOREIGN_KEY_CHECKS = 0");
  await connection.query("TRUNCATE TABLE messages");
  await connection.query("TRUNCATE TABLE conversations");
  await connection.query("TRUNCATE TABLE rental_requests");
  await connection.query("TRUNCATE TABLE favorites");
  await connection.query("TRUNCATE TABLE property_amenities");
  await connection.query("TRUNCATE TABLE property_images");
  await connection.query("TRUNCATE TABLE properties");
  await connection.query("TRUNCATE TABLE contact_messages");
  await connection.query("TRUNCATE TABLE users");
  await connection.query("SET FOREIGN_KEY_CHECKS = 1");

  const users = [
    ["Admin User", "admin@betlink.local", "+251 900 000 001", 1],
    ["Hanna Bekele", "hanna@example.com", "+251 911 234 567", 0],
    ["Daniel Tesfaye", "daniel@example.com", "+251 922 345 678", 0],
    ["Sara Alemu", "sara@example.com", "+251 933 456 789", 0],
    ["Yonas Kebede", "yonas@example.com", "+251 944 567 890", 0]
  ];

  for (const [name, email, phone, isAdmin] of users) {
    await connection.execute(
      `INSERT INTO users (name, email, phone, password_hash, is_admin)
       VALUES (?, ?, ?, ?, ?)`,
      [name, email, phone, passwordHash, isAdmin]
    );
  }

  const [userRows] = await connection.query(
    "SELECT id, email FROM users ORDER BY id ASC"
  );
  const byEmail = {};
  userRows.forEach((row) => {
    byEmail[row.email] = row.id;
  });

  const properties = [
    {
      owner: "hanna@example.com",
      title: "Modern 2-Bedroom Apartment",
      location: "Bole, Addis Ababa",
      city: "addis-ababa",
      rent: 15000,
      type: "apartment",
      bedrooms: 2,
      bathrooms: 2,
      area: 100,
      description:
        "Bright and well-finished two-bedroom apartment in Bole. Open living area, modern kitchen, secure building access, and easy reach to cafes, shops, and transport.",
      status: "active",
      featured: 1,
      images: ["living-room.jpg", "glass-with-lights.jpg", "outside.jpg", "one-story.jpg"],
      amenities: ["Parking", "Wi-Fi ready", "Balcony", "Security", "Water tank", "Elevator"]
    },
    {
      owner: "daniel@example.com",
      title: "Spacious Family Home",
      location: "Kazanchis, Addis Ababa",
      city: "addis-ababa",
      rent: 28000,
      type: "house",
      bedrooms: 4,
      bathrooms: 3,
      area: 200,
      description:
        "A generous family house in Kazanchis with four bedrooms, a large living room, and a private outdoor area.",
      status: "active",
      featured: 1,
      images: ["outside.jpg", "living-room.jpg", "one-story.jpg", "itssunnyoutside.jpg"],
      amenities: ["Garden", "Parking", "Servant quarter", "Security", "Backup generator"]
    },
    {
      owner: "hanna@example.com",
      title: "Luxury Apartment",
      location: "Holeta, Oromia",
      city: "oromia",
      rent: 18000,
      type: "apartment",
      bedrooms: 3,
      bathrooms: 2,
      area: 120,
      description:
        "Elegant three-bedroom apartment in Holeta with refined finishes and calm surroundings.",
      status: "active",
      featured: 0,
      images: ["one-story.jpg", "living-room.jpg", "outside.jpg", "glass-with-lights.jpg"],
      amenities: ["Parking", "Balcony", "Fitted kitchen", "Security", "Hot water"]
    },
    {
      owner: "sara@example.com",
      title: "Cozy Studio Apartment",
      location: "Hawassa, Sidama",
      city: "hawassa",
      rent: 8500,
      type: "studio",
      bedrooms: 1,
      bathrooms: 1,
      area: 45,
      description:
        "Compact and carefully kept studio near everyday amenities in Hawassa.",
      status: "active",
      featured: 1,
      images: ["itssunnyoutside.jpg", "living-room.jpg", "glass-with-lights.jpg"],
      amenities: ["Wi-Fi ready", "Furnished", "Water tank", "Near market"]
    },
    {
      owner: "daniel@example.com",
      title: "Modern Villa",
      location: "CMC, Addis Ababa",
      city: "addis-ababa",
      rent: 35000,
      type: "house",
      bedrooms: 5,
      bathrooms: 4,
      area: 300,
      description:
        "Contemporary villa with generous living spaces, multiple bedrooms, and a private compound.",
      status: "active",
      featured: 1,
      images: ["outside.jpg", "one-story.jpg", "living-room.jpg", "itssunnyoutside.jpg"],
      amenities: ["Compound", "Parking", "Garden", "Security", "Backup generator", "Servant quarter"]
    },
    {
      owner: "sara@example.com",
      title: "Affordable Apartment",
      location: "Adama, Oromia",
      city: "adama",
      rent: 12000,
      type: "apartment",
      bedrooms: 2,
      bathrooms: 1,
      area: 80,
      description: "Practical two-bedroom apartment in Adama at a fair monthly rent.",
      status: "active",
      featured: 0,
      images: ["one-story.jpg", "itssunnyoutside.jpg", "living-room.jpg"],
      amenities: ["Parking", "Water tank", "Security", "Balcony"]
    },
    {
      owner: "yonas@example.com",
      title: "Garden House",
      location: "Dire Dawa",
      city: "dire-dawa",
      rent: 14000,
      type: "house",
      bedrooms: 3,
      bathrooms: 2,
      area: 150,
      description: "Three-bedroom house with a welcoming garden in Dire Dawa.",
      status: "active",
      featured: 0,
      images: ["outside.jpg", "itssunnyoutside.jpg", "one-story.jpg", "living-room.jpg"],
      amenities: ["Garden", "Parking", "Water tank", "Security"]
    },
    {
      owner: "yonas@example.com",
      title: "Executive Apartment",
      location: "Mekelle, Tigray",
      city: "mekelle",
      rent: 20000,
      type: "apartment",
      bedrooms: 3,
      bathrooms: 3,
      area: 180,
      description: "Executive three-bedroom apartment in Mekelle with spacious rooms.",
      status: "active",
      featured: 0,
      images: ["glass-with-lights.jpg", "living-room.jpg", "outside.jpg"],
      amenities: ["Parking", "Elevator", "Security", "Fitted kitchen", "Balcony"]
    },
    {
      owner: "hanna@example.com",
      title: "Sunny One-Bedroom Flat",
      location: "Piassa, Addis Ababa",
      city: "addis-ababa",
      rent: 11000,
      type: "apartment",
      bedrooms: 1,
      bathrooms: 1,
      area: 60,
      description: "Sunny one-bedroom flat near Piassa with an efficient layout.",
      status: "active",
      featured: 0,
      images: ["itssunnyoutside.jpg", "living-room.jpg", "glass-with-lights.jpg"],
      amenities: ["Wi-Fi ready", "Water tank", "Near transport"]
    },
    {
      owner: "sara@example.com",
      title: "Lakeview Studio",
      location: "Hawassa, Sidama",
      city: "hawassa",
      rent: 9500,
      type: "studio",
      bedrooms: 1,
      bathrooms: 1,
      area: 40,
      description: "Compact lake-area studio in Hawassa.",
      status: "active",
      featured: 0,
      images: ["living-room.jpg", "itssunnyoutside.jpg"],
      amenities: ["Furnished", "Wi-Fi ready", "Near lake area"]
    },
    {
      owner: "daniel@example.com",
      title: "Quiet Family House",
      location: "Bahir Dar",
      city: "bahir-dar",
      rent: 16000,
      type: "house",
      bedrooms: 3,
      bathrooms: 2,
      area: 160,
      description: "Calm three-bedroom family house in Bahir Dar.",
      status: "rented",
      featured: 0,
      images: ["one-story.jpg", "outside.jpg", "living-room.jpg"],
      amenities: ["Garden", "Parking", "Security", "Water tank"]
    },
    {
      owner: "yonas@example.com",
      title: "City Center Other Unit",
      location: "Adama, Oromia",
      city: "adama",
      rent: 7000,
      type: "other",
      bedrooms: 1,
      bathrooms: 1,
      area: 35,
      description: "Flexible small rental unit near Adama city amenities.",
      status: "active",
      featured: 0,
      images: ["glass-with-lights.jpg", "itssunnyoutside.jpg"],
      amenities: ["Near market", "Water tank"]
    }
  ];

  const propertyIds = [];
  for (const item of properties) {
    const [result] = await connection.execute(
      `INSERT INTO properties
        (owner_id, title, location_label, city, rent_etb, property_type, bedrooms, bathrooms, area_sqm, description, status, is_featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        byEmail[item.owner],
        item.title,
        item.location,
        item.city,
        item.rent,
        item.type,
        item.bedrooms,
        item.bathrooms,
        item.area,
        item.description,
        item.status,
        item.featured
      ]
    );
    const propertyId = result.insertId;
    propertyIds.push(propertyId);

    for (let i = 0; i < item.images.length; i += 1) {
      await connection.execute(
        "INSERT INTO property_images (property_id, image_path, sort_order) VALUES (?, ?, ?)",
        [propertyId, item.images[i], i]
      );
    }
    for (const amenity of item.amenities) {
      await connection.execute(
        "INSERT INTO property_amenities (property_id, amenity) VALUES (?, ?)",
        [propertyId, amenity]
      );
    }
  }

  // Sample rental request: Sara -> Hanna's Bole apartment
  await connection.execute(
    `INSERT INTO rental_requests (property_id, renter_id, owner_id, message, status)
     VALUES (?, ?, ?, ?, 'pending')`,
    [
      propertyIds[0],
      byEmail["sara@example.com"],
      byEmail["hanna@example.com"],
      "Hello, I am interested in viewing this apartment next week. Is it still available?"
    ]
  );

  // Sample conversation
  const [conv] = await connection.execute(
    `INSERT INTO conversations (property_id, user_one_id, user_two_id)
     VALUES (?, ?, ?)`,
    [propertyIds[0], byEmail["hanna@example.com"], byEmail["sara@example.com"]]
  );
  const conversationId = conv.insertId;
  await connection.execute(
    `INSERT INTO messages (conversation_id, sender_id, body) VALUES (?, ?, ?)`,
    [conversationId, byEmail["sara@example.com"], "Hi Hanna, is the Bole apartment still available for rent?"]
  );
  await connection.execute(
    `INSERT INTO messages (conversation_id, sender_id, body) VALUES (?, ?, ?)`,
    [conversationId, byEmail["hanna@example.com"], "Yes, it is. Would you like to visit this weekend?"]
  );

  console.log("Seed complete.");
  console.log("Demo password for all users: Password123!");
  console.log("Admin login: admin@betlink.local / Password123!");
  await connection.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
