import { getBaseUrl } from "@/lib/seo-utils";

interface ListingJsonLdProps {
  name: string;
  description: string;
  image?: string | string[] | null;
  price: number;
  priceCurrency?: string;
  areaServed?: string | { name: string } | null;
  url: string;
  /** "RealEstateListing" for properties, "Product" for vehicles/gold etc. */
  type?: "RealEstateListing" | "Product";
}

export function ListingJsonLd({
  name,
  description,
  image,
  price,
  priceCurrency = "INR",
  areaServed,
  url,
  type = "RealEstateListing",
}: ListingJsonLdProps) {
  const base = getBaseUrl();
  const fullUrl = url.startsWith("http") ? url : `${base}${url.startsWith("/") ? "" : "/"}${url}`;
  const images = image
    ? (Array.isArray(image) ? image : [image]).filter(Boolean)
    : [];

  const schema = {
    "@context": "https://schema.org",
    "@type": type,
    name,
    description,
    ...(images.length > 0 && { image: images.length === 1 ? images[0] : images }),
    url: fullUrl,
    offers: {
      "@type": "Offer",
      price,
      priceCurrency,
    },
    ...(areaServed && {
      areaServed: typeof areaServed === "string" ? { "@type": "Place", name: areaServed } : areaServed,
    }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
