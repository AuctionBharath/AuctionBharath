/**
 * SEO URL and metadata utilities. Safe for server (no client-only code).
 */

const SITE_NAME = "Auction Bharat";

/**
 * Convert display name to URL segment: lowercase, spaces/special to hyphen.
 * e.g. "Andhra Pradesh" -> "andhra-pradesh", "Vijayawada" -> "vijayawada"
 */
export function formatUrlSegment(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Convert URL segment back to title case for display.
 * e.g. "andhra-pradesh" -> "Andhra Pradesh"
 */
export function segmentToTitle(segment: string): string {
  return segment
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

/**
 * Base URL for canonical, OG, sitemap. Prefer env in production.
 */
export function getBaseUrl(): string {
  if (typeof process.env.NEXT_PUBLIC_APP_URL === "string" && process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  if (typeof process.env.VERCEL_URL === "string") {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

export function getSiteName(): string {
  return SITE_NAME;
}

/** URL segment to category enum, e.g. "bank-seized-properties" -> "BANK_SEIZED_PROPERTIES" */
export function categorySegmentToEnum(segment: string): string | null {
  const key = segment
    .toLowerCase()
    .replace(/-/g, "_")
    .toUpperCase();
  const valid = [
    "BANK_SEIZED_PROPERTIES",
    "RESIDENTIAL_PROPERTIES",
    "COMMERCIAL_PROPERTIES",
    "VEHICLES",
    "INSURANCE_TOTAL_LOSS_VEHICLES",
    "GOLD_AUCTIONS",
    "SCRAP_AUCTIONS",
    "MACHINERY_AUCTIONS",
    "GOVERNMENT_E_AUCTIONS",
    "NBFC_AUCTIONS",
    "SARFAESI_AUCTIONS",
  ];
  return valid.includes(key) ? key : null;
}

/** Category enum to URL segment, e.g. "BANK_SEIZED_PROPERTIES" -> "bank-seized-properties" */
export function categoryToSegment(category: string): string {
  return category.toLowerCase().replace(/_/g, "-");
}
