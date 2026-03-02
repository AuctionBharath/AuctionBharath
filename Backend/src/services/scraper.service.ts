/**
 * Scraper service – ingestion of external auction data.
 * Handles duplicate detection via sourceUrl, stores source metadata,
 * and can be extended with actual scraping (puppeteer/cheerio) or API polling.
 */

import { createListing } from "./listing.service";
import { prisma } from "../lib/prisma";

export interface ScrapedListingInput {
  title: string;
  description: string;
  category: string;
  basePrice: number;
  reservePrice?: number;
  bidIncrement: number;
  startDate: Date | string;
  endDate: Date | string;
  address?: string;
  state?: string;
  city?: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  source: string;
  sourceUrl: string;
  bankName?: string;
  auctionType?: string;
  imageUrls?: { url: string; order: number }[];
}

/**
 * Ingest a single scraped listing. Duplicate detection is done in listing.service
 * by sourceUrl and (title + source + endDate). Returns existing listing if duplicate.
 */
export async function ingestScrapedListing(
  input: ScrapedListingInput,
  options: { systemUserId: string }
) {
  const result = await createListing({
    title: input.title,
    description: input.description,
    category: input.category as "BANK_SEIZED_PROPERTIES" | "RESIDENTIAL_PROPERTIES" | "COMMERCIAL_PROPERTIES" | "VEHICLES" | "INSURANCE_TOTAL_LOSS_VEHICLES" | "GOLD_AUCTIONS" | "SCRAP_AUCTIONS" | "MACHINERY_AUCTIONS" | "GOVERNMENT_E_AUCTIONS" | "NBFC_AUCTIONS" | "SARFAESI_AUCTIONS",
    basePrice: input.basePrice,
    reservePrice: input.reservePrice,
    bidIncrement: input.bidIncrement,
    startDate: typeof input.startDate === "string" ? input.startDate : input.startDate.toISOString(),
    endDate: typeof input.endDate === "string" ? input.endDate : input.endDate.toISOString(),
    address: input.address,
    state: input.state,
    city: input.city,
    pincode: input.pincode,
    latitude: input.latitude,
    longitude: input.longitude,
    userId: options.systemUserId,
    status: "ACTIVE",
    source: input.source,
    sourceUrl: input.sourceUrl,
    scrapedAt: new Date(),
    bankName: input.bankName,
    auctionType: input.auctionType,
    isVerified: false,
    imageUrls: input.imageUrls,
  });
  return result;
}

/**
 * Find listing by source URL (for scrapers to check before creating).
 */
export async function findBySourceUrl(sourceUrl: string) {
  return prisma.listing.findFirst({
    where: { sourceUrl },
    select: { id: true, slug: true, title: true, updatedAt: true },
  });
}

/**
 * Mark listing as updated from scrape (e.g. refresh scrapedAt).
 */
export async function markScraped(listingId: string) {
  return prisma.listing.update({
    where: { id: listingId },
    data: { scrapedAt: new Date() },
  });
}
