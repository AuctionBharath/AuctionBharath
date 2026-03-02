/**
 * PNB (Punjab National Bank) auction scraper.
 * Fetches auction listing HTML and parses property/vehicle rows.
 */

import axios from "axios";
import * as cheerio from "cheerio";
import type { RawAuctionItem } from "../services/normalizeAuctionData";
import { scraperLogger } from "./logger";
import { SCRAPER_SOURCES } from "./types";

const BASE_URL = process.env.SCRAPER_PNB_URL || "https://www.pnbeauction.com/";
const LIST_URL = process.env.SCRAPER_PNB_LIST_URL || "https://www.pnbeauction.com/listing";

export const source = SCRAPER_SOURCES.PNB;

export async function runPnbScraper(): Promise<RawAuctionItem[]> {
  const items: RawAuctionItem[] = [];
  try {
    const { data } = await axios.get(LIST_URL, {
      timeout: 30000,
      headers: { "User-Agent": "AuctionBharat/1.0 (Scraper)" },
      validateStatus: () => true,
    });
    const $ = cheerio.load(data);

    $("table tbody tr, .auction-row, .listing-item, .property-card").each((_, el) => {
      const $el = $(el);
      const title =
        $el.find("td:first-child, .title, .property-name, h2, h3").first().text().trim() ||
        $el.text().trim().slice(0, 200);
      const priceText = $el.find(".price, .reserve, td:nth-child(2)").first().text().trim() || "";
      const location = $el.find(".location, .address, td:nth-child(3)").first().text().trim() || "";
      const endDate = $el.find(".end-date, .closing-date, td:nth-child(4)").first().text().trim() || "";
      const link = $el.find("a[href]").attr("href") || "";

      if (!title || title.length < 5) return;

      const fullUrl = link.startsWith("http") ? link : new URL(link, BASE_URL).href;
      items.push({
        title,
        description: `PNB Auction: ${title}. ${location}`.trim(),
        basePrice: priceText || "0",
        sourceUrl: fullUrl,
        source,
        bankName: "Punjab National Bank",
        auctionType: "e-Auction",
        state: location.split(",").pop()?.trim(),
        city: location.split(",")[0]?.trim(),
        endDate: endDate || undefined,
      });
    });

    if (items.length === 0 && $("a[href*='auction'], a[href*='detail']").length > 0) {
      $("a[href*='auction'], a[href*='detail']").each((i, el) => {
        if (i >= 10) return false;
        const $a = $(el);
        const title = $a.text().trim();
        const href = $a.attr("href");
        if (title.length < 10 || !href) return;
        const fullUrl = href.startsWith("http") ? href : new URL(href, BASE_URL).href;
        items.push({
          title: title.slice(0, 200),
          description: `PNB auction: ${title}`,
          basePrice: "0",
          sourceUrl: fullUrl,
          source,
          bankName: "Punjab National Bank",
          auctionType: "e-Auction",
        });
      });
    }

    scraperLogger.info(`PNB scraper fetched ${items.length} raw items`);
  } catch (err) {
    scraperLogger.error("PNB scraper failed", err, { url: LIST_URL });
  }
  return items;
}
