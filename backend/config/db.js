import mongoose from "mongoose";
import dns from "node:dns";

const connectDB = async () => {
  if (!process.env.RENDER) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing");
  }

  await mongoose.connect(process.env.MONGO_URI);

  console.log("MongoDB connected successfully");
};

export default connectDB;