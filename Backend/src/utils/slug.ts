/**
 * Slug generator utility for production-safe URL slugs.
 * - Normalizes Unicode-friendly text to ASCII-safe slug
 * - Ensures uniqueness against existing slugs (pass existing list or use with DB)
 */

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Generate a unique slug from a base string and list of existing slugs.
 * Appends -1, -2, ... until unique.
 */
export function uniqueSlug(base: string, existingSlugs: string[]): string {
  let slug = slugify(base);
  if (!slug) slug = "listing";
  let counter = 1;
  while (existingSlugs.includes(slug)) {
    slug = `${slugify(base) || "listing"}-${counter}`;
    counter++;
  }
  return slug;
}

/**
 * Generate a short unique suffix (timestamp + random) for deduplication.
 * Useful when base title is generic (e.g. "Property Auction").
 */
export function slugSuffix(): string {
  const t = Date.now().toString(36);
  const r = Math.random().toString(36).slice(2, 6);
  return `${t}-${r}`;
}

/**
 * Recommended: generate slug from title with optional suffix for uniqueness.
 * Use with uniqueSlug() when persisting to avoid collisions.
 */
export function generateSlugFromTitle(title: string, addSuffix = false): string {
  const base = slugify(title);
  if (!base) return addSuffix ? `listing-${slugSuffix()}` : "listing";
  return addSuffix ? `${base}-${slugSuffix()}` : base;
}
