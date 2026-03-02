"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { remindersApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface ReminderWithListing {
  id: string;
  remindAt: string;
  listing: {
    id: string;
    title: string;
    slug: string;
    endDate: string;
    images: { url: string }[];
  };
}

export default function RemindersPage() {
  const router = useRouter();
  const { token } = useAuthStore();
  const [reminders, setReminders] = useState<ReminderWithListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      router.push("/login");
      return;
    }
    remindersApi.list().then((res) => {
      setReminders(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [token, router]);

  const removeReminder = async (listingId: string) => {
    await remindersApi.remove(listingId);
    setReminders((prev) => prev.filter((r) => r.listing.id !== listingId));
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">Auction Reminders</h1>
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      ) : reminders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No reminders set.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reminders.map((r) => (
            <Card key={r.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div>
                  <Link
                    href={`/listings/${r.listing.slug}`}
                    className="font-medium hover:text-primary"
                  >
                    {r.listing.title}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    Remind at {formatDate(r.remindAt)} · Auction ends {formatDate(r.listing.endDate)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/listings/${r.listing.slug}`}>View</Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeReminder(r.listing.id)}
                  >
                    Remove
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
