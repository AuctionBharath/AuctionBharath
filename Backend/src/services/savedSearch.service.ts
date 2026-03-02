/**
 * Saved search service – CRUD and match logic for alert emails.
 */

import { prisma } from "../lib/prisma";

export interface CreateSavedSearchInput {
  userId: string;
  state?: string;
  city?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
}

export async function createSavedSearch(data: CreateSavedSearchInput) {
  return prisma.savedSearch.create({
    data: {
      userId: data.userId,
      state: data.state,
      city: data.city,
      category: data.category,
      minPrice: data.minPrice,
      maxPrice: data.maxPrice,
    },
  });
}

export async function getSavedSearchesByUser(userId: string) {
  return prisma.savedSearch.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function deleteSavedSearch(id: string, userId: string) {
  await prisma.savedSearch.deleteMany({
    where: { id, userId },
  });
}

/**
 * Match listings against a saved search (state, city, category, price range).
 */
export function listingMatchesSearch(
  listing: { state?: string | null; city?: string | null; category: string; basePrice: unknown },
  search: { state?: string | null; city?: string | null; category?: string | null; minPrice?: number | null; maxPrice?: number | null }
): boolean {
  if (search.state && listing.state?.toLowerCase() !== search.state.toLowerCase()) return false;
  if (search.city && listing.city?.toLowerCase() !== search.city.toLowerCase()) return false;
  if (search.category && listing.category !== search.category) return false;
  const price = Number(listing.basePrice);
  if (search.minPrice != null && price < search.minPrice) return false;
  if (search.maxPrice != null && price > search.maxPrice) return false;
  return true;
}

/**
 * Get new listings created since a given date (for daily alert job).
 */
export async function getNewListingsSince(since: Date, limit: number) {
  return prisma.listing.findMany({
    where: { createdAt: { gte: since }, status: "ACTIVE" },
    select: {
      id: true,
      title: true,
      slug: true,
      category: true,
      state: true,
      city: true,
      basePrice: true,
      endDate: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
