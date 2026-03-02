/**
 * Listing service – business logic for listings, slug generation, duplicate detection.
 */

import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { uniqueSlug } from "../utils/slug";
import type { CreateListingInput, UpdateListingInput, QueryListingInput } from "../validations/listing";

export const LISTING_SELECT = {
  id: true,
  title: true,
  slug: true,
  description: true,
  category: true,
  status: true,
  basePrice: true,
  reservePrice: true,
  currentBid: true,
  bidIncrement: true,
  startDate: true,
  endDate: true,
  address: true,
  state: true,
  city: true,
  pincode: true,
  latitude: true,
  longitude: true,
  source: true,
  sourceUrl: true,
  scrapedAt: true,
  bankName: true,
  auctionType: true,
  isVerified: true,
  isFeatured: true,
  isPaidListing: true,
  viewCount: true,
  metaTitle: true,
  metaDescription: true,
  createdAt: true,
  updatedAt: true,
  userId: true,
  images: { orderBy: { order: "asc" as const } },
  user: { select: { id: true, name: true, email: true } },
} as const;

export async function findDuplicateListing(params: {
  sourceUrl?: string | null;
  title?: string;
  source?: string | null;
  endDate?: Date;
}): Promise<{ id: string } | null> {
  if (params.sourceUrl) {
    const byUrl = await prisma.listing.findFirst({
      where: { sourceUrl: params.sourceUrl },
      select: { id: true },
    });
    if (byUrl) return byUrl;
  }
  if (params.title && params.source && params.endDate) {
    const byTitleSourceEnd = await prisma.listing.findFirst({
      where: {
        title: params.title,
        source: params.source,
        endDate: params.endDate,
      },
      select: { id: true },
    });
    if (byTitleSourceEnd) return byTitleSourceEnd;
  }
  return null;
}

export async function generateUniqueSlug(title: string): Promise<string> {
  const existing = await prisma.listing.findMany({ select: { slug: true } });
  return uniqueSlug(title, existing.map((r) => r.slug));
}

export type CreateListingData = Omit<
  CreateListingInput,
  "source" | "sourceUrl" | "bankName" | "auctionType"
> & {
  userId: string;
  imageUrls?: { url: string; order: number }[];
  status?: string;
  source?: string | null;
  sourceUrl?: string | null;
  scrapedAt?: Date | null;
  bankName?: string | null;
  auctionType?: string | null;
  isVerified?: boolean;
};

export async function createListing(data: CreateListingData) {
  const duplicate = await findDuplicateListing({
    sourceUrl: data.sourceUrl || undefined,
    title: data.title,
    source: data.source ?? undefined,
    endDate: new Date(data.endDate),
  });
  if (duplicate) {
    const listing = await prisma.listing.findUnique({
      where: { id: duplicate.id },
      select: LISTING_SELECT,
    });
    return { existing: true, listing };
  }

  const slug = await generateUniqueSlug(data.title);
  const listing = await prisma.listing.create({
    data: {
      title: data.title,
      slug,
      description: data.description,
      category: data.category,
      status: data.status ?? "DRAFT",
      basePrice: data.basePrice,
      reservePrice: data.reservePrice ?? undefined,
      bidIncrement: data.bidIncrement,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      address: data.address,
      state: data.state,
      city: data.city,
      pincode: data.pincode,
      latitude: data.latitude ?? undefined,
      longitude: data.longitude ?? undefined,
      source: data.source ?? undefined,
      sourceUrl: data.sourceUrl || undefined,
      scrapedAt: data.scrapedAt ?? undefined,
      bankName: data.bankName ?? undefined,
      auctionType: data.auctionType ?? undefined,
      isVerified: data.isVerified ?? false,
      isFeatured: data.isFeatured ?? false,
      metaTitle: data.metaTitle,
      metaDescription: data.metaDescription,
      userId: data.userId,
      images: data.imageUrls?.length ? { create: data.imageUrls } : undefined,
    },
    select: LISTING_SELECT,
  });
  return { existing: false, listing };
}

