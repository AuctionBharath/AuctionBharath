import { MetadataRoute } from "next";
import { serverApi } from "@/lib/api-server";
import { getBaseUrl, formatUrlSegment, categoryToSegment } from "@/lib/seo-utils";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getBaseUrl();
  const entries: MetadataRoute.Sitemap = [];

  entries.push({ url: base, lastModified: new Date(), changeFrequency: "daily", priority: 1 });

  try {
    const [locations, categories, banks, listRes] = await Promise.all([
      serverApi.listings.locations(),
      serverApi.categories.list(),
      serverApi.listings.banks().catch(() => [] as string[]),
      serverApi.listings.list({ status: "ACTIVE", limit: 500, page: 1 }),
    ]);

    for (const s of locations.states || []) {
      const segment = formatUrlSegment(s.value);
      if (segment)
        entries.push({
          url: `${base}/state/${segment}`,
          lastModified: new Date(),
          changeFrequency: "daily",
          priority: 0.9,
        });
    }
    for (const c of locations.cities || []) {
      const segment = formatUrlSegment(c.value);
      if (segment)
        entries.push({
          url: `${base}/city/${segment}`,
          lastModified: new Date(),
          changeFrequency: "daily",
          priority: 0.9,
        });
    }
    for (const cat of categories || []) {
      const segment = categoryToSegment(cat.value);
      entries.push({
        url: `${base}/category/${segment}`,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 0.9,
      });
    }
    for (const bank of banks || []) {
      const segment = formatUrlSegment(bank);
      if (segment)
        entries.push({
          url: `${base}/bank/${segment}`,
          lastModified: new Date(),
          changeFrequency: "daily",
          priority: 0.8,
        });
    }
    for (const listing of listRes.listings || []) {
      const slug = (listing as { slug?: string }).slug;
      if (slug)
        entries.push({
          url: `${base}/listings/${slug}`,
          lastModified: new Date(),
          changeFrequency: "weekly",
          priority: 0.7,
        });
    }
  } catch (_) {
    // still return homepage and basic entries
  }

  return entries;
}
