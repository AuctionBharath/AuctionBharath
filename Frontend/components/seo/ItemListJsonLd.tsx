import { getBaseUrl } from "@/lib/seo-utils";

interface Item {
  name: string;
  url: string;
}

interface ItemListJsonLdProps {
  items: Item[];
  name: string;
  description?: string;
}

/** Server-safe JSON-LD ItemList for category/state/city/bank listing pages. */
export function ItemListJsonLd({ items, name, description }: ItemListJsonLdProps) {
  const base = getBaseUrl();
  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    ...(description && { description }),
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: item.url.startsWith("http") ? item.url : `${base}${item.url.startsWith("/") ? "" : "/"}${item.url}`,
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
