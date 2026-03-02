import { Router } from "express";
import { prisma } from "../lib/prisma";
import { createListingSchema, updateListingSchema, queryListingSchema } from "../validations/listing";
import { authenticate, optionalAuth } from "../middleware/auth";
import { upload } from "../middleware/upload";
import { AppError } from "../middleware/errorHandler";
import { config } from "../config";
import * as listingService from "../services/listing.service";

export const listingsRouter = Router();

listingsRouter.get("/", optionalAuth, async (req, res, next) => {
  try {
    const parsed = queryListingSchema.safeParse(req.query);
    const q = parsed.success ? parsed.data : queryListingSchema.parse({});
    const result = await listingService.getListings(q);
    res.json({
      listings: result.listings,
      pagination: { page: q.page, limit: q.limit, total: result.total, totalPages: result.totalPages },
    });
  } catch (e) {
    next(e);
  }
});

listingsRouter.get("/my", authenticate, async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, parseInt(req.query.limit as string) || 20);
    const result = await listingService.getMyListings(req.user!.userId, page, limit);
    res.json({
      listings: result.listings,
      pagination: { page, limit, total: result.total, totalPages: result.totalPages },
    });
  } catch (e) {
    next(e);
  }
});

listingsRouter.get("/featured", async (_req, res, next) => {
  try {
    const listings = await listingService.getFeaturedListings(8);
    res.json(listings);
  } catch (e) {
    next(e);
  }
});

listingsRouter.get("/locations", async (_req, res, next) => {
  try {
    const locations = await listingService.getLocations();
    res.json(locations);
  } catch (e) {
    next(e);
  }
});

listingsRouter.get("/banks", async (_req, res, next) => {
  try {
    const banks = await listingService.getBanks();
    res.json(banks);
  } catch (e) {
    next(e);
  }
});

listingsRouter.get("/:slug", optionalAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const listing = await listingService.getListingBySlug(slug);
    if (!listing) return next(new AppError(404, "Listing not found"));

    await listingService.incrementViewCount(listing.id);

    let isFavorite = false;
    if (req.user) {
      const fav = await prisma.favorite.findUnique({
        where: { userId_listingId: { userId: req.user.userId, listingId: listing.id } },
      });
      isFavorite = !!fav;
    }

    res.json({ ...listing, viewCount: listing.viewCount + 1, isFavorite });
  } catch (e) {
    next(e);
  }
});

listingsRouter.post(
  "/",
  authenticate,
  upload.array("images", 10),
  async (req, res, next) => {
    try {
      const parsed = createListingSchema.safeParse(req.body);
      if (!parsed.success) {
        return next(new AppError(400, parsed.error.errors[0].message));
      }
      const data = parsed.data;
      const files = (req as any).files as Express.Multer.File[] | undefined;
      const baseUrl = process.env.API_URL || `http://localhost:${config.port}`;
      const imageUrls = (files || []).map((f, i) => ({ url: `${baseUrl}/uploads/${f.filename}`, order: i }));

      const result = await listingService.createListing({
        ...data,
        userId: req.user!.userId,
        status: "DRAFT",
        imageUrls: imageUrls.length ? imageUrls : undefined,
      });

      if (result.existing) {
        return res.status(409).json({ error: "Duplicate listing", existing: result.listing });
      }
      res.status(201).json(result.listing);
    } catch (e) {
      next(e);
    }
  }
);

listingsRouter.patch(
  "/:id",
  authenticate,
  upload.array("images", 10),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const listing = await prisma.listing.findUnique({ where: { id }, select: { userId: true } });
      if (!listing) return next(new AppError(404, "Listing not found"));
      const isAdmin = req.user!.role === "ADMIN";
      if (listing.userId !== req.user!.userId && !isAdmin) {
        return next(new AppError(403, "Not allowed to update this listing"));
      }

      const parsed = updateListingSchema.safeParse(req.body);
      if (!parsed.success) {
        return next(new AppError(400, parsed.error.errors[0].message));
      }
      const data = parsed.data;
      const files = (req as any).files as Express.Multer.File[] | undefined;
      const baseUrl = process.env.API_URL || `http://localhost:${config.port}`;
      let imageUrls: { url: string; order: number }[] | undefined;
      if (files?.length) {
        const existingImages = await prisma.listingImage.findMany({
          where: { listingId: id },
          orderBy: { order: "desc" },
          take: 1,
        });
        const nextOrder = (existingImages[0]?.order ?? -1) + 1;
        imageUrls = files.map((f, i) => ({ url: `${baseUrl}/uploads/${f.filename}`, order: nextOrder + i }));
      }

      const updated = await listingService.updateListing(
        id,
        { ...data, imageUrls },
        { userId: req.user!.userId, isAdmin }
      );
      if (!updated) return next(new AppError(403, "Not allowed to update this listing"));
      res.json(updated);
    } catch (e) {
      next(e);
    }
  }
);

listingsRouter.delete("/:id", authenticate, async (req, res, next) => {
  try {
    const { id } = req.params;
    const isAdmin = req.user!.role === "ADMIN";
    const deleted = await listingService.deleteListing(id, {
      userId: req.user!.userId,
      isAdmin,
    });
    if (!deleted) return next(new AppError(403, "Not allowed to delete this listing"));
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});
