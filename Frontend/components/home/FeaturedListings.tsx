"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { listingsApi } from "@/lib/api";
import { Listing } from "@/types";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, formatDate, getTimeLeft } from "@/lib/utils";
import { Clock } from "lucide-react";
import { CountdownBadge } from "@/components/listings/CountdownBadge";

export function FeaturedListings() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listingsApi.featured().then((res) => {
      setListings(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <Skeleton className="h-44 w-full rounded-t-lg" />
            <CardContent className="pt-4">
              <Skeleton className="h-5 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!listings.length) {
    return (
      <p className="text-muted-foreground text-center py-8">No featured listings yet.</p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {listings.map((listing) => {
        const img = listing.images?.[0]?.url;
        const current = Number(listing.currentBid ?? listing.basePrice);
        const timeLeft = getTimeLeft(listing.endDate);
        return (
          <Card key={listing.id} className="overflow-hidden hover:shadow-md transition-shadow">
            <Link href={`/listings/${listing.slug}`} className="block">
              <div className="relative aspect-[4/3] bg-muted">
                {img ? (
                  <img
                    src={img}
                    alt={listing.title}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    No image
                  </div>
                )}
                <div className="absolute top-2 left-2">
                  <CountdownBadge endDate={listing.endDate} />
                </div>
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
              <p className="text-lg font-semibold text-primary mt-1">
                {formatPrice(current)}
              </p>
              {listing.city && (
                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                  <Clock className="h-3.5 w-3.5" />
                  Ends {formatDate(listing.endDate)}
                </p>
              )}
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full" size="sm">
                <Link href={`/listings/${listing.slug}`}>View details</Link>
              </Button>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
