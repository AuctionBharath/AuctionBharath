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

export type AuctionStatus = "DRAFT" | "ACTIVE" | "CLOSED" | "CANCELLED";

export interface ListingImage {
  id: string;
  url: string;
  order: number;
}

export interface Listing {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: AuctionCategory;
  status: AuctionStatus;
  basePrice: string | number;
  currentBid?: string | number | null;
  bidIncrement: string | number;
  startDate: string;
  endDate: string;
  address?: string | null;
  state?: string | null;
  city?: string | null;
  pincode?: string | null;
  latitude?: string | number | null;
  longitude?: string | number | null;
  isFeatured: boolean;
  isPaidListing?: boolean;
  viewCount?: number;
  metaTitle?: string | null;
  metaDescription?: string | null;
  bankName?: string | null;
  source?: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
  images: ListingImage[];
  user?: { id: string; name: string; email?: string };
  isFavorite?: boolean;
}

export interface PaginatedResponse<T> {
  listings: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const CATEGORY_LABELS: Record<AuctionCategory, string> = {
  BANK_SEIZED_PROPERTIES: "Bank Seized Properties",
  RESIDENTIAL_PROPERTIES: "Residential Properties",
  COMMERCIAL_PROPERTIES: "Commercial Properties",
  VEHICLES: "Vehicles",
  INSURANCE_TOTAL_LOSS_VEHICLES: "Insurance Total Loss Vehicles",
  GOLD_AUCTIONS: "Gold Auctions",
  SCRAP_AUCTIONS: "Scrap Auctions",
  MACHINERY_AUCTIONS: "Machinery Auctions",
  GOVERNMENT_E_AUCTIONS: "Government e-Auctions",
  NBFC_AUCTIONS: "NBFC Auctions",
  SARFAESI_AUCTIONS: "SARFAESI Auctions",
};
