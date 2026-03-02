import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";

export const remindersRouter = Router();
remindersRouter.use(authenticate);

const createReminderSchema = z.object({
  remindAt: z.string().datetime(),
});

remindersRouter.post("/:listingId", async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const parsed = createReminderSchema.safeParse(req.body);
    if (!parsed.success) return next(new AppError(400, parsed.error.errors[0].message));
    const remindAt = new Date(parsed.data.remindAt);

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return next(new AppError(404, "Listing not found"));
    if (remindAt >= listing.endDate) {
      return next(new AppError(400, "Reminder must be before auction end"));
    }

    const reminder = await prisma.auctionReminder.upsert({
      where: {
        userId_listingId: { userId: req.user!.userId, listingId },
      },
      create: { userId: req.user!.userId, listingId, remindAt },
      update: { remindAt },
    });
    res.status(201).json(reminder);
  } catch (e) {
    next(e);
  }
});

remindersRouter.get("/", async (req, res, next) => {
  try {
    const reminders = await prisma.auctionReminder.findMany({
      where: { userId: req.user!.userId, sent: false },
      include: {
        listing: {
          select: {
            id: true,
            title: true,
            slug: true,
            endDate: true,
            images: { orderBy: { order: "asc" as const }, take: 1 },
          },
        },
      },
      orderBy: { remindAt: "asc" },
    });
    res.json(reminders);
  } catch (e) {
    next(e);
  }
});

remindersRouter.delete("/:listingId", async (req, res, next) => {
  try {
    const { listingId } = req.params;
    await prisma.auctionReminder.deleteMany({
      where: { userId: req.user!.userId, listingId },
    });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});
