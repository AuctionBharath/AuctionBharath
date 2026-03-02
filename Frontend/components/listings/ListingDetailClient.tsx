"use client";

import { useState } from "react";
import Link from "next/link";
import { listingsApi, bidsApi, favoritesApi, remindersApi } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { Listing } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPrice, formatDate, getTimeLeft } from "@/lib/utils";
import { CATEGORY_LABELS } from "@/types";
import { CountdownBadge } from "@/components/listings/CountdownBadge";
import { Heart, MapPin, Bell } from "lucide-react";

interface ListingDetailClientProps {
  listing: Listing;
}

export function ListingDetailClient({ listing }: ListingDetailClientProps) {
  const { user, token } = useAuthStore();
  const [bidAmount, setBidAmount] = useState("");
  const [bidding, setBidding] = useState(false);
  const [isFavorite, setIsFavorite] = useState(!!listing.isFavorite);
  const [reminderSet, setReminderSet] = useState(false);
  const [currentListing, setCurrentListing] = useState(listing);

  const handleBid = async () => {
    if (!currentListing || !token || !bidAmount) return;
    const amount = parseFloat(bidAmount);
    if (isNaN(amount)) return;
    setBidding(true);
    try {
      await bidsApi.place(currentListing.id, amount);
      setCurrentListing((prev) => (prev ? { ...prev, currentBid: amount } : prev));
      setBidAmount("");
    } catch (e: unknown) {
      alert((e as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to place bid");
    } finally {
      setBidding(false);
    }
  };

  const toggleFavorite = async () => {
    if (!token || !currentListing) return;
    try {
      if (isFavorite) {
        await favoritesApi.remove(currentListing.id);
        setIsFavorite(false);
      } else {
        await favoritesApi.add(currentListing.id);
        setIsFavorite(true);
      }
    } catch (_) {}
  };

  const setReminder = async () => {
    if (!token || !currentListing) return;
    const end = new Date(currentListing.endDate);
    end.setHours(end.getHours() - 1);
    try {
      await remindersApi.add(currentListing.id, end.toISOString());
      setReminderSet(true);
    } catch (_) {}
  };

  const current = Number(currentListing.currentBid ?? currentListing.basePrice);
  const minNext = current + Number(currentListing.bidIncrement);
  const timeLeft = getTimeLeft(currentListing.endDate);
  const canBid = currentListing.status === "ACTIVE" && !timeLeft.expired && user;

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-4">
        <div className="rounded-lg overflow-hidden bg-muted aspect-video">
          {currentListing.images?.length ? (
            <img
              src={currentListing.images[0].url}
              alt={currentListing.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              No image
            </div>
          )}
        </div>
        {currentListing.images && currentListing.images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {currentListing.images.map((img) => (
              <button
                key={img.id}
                className="shrink-0 w-20 h-20 rounded overflow-hidden border"
              >
                <img src={img.url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground uppercase tracking-wide">
                  {CATEGORY_LABELS[currentListing.category as keyof typeof CATEGORY_LABELS]}
                </p>
                <h1 className="text-2xl font-bold mt-1">{currentListing.title}</h1>
                <CountdownBadge endDate={currentListing.endDate} className="mt-2" />
              </div>
              {user && (
                <Button variant="outline" size="icon" onClick={toggleFavorite}>
                  <Heart className={isFavorite ? "fill-primary text-primary" : ""} />
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground whitespace-pre-wrap">{currentListing.description}</p>
            {(currentListing.address || currentListing.city) && (
              <p className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 shrink-0" />
                {[currentListing.address, currentListing.city, currentListing.state, currentListing.pincode]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <p className="text-sm text-muted-foreground">Current bid</p>
            <p className="text-2xl font-bold text-primary">{formatPrice(current)}</p>
            <p className="text-sm">Min. next bid: {formatPrice(minNext)}</p>
            <p className="text-sm">Ends: {formatDate(currentListing.endDate)}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {canBid && (
              <>
                <div className="space-y-2">
                  <Label>Your bid (₹)</Label>
                  <Input
                    type="number"
                    min={minNext}
                    step={currentListing.bidIncrement as number}
                    placeholder={String(minNext)}
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                  />
                </div>
                <Button className="w-full" onClick={handleBid} disabled={bidding}>
                  {bidding ? "Placing bid..." : "Place bid"}
                </Button>
              </>
            )}
            {user && !reminderSet && currentListing.status === "ACTIVE" && !timeLeft.expired && (
              <Button variant="outline" className="w-full" onClick={setReminder}>
                <Bell className="h-4 w-4 mr-2" />
                Remind me 1 hour before end
              </Button>
            )}
            {!user && (
              <Button asChild className="w-full">
                <Link href="/login">Login to bid</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
