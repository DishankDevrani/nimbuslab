import bcrypt from "bcryptjs";
import User from "../models/User.js";

const initializeAdmin = async () => {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("Admin environment variables are missing");
  }

  if (
    ADMIN_PASSWORD.length < 8 ||
    Buffer.byteLength(ADMIN_PASSWORD, "utf8") > 72
  ) {
    throw new Error("Invalid admin password length");
  }

  await User.init();

  const email = ADMIN_EMAIL.trim().toLowerCase();

  const existingAdmin = await User.findOne({ email });

  if (existingAdmin) {
    if (existingAdmin.role !== "admin") {
      throw new Error("Admin email belongs to a tenant account");
    }

    console.log("Admin account already exists");
    return;
  }

  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

  await User.create({
    name: ADMIN_NAME,
    email,
    password: hashedPassword,
    role: "admin"
  });

  console.log("Admin account initialized successfully");
};

export default initializeAdmin;