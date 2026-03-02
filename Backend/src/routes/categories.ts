import { Router } from "express";
import { prisma } from "../lib/prisma";

export const categoriesRouter = Router();

const CATEGORY_LABELS: Record<string, string> = {
  BANK_SEIZED_PROPERTIES: "Bank Seized Properties",
  RESIDENTIAL_PROPERTIES: "Residential Properties",
  COMMERCIAL_PROPERTIES: "Commercial Properties",
  VEHICLES: "Vehicles (Cars, Bikes, Trucks)",
  INSURANCE_TOTAL_LOSS_VEHICLES: "Insurance Total Loss Vehicles",
  GOLD_AUCTIONS: "Gold Auctions",
  SCRAP_AUCTIONS: "Scrap Auctions",
  MACHINERY_AUCTIONS: "Machinery Auctions",
  GOVERNMENT_E_AUCTIONS: "Government e-Auctions",
  NBFC_AUCTIONS: "NBFC Auctions",
  SARFAESI_AUCTIONS: "SARFAESI Auctions",
};

categoriesRouter.get("/", (_req, res) => {
  const categories = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
    value,
    label,
  }));
  res.json(categories);
});

categoriesRouter.get("/:category/listings", async (req, res, next) => {
  try {
    const { category } = req.params;
    if (!Object.keys(CATEGORY_LABELS).includes(category)) {
      return res.status(400).json({ error: "Invalid category" });
    }
    const listings = await prisma.listing.findMany({
      where: { category: category as any, status: "ACTIVE" },
      include: {
        images: { orderBy: { order: "asc" as const }, take: 1 },
        user: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    res.json(listings);
  } catch (e) {
    next(e);
  }
});
