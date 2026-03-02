/**
 * Normalizes raw scraped auction data for consistent storage.
 * - Cleans prices (Rs, commas, lakhs/crores)
 * - Standardizes city/state names (Indian states/cities)
 * - Generates slug from title
 * - Auto-assigns category from title/description keywords
 */

import { slugify } from "../utils/slug";

export type AuctionCategory =
  | "BANK_SEIZED_PROPERTIES"
  | "RESIDENTIAL_PROPERTIES"
  | "COMMERCIAL_PROPERTIES"
  | "VEHICLES"
  | "INSURANCE_TOTAL_LOSS_VEHICLES"
  | "GOLD_AUCTIONS"
  | "SCRAP_AUCTIONS"
  | "MACHINERY_AUCTIONS"
  | "GOVERNMENT_E_AUCTIONS"
  | "NBFC_AUCTIONS"
  | "SARFAESI_AUCTIONS";

export interface RawAuctionItem {
  title: string;
  description?: string;
  basePrice: string | number;
  reservePrice?: string | number;
  bidIncrement?: string | number;
  startDate?: string | Date;
  endDate?: string | Date;
  address?: string;
  state?: string;
  city?: string;
  pincode?: string;
  sourceUrl: string;
  source: string;
  bankName?: string;
  auctionType?: string;
  imageUrls?: string[];
}

export interface NormalizedAuctionData {
  title: string;
  description: string;
  category: AuctionCategory;
  basePrice: number;
  reservePrice?: number;
  bidIncrement: number;
  startDate: Date;
  endDate: Date;
  address?: string;
  state?: string;
  city?: string;
  pincode?: string;
  sourceUrl: string;
  source: string;
  bankName?: string;
  auctionType?: string;
  slug: string;
  imageUrls?: { url: string; order: number }[];
}

/** Indian state name normalization (common abbreviations → full name). */
const STATE_MAP: Record<string, string> = {
  ap: "Andhra Pradesh",
  "andhra pradesh": "Andhra Pradesh",
  tg: "Telangana",
  telangana: "Telangana",
  ts: "Telangana",
  maharashtra: "Maharashtra",
  mh: "Maharashtra",
  karnataka: "Karnataka",
  ka: "Karnataka",
  tn: "Tamil Nadu",
  "tamil nadu": "Tamil Nadu",
  kerala: "Kerala",
  kl: "Kerala",
  dl: "Delhi",
  delhi: "Delhi",
  "new delhi": "Delhi",
  up: "Uttar Pradesh",
  "uttar pradesh": "Uttar Pradesh",
  wb: "West Bengal",
  "west bengal": "West Bengal",
  gj: "Gujarat",
  gujarat: "Gujarat",
  rj: "Rajasthan",
  rajasthan: "Rajasthan",
  mp: "Madhya Pradesh",
  "madhya pradesh": "Madhya Pradesh",
  hr: "Haryana",
  haryana: "Haryana",
  pb: "Punjab",
  punjab: "Punjab",
};

/** City name: trim and title-case. */
function normalizeCity(city: string | undefined): string | undefined {
  if (!city || !city.trim()) return undefined;
  return city.trim().replace(/\s+/g, " ");
}

function normalizeState(state: string | undefined): string | undefined {
  if (!state || !state.trim()) return undefined;
  const key = state.trim().toLowerCase();
  return STATE_MAP[key] || state.trim();
}

/**
 * Parse price string (e.g. "Rs 10,00,000", "10 Lakh", "1.5 Crore", "₹50,000").
 */
export function cleanPrice(value: string | number | undefined): number {
  if (typeof value === "number" && !Number.isNaN(value)) return Math.max(0, value);
  if (value === undefined || value === null || value === "") return 0;
  const str = String(value)
    .replace(/₹|Rs\.?|INR|/gi, "")
    .replace(/,/g, "")
    .trim();
  const lower = str.toLowerCase();
  const num = parseFloat(str.replace(/[^\d.-]/g, "")) || 0;
  if (lower.includes("crore") || lower.includes("cr")) return num * 1e7;
  if (lower.includes("lac") || lower.includes("lakh") || lower.includes("l")) return num * 1e5;
  return num;
}

