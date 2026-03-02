/**
 * IBAPI (Indian Bank Auction Portal / API) scraper.
 * Can consume HTML listing or a simple JSON API if available.
 */

import axios from "axios";
import * as cheerio from "cheerio";
import type { RawAuctionItem } from "../services/normalizeAuctionData";
import { scraperLogger } from "./logger";
import { SCRAPER_SOURCES } from "./types";

const BASE_URL = process.env.SCRAPER_IBAPI_URL || "https://www.indianbank.in/";
const LIST_URL = process.env.SCRAPER_IBAPI_LIST_URL || "https://www.indianbank.in/auctions";

export const source = SCRAPER_SOURCES.IBAPI;

export async function runIbapiScraper(): Promise<RawAuctionItem[]> {
  const items: RawAuctionItem[] = [];
  try {
    const { data } = await axios.get(LIST_URL, {
      timeout: 30000,
      headers: { "User-Agent": "AuctionBharat/1.0 (Scraper)" },
      validateStatus: () => true,
    });

    if (typeof data === "object" && Array.isArray(data)) {
      data.slice(0, 50).forEach((row: Record<string, unknown>) => {
        const title = String(row.title ?? row.propertyTitle ?? row.name ?? "Untitled").trim();
        const sourceUrl = String(row.url ?? row.link ?? row.sourceUrl ?? LIST_URL);
        items.push({
          title,
          description: String(row.description ?? title),
          basePrice: Number(row.basePrice ?? row.reservePrice ?? row.price ?? 0) || "0",
          reservePrice: row.reservePrice != null ? Number(row.reservePrice) : undefined,
          sourceUrl,
          source,
          bankName: "Indian Bank",
          auctionType: "e-Auction",
          state: row.state != null ? String(row.state) : undefined,
          city: row.city != null ? String(row.city) : undefined,
          endDate: row.endDate != null ? String(row.endDate) : undefined,
        });
      });
    } else {
      const $ = cheerio.load(typeof data === "string" ? data : "");
      $("table tbody tr, .auction-item, .listing-row").each((_, el) => {
        const $el = $(el);
        const title =
          $el.find("td:nth-child(2), .title, .property-name").first().text().trim() ||
          $el.text().trim().slice(0, 200);
        const priceText = $el.find(".price, .base-price, td:nth-child(3)").first().text().trim() || "";
        const link = $el.find("a[href]").attr("href") || "";
        if (!title || title.length < 5) return;
        const fullUrl = link.startsWith("http") ? link : new URL(link, BASE_URL).href;
        items.push({
          title,
          description: `Indian Bank Auction: ${title}`,
          basePrice: priceText || "0",
          sourceUrl: fullUrl,
          source,
          bankName: "Indian Bank",
          auctionType: "e-Auction",
        });
      });
    }

    scraperLogger.info(`IBAPI scraper fetched ${items.length} raw items`);
  } catch (err) {
    scraperLogger.error("IBAPI scraper failed", err, { url: LIST_URL });
  }
  return items;
}
