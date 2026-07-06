import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import pool from "./config/db.js";
import authRoutes from "./routes/authRoute.js";
import attendanceRoutes from "./routes/attendanceRoute.js";
import hrRoutes from "./routes/hrRoute.js";
import { initSocket } from "./utils/socket.js";

dotenv.config();

const app = express();
const PORT = 5000;

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/hr", hrRoutes);

const httpServer = http.createServer(app);
initSocket(httpServer, "http://localhost:5173");

httpServer.listen(PORT, () => {
  console.log(`Server berjalan di PORT ${PORT}`);
});
