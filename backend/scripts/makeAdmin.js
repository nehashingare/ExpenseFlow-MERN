require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

async function makeAdmin() {
  const email = process.argv[2]?.trim().toLowerCase();

  if (!email) {
    throw new Error("Please provide the registered user's email.");
  }

  await connectDB();

  const user = await User.findOneAndUpdate(
    { email },
    { role: "admin" },
    { new: true, runValidators: true },
  );

  if (!user) {
    throw new Error("User not found. Register this account first.");
  }

  console.log(`Admin access granted to: ${user.email}`);
  await mongoose.disconnect();
}

makeAdmin().catch(async (error) => {
  console.error("Admin setup failed:", error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
