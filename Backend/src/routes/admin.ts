import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requireAdmin } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";
import { updateListingSchema } from "../validations/listing";
import { runAllScrapers } from "../scrapers/scraperRunner";

export const adminRouter = Router();
adminRouter.use(requireAdmin);

adminRouter.post("/run-scrapers", async (_req, res, next) => {
  try {
    const results = await runAllScrapers();
    res.json({ message: "Scrapers completed", results });
  } catch (e) {
    next(e);
  }
});

adminRouter.get("/stats", async (_req, res, next) => {
  try {
    const [users, listings, activeListings, bids] = await Promise.all([
      prisma.user.count(),
      prisma.listing.count(),
      prisma.listing.count({ where: { status: "ACTIVE" } }),
      prisma.bid.count(),
    ]);
    res.json({ users, listings, activeListings, bids });
  } catch (e) {
    next(e);
  }
});

adminRouter.get("/email-stats", async (_req, res, next) => {
  try {
    const [totalSent, totalFailed, byType, recent, unsubscribes] = await Promise.all([
      prisma.emailLog.count({ where: { status: "sent" } }),
      prisma.emailLog.count({ where: { status: "failed" } }),
      prisma.emailLog.groupBy({
        by: ["type"],
        _count: true,
        where: { sentAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
      }),
      prisma.emailLog.findMany({
        orderBy: { sentAt: "desc" },
        take: 50,
        select: { id: true, to: true, subject: true, type: true, status: true, sentAt: true },
      }),
      prisma.emailUnsubscribe.count(),
    ]);
    res.json({
      totalSent,
      totalFailed,
      byType: byType.map((x) => ({ type: x.type, count: x._count })),
      recent,
      unsubscribes,
    });
  } catch (e) {
    next(e);
  }
});

adminRouter.get("/users", async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 20));
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          role: true,
          createdAt: true,
          _count: { select: { listings: true, bids: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.user.count(),
    ]);
    res.json({
      users,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (e) {
    next(e);
  }
});

adminRouter.get("/listings", async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 20));
    const status = req.query.status as string | undefined;
    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where: status ? { status: status as any } : undefined,
        include: {
          user: { select: { id: true, name: true, email: true } },
          images: { orderBy: { order: "asc" as const }, take: 1 },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.listing.count({ where: status ? { status: status as any } : undefined }),
    ]);
    res.json({
      listings,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (e) {
    next(e);
  }
});

adminRouter.patch("/listings/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const parsed = updateListingSchema.safeParse(req.body);
    if (!parsed.success) return next(new AppError(400, parsed.error.errors[0].message));
    const data = parsed.data;

    const updateData: any = {};
    if (data.status !== undefined) updateData.status = data.status;
    if (data.isFeatured !== undefined) updateData.isFeatured = data.isFeatured;
    if (data.title) updateData.title = data.title;
    if (data.description) updateData.description = data.description;
    if (data.category) updateData.category = data.category;
    if (data.basePrice !== undefined) updateData.basePrice = data.basePrice;
    if (data.bidIncrement !== undefined) updateData.bidIncrement = data.bidIncrement;
    if (data.startDate) updateData.startDate = new Date(data.startDate);
    if (data.endDate) updateData.endDate = new Date(data.endDate);
    if (data.state !== undefined) updateData.state = data.state;
    if (data.city !== undefined) updateData.city = data.city;
    if (data.pincode !== undefined) updateData.pincode = data.pincode;

    const listing = await prisma.listing.update({
      where: { id },
      data: updateData,
      include: {
        user: { select: { id: true, name: true, email: true } },
        images: true,
      },
    });
    res.json(listing);
  } catch (e) {
    next(e);
  }
});

adminRouter.patch("/users/:id/role", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    if (!["ADMIN", "SELLER", "USER"].includes(role)) {
      return next(new AppError(400, "Invalid role"));
    }
    const user = await prisma.user.update({
      where: { id },
      data: { role: role as any },
      select: { id: true, email: true, name: true, role: true },
    });
    res.json(user);
  } catch (e) {
    next(e);
  }
});