export async function updateListing(
  id: string,
  data: Partial<UpdateListingInput> & { imageUrls?: { url: string; order: number }[] },
  options?: { userId: string; isAdmin: boolean }
) {
  if (options && !options.isAdmin) {
    const existing = await prisma.listing.findUnique({ where: { id }, select: { userId: true } });
    if (!existing || existing.userId !== options.userId) return null;
  }
  const updatePayload: Prisma.ListingUpdateInput = {
    ...(data.title && { title: data.title }),
    ...(data.description && { description: data.description }),
    ...(data.category && { category: data.category }),
    ...(data.basePrice !== undefined && { basePrice: data.basePrice }),
    ...(data.reservePrice !== undefined && { reservePrice: data.reservePrice }),
    ...(data.bidIncrement !== undefined && { bidIncrement: data.bidIncrement }),
    ...(data.startDate && { startDate: new Date(data.startDate) }),
    ...(data.endDate && { endDate: new Date(data.endDate) }),
    ...(data.address !== undefined && { address: data.address }),
    ...(data.state !== undefined && { state: data.state }),
    ...(data.city !== undefined && { city: data.city }),
    ...(data.pincode !== undefined && { pincode: data.pincode }),
    ...(data.latitude !== undefined && { latitude: data.latitude }),
    ...(data.longitude !== undefined && { longitude: data.longitude }),
    ...(data.isFeatured !== undefined && { isFeatured: data.isFeatured }),
    ...(data.metaTitle !== undefined && { metaTitle: data.metaTitle }),
    ...(data.metaDescription !== undefined && { metaDescription: data.metaDescription }),
    ...(data.status && { status: data.status }),
  };
  if (data.imageUrls?.length) {
    updatePayload.images = { create: data.imageUrls };
  }
  return prisma.listing.update({
    where: { id },
    data: updatePayload,
    select: LISTING_SELECT,
  });
}

export async function getListings(query: QueryListingInput) {
  const where: Prisma.ListingWhereInput = {};
  if (query.category) where.category = query.category;
  if (query.state) where.state = { contains: query.state };
  if (query.city) where.city = { contains: query.city };
  if (query.bankName) where.bankName = { contains: query.bankName };
  if (query.pincode) where.pincode = query.pincode;
  if (query.status) where.status = query.status;
  if (query.featured !== undefined) where.isFeatured = query.featured;
  if (query.search) {
    where.OR = [
      { title: { contains: query.search } },
      { description: { contains: query.search } },
    ];
  }
  const orderBy: Prisma.ListingOrderByWithRelationInput = { [query.sortBy]: query.sortOrder };
  const [listings, total] = await Promise.all([
    prisma.listing.findMany({
      where,
      select: LISTING_SELECT,
      orderBy,
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.listing.count({ where }),
  ]);
  return { listings, total, totalPages: Math.ceil(total / query.limit) };
}

export async function getListingBySlug(slug: string) {
  return prisma.listing.findUnique({
    where: { slug },
    select: LISTING_SELECT,
  });
}

export async function getMyListings(userId: string, page: number, limit: number) {
  const [listings, total] = await Promise.all([
    prisma.listing.findMany({
      where: { userId },
      select: LISTING_SELECT,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.listing.count({ where: { userId } }),
  ]);
  return { listings, total, totalPages: Math.ceil(total / limit) };
}

export async function getFeaturedListings(limit: number) {
  return prisma.listing.findMany({
    where: { isFeatured: true, status: "ACTIVE" },
    select: LISTING_SELECT,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getLocations() {
  const [states, cities] = await Promise.all([
    prisma.listing.groupBy({
      by: ["state"],
      where: { state: { not: null } },
      _count: true,
      orderBy: { _count: { state: "desc" } },
    }),
    prisma.listing.groupBy({
      by: ["city"],
      where: { city: { not: null } },
      _count: true,
      orderBy: { _count: { city: "desc" } },
    }),
  ]);
  return {
    states: states.filter((s) => s.state).map((s) => ({ value: s.state!, count: s._count })),
    cities: cities.filter((c) => c.city).map((c) => ({ value: c.city!, count: c._count })),
  };
}

export async function getBanks() {
  const rows = await prisma.listing.groupBy({
    by: ["bankName"],
    where: { bankName: { not: null } },
    _count: { bankName: true },
  });
  return rows.filter((r) => r.bankName).map((r) => r.bankName!);
}

export async function incrementViewCount(id: string) {
  return prisma.listing.update({
    where: { id },
    data: { viewCount: { increment: 1 } },
  });
}

export async function deleteListing(id: string, options?: { userId: string; isAdmin: boolean }) {
  if (options && !options.isAdmin) {
    const existing = await prisma.listing.findUnique({ where: { id }, select: { userId: true } });
    if (!existing || existing.userId !== options.userId) return false;
  }
  await prisma.listing.delete({ where: { id } });
  return true;
}
