import express from "express";
import { protectedRoute, restrictTo } from "../middlewares/authMiddleware.js";
import {
  activateEmployee,
  assignScheduleAndSite,
  deactivateEmployee,
  getAllEmployees,
  getDashboardSummary,
  getLateAccumulationReport,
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
  "/user/:id/assign",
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

export default router;
