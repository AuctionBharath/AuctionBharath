"use client";

import Link from "next/link";
import { Listing } from "@/types";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatPrice, formatDate } from "@/lib/utils";
import { CountdownBadge } from "./CountdownBadge";
import { Heart } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { useState } from "react";
import { favoritesApi } from "@/lib/api";

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const { user, token } = useAuthStore();
  const [isFavorite, setIsFavorite] = useState(!!listing.isFavorite);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!token) return;
    try {
      if (isFavorite) {
        await favoritesApi.remove(listing.id);
        setIsFavorite(false);
      } else {
        await favoritesApi.add(listing.id);
        setIsFavorite(true);
      }
    } catch (_) {}
  };

  const img = listing.images?.[0]?.url;
  const current = Number(listing.currentBid ?? listing.basePrice);

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <Link href={`/listings/${listing.slug}`} className="block relative">
        <div className="relative aspect-[4/3] bg-muted">
          {img ? (
            <img src={img} alt={listing.title} className="object-cover w-full h-full" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              No image
            </div>
          )}
          <div className="absolute top-2 left-2">
            <CountdownBadge endDate={listing.endDate} />
          </div>
          {user && (
            <button
              type="button"
              onClick={toggleFavorite}
              className="absolute top-2 right-2 rounded-full bg-background/80 p-1.5 hover:bg-background"
              aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            >
              <Heart
                className={`h-5 w-5 ${isFavorite ? "fill-primary text-primary" : ""}`}
              />
            </button>
          )}
        </div>
      </Link>
      <CardContent className="pt-4">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">
          {listing.category.replace(/_/g, " ")}
        </p>
        <Link href={`/listings/${listing.slug}`}>
          <h3 className="font-semibold line-clamp-2 hover:text-primary transition-colors">
            {listing.title}
          </h3>
        </Link>
        <p className="text-lg font-semibold text-primary mt-1">{formatPrice(current)}</p>
        {(listing.city || listing.state) && (
          <p className="text-sm text-muted-foreground">
            {[listing.city, listing.state].filter(Boolean).join(", ")}
          </p>
        )}
        <p className="text-xs text-muted-foreground mt-1">Ends {formatDate(listing.endDate)}</p>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full" size="sm">
          <Link href={`/listings/${listing.slug}`}>View details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
