const bcrypt = require("bcrypt");
const connectDB = require("../config/db");
const Admin = require("../models/Admin");

const getArgument = (name) => {
  const index = process.argv.indexOf(`--${name}`);
  return index === -1 ? undefined : process.argv[index + 1];
};

const email = getArgument("email") || process.env.ADMIN_EMAIL;
const password = getArgument("password") || process.env.ADMIN_PASSWORD;

if (!email || !password) {
  console.error(
    "Usage: npm run create-admin -- --email admin@example.com --password <password>",
  );
  process.exit(1);
}

const createAdmin = async () => {
  await connectDB();

  const normalizedEmail = email.toLowerCase().trim();
  const existingAdmin = await Admin.findOne({ email: normalizedEmail });

  if (existingAdmin) {
    console.error(`An admin already exists for ${normalizedEmail}.`);
    process.exitCode = 1;
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  await Admin.create({ email: normalizedEmail, password: hashedPassword });
  console.log(`Admin created for ${normalizedEmail}.`);
};

createAdmin()
  .catch((error) => {
    console.error(`Failed to create admin: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = require("mongoose");
    await mongoose.disconnect();
  });
