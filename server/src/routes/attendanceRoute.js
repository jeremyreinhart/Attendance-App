import express from "express";
import { protectedRoute } from "../middlewares/authMiddleware.js";
import {
  checkIn,
  checkOut,
  getHistory,
  getMonthlyReport,
} from "../controllers/attendanceController.js";

const router = express.Router();

router.post("/check-in", protectedRoute, checkIn);
router.post("/check-out", protectedRoute, checkOut);
router.get("/history", protectedRoute, getHistory);
router.get("/report", protectedRoute, getMonthlyReport);

export default router;
