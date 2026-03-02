import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { serverApi } from "@/lib/api-server";
import { getBaseUrl, getSiteName, categorySegmentToEnum } from "@/lib/seo-utils";
import { CATEGORY_LABELS, type AuctionCategory } from "@/types";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ItemListJsonLd } from "@/components/seo/ItemListJsonLd";
import { ListingCard } from "@/components/listings/ListingCard";
import { Listing } from "@/types";

const LIMIT = 12;
export const revalidate = 300;

type Props = { params: { category: string }; searchParams: { page?: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: categorySegment } = params;
  const categoryKey = categorySegmentToEnum(categorySegment);
  if (!categoryKey) {
    return { title: `${getSiteName()} | Auctions` };
  }
  const label = CATEGORY_LABELS[categoryKey as AuctionCategory];
  const title = `${label} Auctions in India | ${getSiteName()}`;
  const description = `Explore latest ${label.toLowerCase()} auctions across India. Bank auction properties, vehicles, gold and more. Updated daily.`;
  const base = getBaseUrl();
  const url = `${base}/category/${encodeURIComponent(categorySegment)}`;

  return {
    title,
    description,
    keywords: [`${label} auction India`, `bank auction ${label.toLowerCase()}`, "Auction Bharat"].join(", "),
    robots: "index, follow",
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: getSiteName(), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category: categorySegment } = params;
  const pageStr = searchParams?.page;
  const page = Math.max(1, parseInt(pageStr || "1", 10) || 1);
  const categoryKey = categorySegmentToEnum(categorySegment);

  if (!categoryKey) notFound();

  const categoryEnum = categoryKey as AuctionCategory;
  const label = CATEGORY_LABELS[categoryEnum];

  const { listings, pagination } = await serverApi.listings.list({
    category: categoryEnum,
    status: "ACTIVE",
    page,
    limit: LIMIT,
  });

  const base = getBaseUrl();
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Categories", href: "/categories" },
    { label: label, href: undefined },
  ];
  const filterSummary = `${label} auctions in India`;

  return (
    <div className="container mx-auto px-4 py-6">
      <ItemListJsonLd
        name={`${label} auctions`}
        description={filterSummary}
        items={listings.map((l) => ({
          name: (l as Listing).title,
          url: `${base}/listings/${(l as Listing).slug}`,
        }))}
      />
      <Breadcrumb items={breadcrumbs} className="mb-4" />
      <h1 className="text-2xl font-semibold mb-2">{label} Auctions</h1>
      <p className="text-muted-foreground mb-4">{filterSummary}. Updated daily.</p>

      {listings.length === 0 ? (
        <p className="text-muted-foreground py-8">No active auctions in this category at the moment.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.map((listing) => (
              <ListingCard key={(listing as Listing).id} listing={listing as Listing} />
            ))}
          </div>
          {pagination.totalPages > 1 && (
            <nav className="mt-8 flex justify-center gap-2" aria-label="Pagination">
              {page > 1 && (
                <Link
                  href={
                    page === 2
                      ? `/category/${categorySegment}`
                      : `/category/${categorySegment}?page=${page - 1}`
                  }
                  className="px-4 py-2 rounded-md border border-input bg-background hover:bg-accent text-sm font-medium"
                >
                  Previous
                </Link>
              )}
              <span className="px-4 py-2 text-sm text-muted-foreground">
                Page {page} of {pagination.totalPages}
              </span>
              {page < pagination.totalPages && (
                <Link
                  href={`/category/${categorySegment}?page=${page + 1}`}
                  className="px-4 py-2 rounded-md border border-input bg-background hover:bg-accent text-sm font-medium"
                >
                  Next
                </Link>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
