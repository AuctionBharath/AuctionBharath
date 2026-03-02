import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";

export const favoritesRouter = Router();
favoritesRouter.use(authenticate);

const listingSelect = {
  id: true,
  title: true,
  slug: true,
  category: true,
  status: true,
  basePrice: true,
  currentBid: true,
  endDate: true,
  state: true,
  city: true,
  isFeatured: true,
  images: { orderBy: { order: "asc" as const }, take: 1 },
};

favoritesRouter.get("/", async (req, res, next) => {
  try {
    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user!.userId },
      include: {
        listing: {
          select: {
            id: true,
            title: true,
            slug: true,
            category: true,
            status: true,
            basePrice: true,
            currentBid: true,
            endDate: true,
            state: true,
            city: true,
            isFeatured: true,
            images: { orderBy: { order: "asc" as const }, take: 1 },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(favorites.map((f) => ({ ...f.listing, favoritedAt: f.createdAt })));
  } catch (e) {
    next(e);
  }
});

favoritesRouter.post("/:listingId", async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return next(new AppError(404, "Listing not found"));

    await prisma.favorite.upsert({
      where: {
        userId_listingId: { userId: req.user!.userId, listingId },
      },
      create: { userId: req.user!.userId, listingId },
      update: {},
    });
    res.status(201).json({ message: "Added to favorites" });
  } catch (e) {
    next(e);
  }
});

favoritesRouter.delete("/:listingId", async (req, res, next) => {
  try {
    const { listingId } = req.params;
    await prisma.favorite.deleteMany({
      where: { userId: req.user!.userId, listingId },
    });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});
