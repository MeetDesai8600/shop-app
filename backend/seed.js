// Run with: npm run seed
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Product = require("./models/Product");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/shop_app";

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected. Seeding...");

  const adminEmail = "admin@shop.com";
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    const hashed = await bcrypt.hash("admin123", 10);
    admin = await User.create({ name: "Admin", email: adminEmail, password: hashed, role: "admin" });
    console.log("Created admin -> email: admin@shop.com  password: admin123");
  } else {
    console.log("Admin already exists.");
  }

  const userEmail = "user@shop.com";
  let normalUser = await User.findOne({ email: userEmail });
  if (!normalUser) {
    const hashed = await bcrypt.hash("user123", 10);
    normalUser = await User.create({ name: "Test User", email: userEmail, password: hashed, role: "user" });
    console.log("Created user -> email: user@shop.com  password: user123");
  } else {
    console.log("Test user already exists.");
  }

  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany([
      { name: "Wireless Mouse", description: "Ergonomic 2.4GHz mouse", price: 19.99, category: "electronics", stock: 50, createdBy: admin._id },
      { name: "Mechanical Keyboard", description: "RGB backlit keyboard", price: 49.99, category: "electronics", stock: 30, createdBy: admin._id },
      { name: "Running Shoes", description: "Lightweight running shoes", price: 59.99, category: "footwear", stock: 20, createdBy: admin._id },
      { name: "Coffee Mug", description: "Ceramic 350ml mug", price: 9.99, category: "kitchen", stock: 100, createdBy: admin._id },
      { name: "Backpack", description: "Water resistant 20L backpack", price: 39.99, category: "accessories", stock: 15, createdBy: admin._id },
    ]);
    console.log("Inserted sample products.");
  } else {
    console.log("Products already exist, skipping.");
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
