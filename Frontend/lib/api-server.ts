/**
 * Server-side only API client. Use in Server Components, generateMetadata, sitemap.
 * No cookies/localStorage; public endpoints only.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const BASE = `${API_URL}/api`;

async function get<T>(path: string, params?: Record<string, string | number | boolean>): Promise<T> {
  const url = new URL(path, BASE);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));
  }
  const res = await fetch(url.toString(), {
    next: { revalidate: 300 },
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

export interface ListingListResponse {
  listings: Array<{
    id: string;
    slug: string;
    title: string;
    description?: string;
    category?: string;
    state?: string | null;
    city?: string | null;
    bankName?: string | null;
    basePrice?: string | number;
    currentBid?: string | number | null;
    bidIncrement?: string | number;
    startDate?: string;
    endDate?: string;
    address?: string | null;
    images?: { id: string; url: string; order: number }[];
    status?: string;
    isFeatured?: boolean;
  }>;
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export const serverApi = {
  listings: {
    list: (params?: {
      page?: number;
      limit?: number;
      state?: string;
      city?: string;
      category?: string;
      bankName?: string;
      status?: string;
    }) =>
      get<ListingListResponse>("/listings", params as Record<string, string | number>),
    getBySlug: (slug: string) =>
      get<ListingListResponse["listings"][0] & { metaTitle?: string | null; metaDescription?: string | null; isFavorite?: boolean }>(`/listings/${slug}`),
    locations: () =>
      get<{ states: { value: string }[]; cities: { value: string }[] }>("/listings/locations"),
    banks: () => get<string[]>("/listings/banks"),
    featured: () =>
      get<ListingListResponse["listings"]>("/listings/featured"),
  },
  categories: {
    list: () =>
      get<{ value: string; label: string }[]>("/categories"),
    listings: (category: string) =>
      get<ListingListResponse["listings"]>(`/categories/${category}/listings`),
  },
};
