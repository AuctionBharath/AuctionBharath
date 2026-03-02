import { Router } from "express";
import { registerSchema, loginSchema } from "../validations/auth";
import { authenticate } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";
import { config } from "../config";
import * as userService from "../services/user.service";
import { sendWelcomeEmail } from "../services/email/email.service";

export const authRouter = Router();

authRouter.post("/register", async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return next(new AppError(400, parsed.error.errors[0].message));
    }
    const result = await userService.registerUser(parsed.data);
    if ("error" in result) {
      return next(new AppError(400, result.error ?? "Registration failed"));
    }
    sendWelcomeEmail(result.user.id, result.user.email, {
      userName: result.user.name,
      loginUrl: `${config.appBaseUrl}/dashboard`,
    }).catch(() => {});
    res.status(201).json(result);
  } catch (e) {
    next(e);
  }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return next(new AppError(400, parsed.error.errors[0].message));
    }
    const result = await userService.loginUser(parsed.data);
    if ("error" in result) {
      return next(new AppError(401, result.error ?? "Login failed"));
    }
    res.json(result);
  } catch (e) {
    next(e);
  }
});

authRouter.get("/me", authenticate, async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.user!.userId);
    if (!user) return next(new AppError(404, "User not found"));
    res.json(user);
  } catch (e) {
    next(e);
  }
});