/**
 * Assign category from title and description using keywords.
 */
function assignCategory(title: string, description: string): AuctionCategory {
  const text = `${title} ${description}`.toLowerCase();
  if (/\b(sarfaesi|sarfaesi act)\b/i.test(text)) return "SARFAESI_AUCTIONS";
  if (/\b(nbfc|non.banking)\b/i.test(text)) return "NBFC_AUCTIONS";
  if (/\b(govt|government|e-auction|eauction)\b/i.test(text)) return "GOVERNMENT_E_AUCTIONS";
  if (/\b(gold|24k|22k|sovereign)\b/i.test(text)) return "GOLD_AUCTIONS";
  if (/\b(vehicle|car|bike|truck|motor)\b/i.test(text)) {
    if (/\b(total loss|write.off|insurance)\b/i.test(text)) return "INSURANCE_TOTAL_LOSS_VEHICLES";
    return "VEHICLES";
  }
  if (/\b(machinery|cnc|equipment|industrial)\b/i.test(text)) return "MACHINERY_AUCTIONS";
  if (/\b(scrap|metal|waste)\b/i.test(text)) return "SCRAP_AUCTIONS";
  if (/\b(commercial|shop|office|plot|warehouse)\b/i.test(text)) return "COMMERCIAL_PROPERTIES";
  if (/\b(bank seized|auction by bank)\b/i.test(text)) return "BANK_SEIZED_PROPERTIES";
  if (/\b(residential|flat|apartment|house|villa|bhk)\b/i.test(text)) return "RESIDENTIAL_PROPERTIES";
  return "BANK_SEIZED_PROPERTIES";
}

/**
 * Parse date string (ISO, DD/MM/YYYY, DD-MM-YYYY, etc.).
 */
function parseDate(value: string | Date | undefined, fallback: Date): Date {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (!value || typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  const iso = new Date(trimmed);
  if (!Number.isNaN(iso.getTime())) return iso;
  const [d, m, y] = trimmed.split(/[/-]/).map(Number);
  if (y && m && d) {
    const parsed = new Date(y, m - 1, d);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return fallback;
}

/**
 * Normalize a single raw auction item into the shape expected by ingestScrapedListing.
 */
export function normalizeAuctionData(raw: RawAuctionItem): NormalizedAuctionData {
  const now = new Date();
  const endDate = parseDate(raw.endDate, new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000));
  const startDate = parseDate(raw.startDate, new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000));
  const basePrice = cleanPrice(raw.basePrice);
  const reservePrice = raw.reservePrice !== undefined ? cleanPrice(raw.reservePrice) : undefined;
  const bidIncrement = raw.bidIncrement !== undefined
    ? cleanPrice(raw.bidIncrement)
    : Math.max(1000, Math.floor(basePrice * 0.01));

  const title = raw.title?.trim() || "Untitled Auction";
  const description = raw.description?.trim() || title;
  const category = assignCategory(title, description);
  const slug = slugify(title) || "auction";

  const imageUrls =
    raw.imageUrls?.map((url, i) => ({ url: url.trim(), order: i })).filter((o) => o.url) || undefined;

  return {
    title,
    description,
    category,
    basePrice,
    reservePrice,
    bidIncrement,
    startDate,
    endDate,
    address: raw.address?.trim() || undefined,
    state: normalizeState(raw.state),
    city: normalizeCity(raw.city),
    pincode: raw.pincode?.replace(/\D/g, "").slice(0, 6) || undefined,
    sourceUrl: raw.sourceUrl,
    source: raw.source,
    bankName: raw.bankName?.trim() || undefined,
    auctionType: raw.auctionType?.trim() || undefined,
    slug,
    imageUrls,
  };
}
