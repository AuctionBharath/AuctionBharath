import Link from "next/link";
import { FeaturedListings } from "@/components/home/FeaturedListings";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { Button } from "@/components/ui/button";
import { Gavel } from "lucide-react";

export default function HomePage() {
  return (
    <div>
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/10 to-background py-20 md:py-28">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl text-foreground">
            India&apos;s Premier{" "}
            <span className="text-primary">Auction Aggregator</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Discover bank seized properties, residential & commercial real estate, vehicles,
            gold, machinery and government e-auctions in one place.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/listings">Browse Auctions</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/categories">View Categories</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-semibold mb-6">Auction Categories</h2>
          <CategoryGrid />
        </div>
      </section>

      <section className="border-t bg-muted/30 py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold">Featured Listings</h2>
            <Button variant="outline" size="sm" asChild>
              <Link href="/listings?featured=true">View all</Link>
            </Button>
          </div>
          <FeaturedListings />
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <Gavel className="h-12 w-12 mx-auto text-primary mb-4" />
          <h2 className="text-2xl font-semibold">Ready to bid?</h2>
          <p className="mt-2 text-muted-foreground">
            Register free to save favorites, set reminders, and place bids on active auctions.
          </p>
          <Button className="mt-4" asChild>
            <Link href="/register">Create free account</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
