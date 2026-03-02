/**
 * Newspaper / classifieds scraper.
 * Parses HTML pages or PDF notices (e.g. auction ads in newspapers).
 */

import axios from "axios";
import * as cheerio from "cheerio";
import pdfParse from "pdf-parse";
import type { RawAuctionItem } from "../services/normalizeAuctionData";
import { scraperLogger } from "./logger";
import { SCRAPER_SOURCES } from "./types";

const BASE_URL = process.env.SCRAPER_NEWSPAPER_URL || "https://example.com/classifieds";
const LIST_URL = process.env.SCRAPER_NEWSPAPER_LIST_URL || "https://example.com/auctions";

export const source = SCRAPER_SOURCES.NEWSPAPER;

async function parsePdfUrl(url: string): Promise<RawAuctionItem[]> {
  const items: RawAuctionItem[] = [];
  try {
    const { data } = await axios.get<ArrayBuffer>(url, {
      timeout: 30000,
      responseType: "arraybuffer",
      headers: { "User-Agent": "AuctionBharat/1.0 (Scraper)" },
      validateStatus: () => true,
    });
    const pdf = await pdfParse(Buffer.from(data));
    const text = pdf.text || "";
    if (text.length > 50) {
      const lines = text.split(/\n/).filter((l) => l.trim().length > 10);
      const title = lines[0]?.trim().slice(0, 200) || "PDF Auction Notice";
      items.push({
        title,
        description: text.slice(0, 2000),
        basePrice: "0",
        sourceUrl: url,
        source,
        auctionType: "Newspaper/Classified (PDF)",
      });
    }
  } catch (err) {
    scraperLogger.error("PDF parse failed", err, { url });
  }
  return items;
}

export async function runNewspaperScraper(): Promise<RawAuctionItem[]> {
  const items: RawAuctionItem[] = [];
  try {
    if (LIST_URL.toLowerCase().endsWith(".pdf")) {
      return parsePdfUrl(LIST_URL);
    }
    const { data } = await axios.get(LIST_URL, {
      timeout: 30000,
      headers: { "User-Agent": "AuctionBharat/1.0 (Scraper)" },
      validateStatus: () => true,
    });
    const $ = cheerio.load(data);

    $(".classified-item, .auction-ad, .listing, article").each((_, el) => {
      const $el = $(el);
      const title =
        $el.find("h2, h3, .title, .heading").first().text().trim() ||
        $el.text().trim().slice(0, 200);
      const body = $el.find(".body, .content, .description").first().text().trim() || "";
      const priceText = $el.find(".price, .amount").first().text().trim() || "";
      const link = $el.find("a[href]").attr("href") || "";

      if (!title || title.length < 5) return;

      const fullUrl = link.startsWith("http") ? link : new URL(link, BASE_URL).href;
      const description = body ? `${title}. ${body}`.slice(0, 1000) : title;

      items.push({
        title,
        description,
        basePrice: priceText || "0",
        sourceUrl: fullUrl,
        source,
        auctionType: "Newspaper/Classified",
        endDate: undefined,
      });
    });

    scraperLogger.info(`Newspaper scraper fetched ${items.length} raw items`);
  } catch (err) {
    scraperLogger.error("Newspaper scraper failed", err, { url: LIST_URL });
  }
  return items;
}
