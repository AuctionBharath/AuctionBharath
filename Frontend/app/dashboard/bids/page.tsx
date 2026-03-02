"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { bidsApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice, formatDate } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface BidWithListing {
  id: string;
  amount: string | number;
  createdAt: string;
  listing: {
    id: string;
    title: string;
    slug: string;
    category: string;
    status: string;
    endDate: string;
    currentBid: string | number | null;
    images: { url: string }[];
  };
}

export default function MyBidsPage() {
  const router = useRouter();
  const { token } = useAuthStore();
  const [bids, setBids] = useState<BidWithListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      router.push("/login");
      return;
    }
    bidsApi.my().then((res) => {
      setBids(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [token, router]);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">My Bids</h1>
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      ) : bids.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">You haven&apos;t placed any bids yet.</p>
            <Button asChild>
              <Link href="/listings">Browse auctions</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {bids.map((bid) => (
            <Card key={bid.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div>
                  <Link
                    href={`/listings/${bid.listing.slug}`}
                    className="font-medium hover:text-primary"
                  >
                    {bid.listing.title}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    Your bid: {formatPrice(bid.amount)} · {bid.listing.status} · Ends{" "}
                    {formatDate(bid.listing.endDate)}
                  </p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/listings/${bid.listing.slug}`}>View listing</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
