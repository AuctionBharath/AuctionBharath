import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { serverApi } from "@/lib/api-server";
import { getBaseUrl, getSiteName, segmentToTitle, formatUrlSegment } from "@/lib/seo-utils";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ItemListJsonLd } from "@/components/seo/ItemListJsonLd";
import { ListingCard } from "@/components/listings/ListingCard";
import { Listing } from "@/types";

const LIMIT = 12;
export const revalidate = 300;

type Props = { params: { state: string }; searchParams: { page?: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { state } = params;
  const stateName = segmentToTitle(state);
  const title = `Bank Auction Properties in ${stateName} | ${getSiteName()}`;
  const description = `Explore latest bank auction properties in ${stateName} including residential, commercial, vehicles and gold auctions. Updated daily.`;
  const base = getBaseUrl();
  const url = `${base}/state/${encodeURIComponent(state)}`;

  return {
    title,
    description,
    keywords: [
      `bank auction ${stateName}`,
      `auction properties ${stateName}`,
      `SARFAESI ${stateName}`,
      `property auction ${stateName}`,
      "Auction Bharat",
    ].join(", "),
    robots: "index, follow",
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: getSiteName(),
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function StatePage({ params, searchParams }: Props) {
  const { state } = params;
  const pageStr = searchParams?.page;
  const page = Math.max(1, parseInt(pageStr || "1", 10) || 1);
  const stateName = segmentToTitle(state);

  const { listings, pagination } = await serverApi.listings.list({
    state: stateName,
    status: "ACTIVE",
    page,
    limit: LIMIT,
  });

  const canonicalState = formatUrlSegment(stateName);
  if (formatUrlSegment(state) !== canonicalState) {
    notFound();
  }

  const base = getBaseUrl();
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: stateName, href: undefined },
  ];

  const filterSummary = `Showing auctions in ${stateName}`;

  return (
    <div className="container mx-auto px-4 py-6">
      <ItemListJsonLd
        name={`Bank auction properties in ${stateName}`}
        description={filterSummary}
        items={listings.map((l) => ({
          name: (l as Listing).title,
          url: `${base}/listings/${(l as Listing).slug}`,
        }))}
      />
      <Breadcrumb items={breadcrumbs} className="mb-4" />
      <h1 className="text-2xl font-semibold mb-2">Bank Auction Properties in {stateName}</h1>
      <p className="text-muted-foreground mb-4">{filterSummary}. Updated daily.</p>

      {listings.length === 0 ? (
        <p className="text-muted-foreground py-8">No active auctions in this state at the moment.</p>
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
                  href={page === 2 ? `/state/${state}` : `/state/${state}?page=${page - 1}`}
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
                  href={`/state/${state}?page=${page + 1}`}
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
