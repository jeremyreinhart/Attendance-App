import express from "express";
import { protectedRoute, restrictTo } from "../middlewares/authMiddleware.js";
import {
  activateEmployee,
  assignScheduleAndSite,
  createSchedule,
  createSite,
  deactivateEmployee,
  getAllEmployees,
  getDashboardSummary,
  getLateAccumulationReport,
  getSchedules,
  getSites,
  updateEmployee,
} from "../controllers/hrController.js";

const router = express.Router();

router.get(
  "/dashboard-summary",
  protectedRoute,
  restrictTo("HR"),
  getDashboardSummary,
);

router.get("/employees", protectedRoute, restrictTo("HR"), getAllEmployees);
router.patch(
  "/employees/:id",
  protectedRoute,
  restrictTo("HR"),
  updateEmployee,
);
router.patch(
  "/employees/:id/deactivate",
  protectedRoute,
  restrictTo("HR"),
  deactivateEmployee,
);
router.patch(
  "/employees/:id/activate",
  protectedRoute,
  restrictTo("HR"),
  activateEmployee,
);

router.patch(
  "/users/:id/assign",
  protectedRoute,
  restrictTo("HR"),
  assignScheduleAndSite,
);

router.get(
  "/reports/late-accumulation",
  protectedRoute,
  restrictTo("HR"),
  getLateAccumulationReport,
);

router.get("/schedules", protectedRoute, restrictTo("HR"), getSchedules);
router.get("/sites", protectedRoute, restrictTo("HR"), getSites);
router.post("/sites", protectedRoute, restrictTo("HR"), createSite);
router.post("/schedules", protectedRoute, restrictTo("HR"), createSchedule);

export default router;
