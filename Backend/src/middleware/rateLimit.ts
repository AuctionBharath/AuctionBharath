/**
 * Rate limiting middleware.
 * Limits requests per IP to protect against abuse and DDoS.
 */

import rateLimit from "express-rate-limit";
import { config } from "../config";

const windowMs = 15 * 60 * 1000; // 15 minutes
const max = config.nodeEnv === "production" ? 100 : 1000; // stricter in prod

export const apiLimiter = rateLimit({
  windowMs,
  max,
  message: { error: "Too many requests, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: "Too many login/register attempts." },
  standardHeaders: true,
  legacyHeaders: false,
});
