/**
 * MSTC (Metal Scrap Trading Corporation) e-auction scraper.
 */

import axios from "axios";
import * as cheerio from "cheerio";
import type { RawAuctionItem } from "../services/normalizeAuctionData";
import { scraperLogger } from "./logger";
import { SCRAPER_SOURCES } from "./types";

const BASE_URL = process.env.SCRAPER_MSTC_URL || "https://www.mstcindia.co.in/";
const LIST_URL = process.env.SCRAPER_MSTC_LIST_URL || "https://www.mstcindia.co.in/listing";

export const source = SCRAPER_SOURCES.MSTC;

export async function runMstcScraper(): Promise<RawAuctionItem[]> {
  const items: RawAuctionItem[] = [];
  try {
    const { data } = await axios.get(LIST_URL, {
      timeout: 30000,
      headers: { "User-Agent": "AuctionBharat/1.0 (Scraper)" },
      validateStatus: () => true,
    });
    const $ = cheerio.load(data);

    $("table tbody tr, .auction-item, .tender-item, .lot-item").each((_, el) => {
      const $el = $(el);
      const title =
        $el.find("td:nth-child(2), .title, .lot-title, .description").first().text().trim() ||
        $el.text().trim().slice(0, 200);
      const priceText = $el.find(".price, .emd, .value, td:nth-child(3)").first().text().trim() || "";
      const endDate = $el.find(".end-date, .closing, td:nth-child(4)").first().text().trim() || "";
      const link = $el.find("a[href]").attr("href") || "";

      if (!title || title.length < 5) return;

      const fullUrl = link.startsWith("http") ? link : new URL(link, BASE_URL).href;
      items.push({
        title,
        description: `MSTC e-Auction: ${title}`.trim(),
        basePrice: priceText || "0",
        sourceUrl: fullUrl,
        source,
        auctionType: "e-Auction",
        endDate: endDate || undefined,
      });
    });

    if (items.length === 0 && $("a[href*='auction'], a[href*='tender']").length > 0) {
      $("a[href*='auction'], a[href*='tender']").each((i, el) => {
        if (i >= 10) return false;
        const $a = $(el);
        const title = $a.text().trim();
        const href = $a.attr("href");
        if (title.length < 10 || !href) return;
        const fullUrl = href.startsWith("http") ? href : new URL(href, BASE_URL).href;
        items.push({
          title: title.slice(0, 200),
          description: `MSTC auction: ${title}`,
          basePrice: "0",
          sourceUrl: fullUrl,
          source,
          auctionType: "e-Auction",
        });
      });
    }

    scraperLogger.info(`MSTC scraper fetched ${items.length} raw items`);
  } catch (err) {
    scraperLogger.error("MSTC scraper failed", err, { url: LIST_URL });
  }
  return items;
}
