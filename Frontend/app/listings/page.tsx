"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { listingsApi } from "@/lib/api";
import { Listing } from "@/types";
import { ListingCard } from "@/components/listings/ListingCard";
import { FilterSidebar } from "@/components/listings/FilterSidebar";
import { Skeleton } from "@/components/ui/skeleton";

export default function ListingsPage() {
  const searchParams = useSearchParams();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [filters, setFilters] = useState<Record<string, string>>({});

  const fetchListings = useCallback(
    (pageNum: number, append: boolean) => {
      const params: Record<string, string | number> = {
        page: pageNum,
        limit: 12,
        ...filters,
      };
      searchParams.get("category") && (params.category = searchParams.get("category")!);
      searchParams.get("featured") && (params.featured = "true");
      setLoading(true);
      listingsApi
        .list(params)
        .then((res) => {
          const data = res.data as { listings: Listing[]; pagination: { totalPages: number } };
          if (append) setListings((prev) => [...prev, ...data.listings]);
          else setListings(data.listings);
          setTotalPages(data.pagination.totalPages);
          setHasMore(pageNum < data.pagination.totalPages);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    },
    [filters, searchParams]
  );

  useEffect(() => {
    setPage(1);
    fetchListings(1, false);
  }, [filters, searchParams.get("category"), searchParams.get("featured")]);

  const loadMore = () => {
    if (loading || !hasMore) return;
    const next = page + 1;
    setPage(next);
    fetchListings(next, true);
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex gap-6">
        <FilterSidebar filters={filters} onFiltersChange={setFilters} />
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-semibold mb-4">All Auctions</h1>
          {loading && page === 1 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-80 rounded-lg" />
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {listings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
              {hasMore && (
                <div className="mt-8 text-center">
                  <button
                    onClick={loadMore}
                    disabled={loading}
                    className="px-6 py-2 rounded-md border border-input bg-background hover:bg-accent text-sm font-medium disabled:opacity-50"
                  >
                    {loading ? "Loading..." : "Load more"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
