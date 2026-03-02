"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { categoriesApi } from "@/lib/api";
import { Listing } from "@/types";
import { ListingCard } from "@/components/listings/ListingCard";
import { Skeleton } from "@/components/ui/skeleton";
import { CATEGORY_LABELS } from "@/types";

export default function CategoryListingsPage() {
  const params = useParams();
  const category = params.category as string;
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoriesApi.listings(category).then((res) => {
      setListings(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [category]);

  const label = CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS] || category.replace(/_/g, " ");

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">{label}</h1>
      <p className="text-muted-foreground mb-6">
        Active auctions in this category.
      </p>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-80 rounded-lg" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <p className="text-muted-foreground text-center py-12">No listings in this category yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
