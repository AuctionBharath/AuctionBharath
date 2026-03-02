/**
 * Scraper runner: runs all scrapers, normalizes data, saves with duplicate check.
 * Schedules daily cron at 2 AM and logs results.
 */

import cron from "node-cron";
import { prisma } from "../lib/prisma";
import { config } from "../config";
import { normalizeAuctionData, type NormalizedAuctionData } from "../services/normalizeAuctionData";
import { ingestScrapedListing } from "../services/scraper.service";
import { scraperLogger } from "./logger";
import type { ScraperRunResult } from "./types";
import { runSbiScraper } from "./sbi.scraper";
import { runPnbScraper } from "./pnb.scraper";
import { runMstcScraper } from "./mstc.scraper";
import { runIbapiScraper } from "./ibapi.scraper";
import { runNewspaperScraper } from "./newspaper.scraper";

const CRON_SCHEDULE = "0 2 * * *"; // 2 AM daily
const SCRAPERS: Array<{ name: string; run: () => Promise<import("../services/normalizeAuctionData").RawAuctionItem[]> }> = [
  { name: "SBI", run: runSbiScraper },
  { name: "PNB", run: runPnbScraper },
  { name: "MSTC", run: runMstcScraper },
  { name: "IBAPI", run: runIbapiScraper },
  { name: "NEWSPAPER", run: runNewspaperScraper },
];

async function getSystemUserId(): Promise<string> {
  if (config.scraperSystemUserId) return config.scraperSystemUserId;
  const admin = await prisma.user.findFirst({
    where: { role: "ADMIN" },
    select: { id: true },
  });
  if (!admin) throw new Error("No admin user found for scraper. Set SCRAPER_SYSTEM_USER_ID or create an admin.");
  return admin.id;
}

function normalizedToIngest(n: NormalizedAuctionData) {
  return {
    title: n.title,
    description: n.description,
    category: n.category,
    basePrice: n.basePrice,
    reservePrice: n.reservePrice,
    bidIncrement: n.bidIncrement,
    startDate: n.startDate.toISOString(),
    endDate: n.endDate.toISOString(),
    address: n.address,
    state: n.state,
    city: n.city,
    pincode: n.pincode,
    sourceUrl: n.sourceUrl,
    source: n.source,
    bankName: n.bankName,
    auctionType: n.auctionType,
    imageUrls: n.imageUrls,
  };
}

export async function runSingleScraper(
  name: string,
  run: () => Promise<import("../services/normalizeAuctionData").RawAuctionItem[]>,
  systemUserId: string
): Promise<ScraperRunResult> {
  const start = Date.now();
  let scraped = 0;
  let duplicates = 0;
  let errors = 0;

  try {
    const rawItems = await run();
    for (const raw of rawItems) {
      try {
        const normalized = normalizeAuctionData(raw);
        const result = await ingestScrapedListing(normalizedToIngest(normalized), { systemUserId });
        if (result.existing) duplicates++;
        else scraped++;
      } catch (err) {
        errors++;
        scraperLogger.error(`Item failed: ${raw.title?.slice(0, 50)}`, err);
      }
    }
  } catch (err) {
    scraperLogger.error(`${name} scraper run failed`, err);
    return {
      source: name,
      success: false,
      scraped: 0,
      duplicates: 0,
      errors: 0,
      message: err instanceof Error ? err.message : "Unknown error",
      durationMs: Date.now() - start,
    };
  }

  const durationMs = Date.now() - start;
  scraperLogger.result(name, { scraped, duplicates, errors, durationMs });
  return {
    source: name,
    success: true,
    scraped,
    duplicates,
    errors,
    durationMs,
  };
}

export async function runAllScrapers(): Promise<ScraperRunResult[]> {
  const systemUserId = await getSystemUserId();
  scraperLogger.info("Starting scraper run", { scrapers: SCRAPERS.length });

  const results: ScraperRunResult[] = [];
  for (const { name, run } of SCRAPERS) {
    const result = await runSingleScraper(name, run, systemUserId);
    results.push(result);
  }

  const total = results.reduce(
    (acc, r) => ({
      scraped: acc.scraped + r.scraped,
      duplicates: acc.duplicates + r.duplicates,
      errors: acc.errors + r.errors,
    }),
    { scraped: 0, duplicates: 0, errors: 0 }
  );
  scraperLogger.info("Scraper run completed", total);
  return results;
}

export function scheduleScraperCron(): void {
  cron.schedule(CRON_SCHEDULE, async () => {
    scraperLogger.info("Cron triggered: running daily scrapers (2 AM)");
    try {
      await runAllScrapers();
    } catch (err) {
      scraperLogger.error("Cron scraper run failed", err);
    }
  });
  scraperLogger.info(`Scraper cron scheduled: ${CRON_SCHEDULE} (2 AM daily)`);
}
