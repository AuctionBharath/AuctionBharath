/**
 * Shared types for the scraper engine.
 */

import type { RawAuctionItem } from "../services/normalizeAuctionData";

export const SCRAPER_SOURCES = {
  SBI: "SBI",
  PNB: "PNB",
  MSTC: "MSTC",
  IBAPI: "IBAPI",
  NEWSPAPER: "NEWSPAPER",
} as const;

export type ScraperSource = (typeof SCRAPER_SOURCES)[keyof typeof SCRAPER_SOURCES];

export interface ScraperResult {
  source: ScraperSource;
  success: boolean;
  scraped: number;
  duplicates: number;
  errors: number;
  message?: string;
  details?: Array<{ title: string; status: "saved" | "duplicate" | "error"; error?: string }>;
}

export interface ScraperRunResult {
  source: string;
  success: boolean;
  scraped: number;
  duplicates: number;
  errors: number;
  message?: string;
  durationMs: number;
}

/** Contract for each scraper module: fetch → parse → return raw items. */
export type ScraperFn = () => Promise<RawAuctionItem[]>;
