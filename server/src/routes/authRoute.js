import express from "express";
import {
  GetMe,
  LoginUser,
  LogoutUser,
  RegisterUser,
  UpdateProfile,
} from "../controllers/authController.js";
import { protectedRoute } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/register", RegisterUser);
router.post("/login", LoginUser);
router.post("/logout", protectedRoute, LogoutUser);
router.get("/me", protectedRoute, GetMe);
router.patch("/me", protectedRoute, UpdateProfile);

export default router;
