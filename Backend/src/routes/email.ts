import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";
import { prisma } from "../lib/prisma";

export const emailRouter = Router();

const unsubTypes = ["all", "reminders", "alerts", "welcome"] as const;

/** Authenticated: unsubscribe current user from a type. */
emailRouter.post("/unsubscribe", authenticate, async (req, res, next) => {
  try {
    const schema = z.object({ type: z.enum(unsubTypes) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return next(new AppError(400, "Invalid type. Use: all | reminders | alerts | welcome"));
    const type = parsed.data.type;
    await prisma.emailUnsubscribe.upsert({
      where: { userId_type: { userId: req.user!.userId, type } },
      create: { userId: req.user!.userId, type },
      update: {},
    });
    res.json({ message: `Unsubscribed from ${type}` });
  } catch (e) {
    next(e);
  }
});

/** One-click unsubscribe via token (e.g. from email link). Token = base64(userId:type). */
emailRouter.get("/unsubscribe", async (req, res, next) => {
  try {
    const token = req.query.token as string;
    if (!token) return next(new AppError(400, "Missing token"));
    let decoded: string;
    try {
      decoded = Buffer.from(decodeURIComponent(token), "base64").toString("utf8");
    } catch {
      return next(new AppError(400, "Invalid token"));
    }
    const [userId, type] = decoded.split(":");
    if (!userId || !type || !unsubTypes.includes(type as typeof unsubTypes[number])) {
      return next(new AppError(400, "Invalid token"));
    }
    await prisma.emailUnsubscribe.upsert({
      where: { userId_type: { userId, type } },
      create: { userId, type },
      update: {},
    });
    res.json({ message: `Unsubscribed from ${type}` });
  } catch (e) {
    next(e);
  }
});

/** Authenticated: list user's unsubscribe state. */
emailRouter.get("/preferences", authenticate, async (req, res, next) => {
  try {
    const list = await prisma.emailUnsubscribe.findMany({
      where: { userId: req.user!.userId },
      select: { type: true },
    });
    res.json({ unsubscribed: list.map((r) => r.type) });
  } catch (e) {
    next(e);
  }
});
