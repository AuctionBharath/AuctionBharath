import { z } from "zod";

const categoryEnum = z.enum([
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
]);

const statusEnum = z.enum(["DRAFT", "ACTIVE", "CLOSED", "CANCELLED"]);

export const createListingSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  category: categoryEnum,
  basePrice: z.coerce.number().positive("Base price must be positive"),
  reservePrice: z.coerce.number().nonnegative().optional(),
  bidIncrement: z.coerce.number().nonnegative("Bid increment must be non-negative"),
  startDate: z.string(),
  endDate: z.string(),
  address: z.string().optional(),
  state: z.string().optional(),
  city: z.string().optional(),
  pincode: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  source: z.string().optional(),
  sourceUrl: z.string().url().optional().or(z.literal("")).transform((v) => (v === "" ? undefined : v)),
  bankName: z.string().optional(),
  auctionType: z.string().optional(),
  isVerified: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
});

export const updateListingSchema = createListingSchema.partial().extend({
  status: statusEnum.optional(),
  reservePrice: z.coerce.number().nonnegative().optional(),
});

export const queryListingSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(12),
  category: categoryEnum.optional(),
  state: z.string().optional(),
  city: z.string().optional(),
  bankName: z.string().optional(),
  pincode: z.string().optional(),
  search: z.string().optional(),
  status: z.enum(["ACTIVE", "CLOSED", "DRAFT"]).optional(),
  sortBy: z.enum(["createdAt", "endDate", "basePrice", "currentBid"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
  featured: z.coerce.boolean().optional(),
});

export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;
export type QueryListingInput = z.infer<typeof queryListingSchema>;
