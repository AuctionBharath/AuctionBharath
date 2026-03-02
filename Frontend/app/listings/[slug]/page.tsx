import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { serverApi } from "@/lib/api-server";
import { getBaseUrl, getSiteName, formatUrlSegment, categoryToSegment } from "@/lib/seo-utils";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ListingJsonLd } from "@/components/seo/ListingJsonLd";
import { ListingDetailClient } from "@/components/listings/ListingDetailClient";
import { ListingCard } from "@/components/listings/ListingCard";
import { Listing } from "@/types";

export const revalidate = 300;

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = params;
  let listing: Awaited<ReturnType<typeof serverApi.listings.getBySlug>>;
  try {
    listing = await serverApi.listings.getBySlug(slug);
  } catch {
    return { title: `${getSiteName()} | Auction` };
  }
  if (!listing) return { title: `${getSiteName()} | Auction` };

  const title = (listing.metaTitle as string) || `${listing.title} | ${getSiteName()}`;
  const description =
    (listing.metaDescription as string) ||
    (listing.description
      ? `${String(listing.description).slice(0, 155)}...`
      : `Bank auction: ${listing.title}. Current bid ₹${listing.currentBid ?? listing.basePrice}. View details.`);
  const base = getBaseUrl();
  const url = `${base}/listings/${slug}`;
  const image =
    (listing as { images?: { url: string }[] }).images?.[0]?.url;

  return {
    title,
    description,
    robots: "index, follow",
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: getSiteName(),
      type: "website",
      ...(image && { images: [image] }),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image && { images: [image] }),
    },
  };
}

export default async function ListingDetailPage({ params }: Props) {
  const { slug } = params;

  let listing: Awaited<ReturnType<typeof serverApi.listings.getBySlug>>;
  try {
    listing = await serverApi.listings.getBySlug(slug);
  } catch {
    notFound();
  }
  if (!listing) notFound();

  const listingId = (listing as { id: string }).id;
  const category = (listing as { category?: string }).category;
  const city = (listing as { city?: string | null }).city;
  const state = (listing as { state?: string | null }).state;
  const bankName = (listing as { bankName?: string | null }).bankName;

  const [sameCityRes, sameBankRes, sameCategoryRes] = await Promise.all([
    city
      ? serverApi.listings.list({ city, status: "ACTIVE", limit: 6, page: 1 })
      : Promise.resolve({ listings: [], pagination: { totalPages: 0 } }),
    bankName
      ? serverApi.listings.list({ bankName, status: "ACTIVE", limit: 6, page: 1 })
      : Promise.resolve({ listings: [], pagination: { totalPages: 0 } }),
    category
      ? serverApi.listings.list({ category, status: "ACTIVE", limit: 6, page: 1 })
      : Promise.resolve({ listings: [], pagination: { totalPages: 0 } }),
  ]);

  const excludeId = (arr: unknown[]) =>
    arr.filter((l) => (l as { id?: string }).id !== listingId).slice(0, 5);
  const sameCity = excludeId(sameCityRes.listings);
  const sameBank = excludeId(sameBankRes.listings);
  const sameCategory = excludeId(sameCategoryRes.listings);

  const base = getBaseUrl();
  const price = Number((listing as { currentBid?: unknown; basePrice?: unknown }).currentBid ?? (listing as { basePrice?: unknown }).basePrice ?? 0);
  const areaServed = [listing.city, listing.state].filter(Boolean).join(", ") || undefined;
  const isProperty =
    category &&
    ["BANK_SEIZED_PROPERTIES", "RESIDENTIAL_PROPERTIES", "COMMERCIAL_PROPERTIES", "SARFAESI_AUCTIONS"].includes(
      category
    );

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Listings", href: "/listings" },
    { label: (listing as { title: string }).title, href: undefined },
  ];

  return (
    <div className="container mx-auto px-4 py-6">
      <ListingJsonLd
        name={(listing as { title: string }).title}
        description={String((listing as { description?: string }).description || "").slice(0, 500)}
        image={(listing as { images?: { url: string }[] }).images?.map((i) => i.url)}
        price={price}
        priceCurrency="INR"
        areaServed={areaServed}
        url={`${base}/listings/${slug}`}
        type={isProperty ? "RealEstateListing" : "Product"}
      />
      <Breadcrumb items={breadcrumbs} className="mb-4" />
      <ListingDetailClient listing={listing as Listing} />

      {(sameCity.length > 0 || sameBank.length > 0 || sameCategory.length > 0) && (
        <div className="mt-12 space-y-8 border-t pt-8">
          {sameCity.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold mb-4">Other auctions in {city}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {sameCity.map((l) => (
                  <ListingCard key={(l as Listing).id} listing={l as Listing} />
                ))}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                <Link href={`/city/${formatUrlSegment(city!)}`} className="hover:text-foreground underline">
                  View all auctions in {city} →
                </Link>
              </p>
            </section>
          )}
          {sameBank.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold mb-4">More from {bankName}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {sameBank.map((l) => (
                  <ListingCard key={(l as Listing).id} listing={l as Listing} />
                ))}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                <Link href={`/bank/${formatUrlSegment(bankName!)}`} className="hover:text-foreground underline">
                  View all {bankName} auctions →
                </Link>
              </p>
            </section>
          )}
          {sameCategory.length > 0 && category && (
            <section>
              <h2 className="text-xl font-semibold mb-4">Similar category listings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {sameCategory.map((l) => (
                  <ListingCard key={(l as Listing).id} listing={l as Listing} />
                ))}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                <Link href={`/category/${categoryToSegment(category)}`} className="hover:text-foreground underline">
                  View all {category.replace(/_/g, " ")} auctions →
                </Link>
              </p>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
