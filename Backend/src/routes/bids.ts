import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";

export const bidsRouter = Router();
bidsRouter.use(authenticate);

const placeBidSchema = z.object({
  amount: z.number().positive("Bid amount must be positive"),
});

bidsRouter.post("/:listingId", async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const parsed = placeBidSchema.safeParse(req.body);
    if (!parsed.success) return next(new AppError(400, parsed.error.errors[0].message));
    const { amount } = parsed.data;

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return next(new AppError(404, "Listing not found"));
    if (listing.status !== "ACTIVE") return next(new AppError(400, "Auction is not active"));
    if (new Date() > listing.endDate) return next(new AppError(400, "Auction has ended"));

    const current = Number(listing.currentBid ?? listing.basePrice);
    const minBid = current + Number(listing.bidIncrement);
    if (amount < minBid) {
      return next(new AppError(400, `Minimum bid is ${minBid}`));
    }

    await prisma.$transaction([
      prisma.bid.create({
        data: { amount, userId: req.user!.userId, listingId },
      }),
      prisma.listing.update({
        where: { id: listingId },
        data: { currentBid: amount },
      }),
    ]);

    const bid = await prisma.bid.findFirst({
      where: { listingId, userId: req.user!.userId },
      orderBy: { createdAt: "desc" },
    });
    res.status(201).json(bid);
  } catch (e) {
    next(e);
  }
});

bidsRouter.get("/listing/:listingId", async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const bids = await prisma.bid.findMany({
      where: { listingId },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    res.json(bids);
  } catch (e) {
    next(e);
  }
});

bidsRouter.get("/my", async (req, res, next) => {
  try {
    const bids = await prisma.bid.findMany({
      where: { userId: req.user!.userId },
      include: {
        listing: {
          select: {
            id: true,
            title: true,
            slug: true,
            category: true,
            status: true,
            endDate: true,
            currentBid: true,
            images: { orderBy: { order: "asc" as const }, take: 1 },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(bids);
  } catch (e) {
    next(e);
  }
});
