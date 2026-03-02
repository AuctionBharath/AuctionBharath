"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { listingsApi } from "@/lib/api";
import { Listing } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice, formatDate } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export default function SellerDashboardPage() {
  const router = useRouter();
  const { user, token } = useAuthStore();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      router.push("/login");
      return;
    }
    listingsApi.myListings({ limit: 50 }).then((res) => {
      const data = res.data as { listings: Listing[] };
      setListings(data.listings);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [token, router]);

  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">My Listings</h1>
        <Button asChild>
          <Link href="/dashboard/seller/new">Add listing</Link>
        </Button>
      </div>
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">You haven&apos;t created any listings yet.</p>
            <Button asChild>
              <Link href="/dashboard/seller/new">Create first listing</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {listings.map((listing) => (
            <Card key={listing.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="flex-1 min-w-0">
                  <Link href={`/listings/${listing.slug}`} className="font-medium hover:text-primary">
                    {listing.title}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(listing.currentBid ?? listing.basePrice)} · {listing.status} · Ends{" "}
                    {formatDate(listing.endDate)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/listings/${listing.slug}`}>View</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
