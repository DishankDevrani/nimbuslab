import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { execSync } from "node:child_process";
import connectDB from "./config/db.js";
import initializeSystem from "./services/initializeSystem.js";
import initializeAdmin from "./services/initializeAdmin.js";
import authRoutes from "./routes/auth.routes.js";
import hostRoutes from "./routes/host.routes.js";
import settingsRoutes from "./routes/settings.routes.js";
import vmRoutes from "./routes/vm.routes.js";
import tenantRoutes from "./routes/tenant.routes.js";
import eventRoutes from "./routes/event.routes.js";
import VM from "./models/VM.js";
import EventLog from "./models/EventLog.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const getCommitHash = () => {
  if (process.env.RENDER_GIT_COMMIT) {
    return process.env.RENDER_GIT_COMMIT.slice(0, 7);
  }

  try {
    return execSync("git rev-parse --short HEAD", {
      stdio: ["ignore", "pipe", "ignore"]
    }).toString().trim();
  } catch {
    return "unknown";
  }
};

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "NimbusLab API is running"
  });
});

app.get("/health", (req, res) => {
  res.json({
    roll_no: process.env.ROLL_NO,
    problem: Number(process.env.PROBLEM_NO),
    commit: getCommitHash()
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/hosts", hostRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/vms", vmRoutes);
app.use("/api/tenants", tenantRoutes);
app.use("/api/events", eventRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    await connectDB();
    await initializeSystem();
    await initializeAdmin();

    await Promise.all([
      VM.init(),
      EventLog.init()
    ]);

    app.listen(PORT, () => {
      console.log(`NimbusLab server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();