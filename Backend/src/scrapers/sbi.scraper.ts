/**
 * SBI (State Bank of India) e-auction scraper.
 * Fetches HTML listing page and parses auction rows.
 */

import axios from "axios";
import * as cheerio from "cheerio";
import type { RawAuctionItem } from "../services/normalizeAuctionData";
import { scraperLogger } from "./logger";
import { SCRAPER_SOURCES } from "./types";

const BASE_URL = process.env.SCRAPER_SBI_URL || "https://www.sbi.co.in/";
const LIST_URL = process.env.SCRAPER_SBI_LIST_URL || "https://www.sbi.co.in/web/auction-property";

export const source = SCRAPER_SOURCES.SBI;

export async function runSbiScraper(): Promise<RawAuctionItem[]> {
  const items: RawAuctionItem[] = [];
  try {
    const { data } = await axios.get(LIST_URL, {
      timeout: 30000,
      headers: { "User-Agent": "AuctionBharat/1.0 (Scraper)" },
      validateStatus: () => true,
    });
    const $ = cheerio.load(data);

    // Adapt selectors to actual SBI auction page structure when available.
    // Example: table rows or .auction-item cards.
    $("table tbody tr, .auction-item, .property-item, [data-auction]").each((_, el) => {
      const $el = $(el);
      const title =
        $el.find("td:nth-child(2), .title, .property-title, h3, a").first().text().trim() ||
        $el.text().trim().slice(0, 200);
      const priceText =
        $el.find("td:nth-child(3), .price, .base-price, .amount").first().text().trim() || "";
      const location =
        $el.find("td:nth-child(4), .location, .city, .address").first().text().trim() || "";
      const endDateText =
        $el.find("td:nth-child(5), .end-date, .date").first().text().trim() || "";
      const link = $el.find("a[href]").attr("href") || "";

      if (!title || title.length < 5) return;

      const fullUrl = link.startsWith("http") ? link : new URL(link, BASE_URL).href;
      items.push({
        title,
        description: `SBI e-Auction: ${title}. ${location}`.trim(),
        basePrice: priceText || "0",
        sourceUrl: fullUrl,
        source,
        bankName: "State Bank of India",
        auctionType: "e-Auction",
        state: location.split(",").pop()?.trim(),
        city: location.split(",")[0]?.trim(),
        endDate: endDateText || undefined,
      });
    });

    // Fallback: if no structured rows, try to extract from any links/headings (demo data).
    if (items.length === 0 && $("a[href*='auction'], a[href*='property']").length > 0) {
      $("a[href*='auction'], a[href*='property']").each((i, el) => {
        if (i >= 10) return false;
        const $a = $(el);
        const title = $a.text().trim();
        const href = $a.attr("href");
        if (title.length < 10 || !href) return;
        const fullUrl = href.startsWith("http") ? href : new URL(href, BASE_URL).href;
        items.push({
          title: title.slice(0, 200),
          description: `SBI auction: ${title}`,
          basePrice: "0",
          sourceUrl: fullUrl,
          source,
          bankName: "State Bank of India",
          auctionType: "e-Auction",
        });
      });
    }

    scraperLogger.info(`SBI scraper fetched ${items.length} raw items`);
  } catch (err) {
    scraperLogger.error("SBI scraper failed", err, { url: LIST_URL });
  }
  return items;
}
