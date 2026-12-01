
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("./config/db");
const User = require("./models/user");

const seedAdmin = async () => {
  try {
    if (
      !process.env.ADMIN_NAME ||
      !process.env.ADMIN_EMAIL ||
      !process.env.ADMIN_PASSWORD
    ) {
      throw new Error("Admin environment variables are missing");
    }

    if (
      process.env.ADMIN_PASSWORD.length < 12 ||
      process.env.ADMIN_PASSWORD.length > 72
    ) {
      throw new Error("Admin password must be 12 to 72 characters");
    }

    await connectDB();

    const email = process.env.ADMIN_EMAIL.trim().toLowerCase();

    const hashedPassword = await bcrypt.hash(
      process.env.ADMIN_PASSWORD,
      12
    );

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      if (existingAdmin.role !== "admin") {
        throw new Error(
          "This email is already used by a non-admin account"
        );
      }

      existingAdmin.name = process.env.ADMIN_NAME;
      existingAdmin.password = hashedPassword;

      await existingAdmin.save();

      console.log("Admin password updated successfully!");
    } else {
      await User.create({
        name: process.env.ADMIN_NAME,
        email,
        password: hashedPassword,
        role: "admin",
      });

      console.log("Admin account created successfully!");
    }
  } catch (error) {
    console.error("Admin Seed Error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();
