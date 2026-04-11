import { Router } from "express";
import {
  forgetPassword,
  login,
  logout,
  register,
  resetPassword,
} from "../controller/auth.controller.js";
const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgetPassword);
router.post("/reset-password", resetPassword);
router.get("/log-out", logout);

export default router;
