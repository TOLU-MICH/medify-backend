import express from "express";
import { config } from "dotenv";
import mongoose from "mongoose";
import authRouter from "./routes/auth.routes.js";
import patientRouter from "./routes/patient.routes.js";
import cors from "cors";
import { createServer } from "http";
import { initSocket } from "./services/socket.service.js";
import cron from "node-cron";
import { retryFailedNotifications } from "./services/notification.retry.js";
config();

const app = express();
const httpServer = createServer(app);
app.use(express.json());
initSocket(httpServer);
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use("/api/auth", authRouter);
app.use("/api", patientRouter);
app.get("/", (req, res) => {
  return res.status(200).json({
    message: "welcome to medify hospital management system v1",
  });
});
const PORT = process.env.PORT || 8080;
const dbUrl = process.env.MONGODB_URL || "";

mongoose
  .connect(dbUrl)
  .then(() => {
    console.log("Connected to MongoDB");
    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
    cron.schedule("*/1 * * * *", async () => {
      console.log("running a task every 5 minutes");
      await retryFailedNotifications();
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
