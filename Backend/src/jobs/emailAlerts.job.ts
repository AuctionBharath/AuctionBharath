/**
 * Daily email alerts job:
 * 1. Send auction reminders (remindAt <= now, sent = false)
 * 2. Match new listings (created last 24h) against saved searches and send newMatchingAuction
 */

import { prisma } from "../lib/prisma";
import { config } from "../config";
import {
  getNewListingsSince,
  getSavedSearchesByUser,
  listingMatchesSearch,
} from "../services/savedSearch.service";
import {
  sendAuctionReminder,
  sendNewMatchingAuction,
  EMAIL_TYPES,
} from "../services/email/email.service";

const APP_BASE = config.appBaseUrl;

function formatPrice(n: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

function formatDate(d: Date): string {
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export async function runAuctionReminders(): Promise<{ sent: number; skipped: number }> {
  let sent = 0;
  let skipped = 0;
  const now = new Date();
  const reminders = await prisma.auctionReminder.findMany({
    where: { sent: false, remindAt: { lte: now } },
    include: {
      user: { select: { id: true, email: true, name: true } },
      listing: { select: { id: true, title: true, slug: true, endDate: true, currentBid: true, basePrice: true } },
    },
  });

  for (const r of reminders) {
    const listingUrl = `${APP_BASE}/listings/${r.listing.slug}`;
    const currentBid = Number(r.listing.currentBid ?? r.listing.basePrice);
    const ok = await sendAuctionReminder(
      r.user.id,
      r.user.email,
      {
        userName: r.user.name,
        listingTitle: r.listing.title,
        listingUrl,
        endDate: formatDate(r.listing.endDate),
        currentBid: formatPrice(currentBid),
      },
      { listingId: r.listing.id, reminderId: r.id }
    );
    if (ok) {
      await prisma.auctionReminder.update({ where: { id: r.id }, data: { sent: true } });
      sent++;
    } else skipped++;
  }
  return { sent, skipped };
}

/** Track which (userId, listingId) we already sent to avoid duplicate alerts for same listing. */
const sentAlertKey = (userId: string, listingId: string) => `${userId}:${listingId}`;

export async function runMatchingAlerts(): Promise<{ emailsSent: number; listingsMatched: number }> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const newListings = await getNewListingsSince(since, 500);
  if (newListings.length === 0) return { emailsSent: 0, listingsMatched: 0 };

  const allSearches = await prisma.savedSearch.findMany({
    include: { user: { select: { id: true, email: true, name: true } } },
  });

  const sent = new Set<string>();
  let emailsSent = 0;

  for (const listing of newListings) {
    const listingUrl = `${APP_BASE}/listings/${listing.slug}`;
    const location = [listing.city, listing.state].filter(Boolean).join(", ") || "N/A";
    const basePrice = formatPrice(Number(listing.basePrice));
    const endDate = formatDate(listing.endDate);
    const category = listing.category.replace(/_/g, " ");

    for (const search of allSearches) {
      if (!listingMatchesSearch(listing, search)) continue;
      const key = sentAlertKey(search.userId, listing.id);
      if (sent.has(key)) continue;

      const criteria = [search.state, search.city, search.category].filter(Boolean).join(", ") || "your criteria";
      const ok = await sendNewMatchingAuction(
        search.userId,
        search.user.email,
        {
          userName: search.user.name,
          listingTitle: listing.title,
          listingUrl,
          category,
          location,
          basePrice,
          endDate,
          searchCriteria: criteria,
        },
        { listingId: listing.id, searchId: search.id }
      );
      if (ok) {
        sent.add(key);
        emailsSent++;
      }
    }
  }

  return { emailsSent, listingsMatched: newListings.length };
}

export async function runDailyEmailAlerts(): Promise<{
  reminders: { sent: number; skipped: number };
  alerts: { emailsSent: number; listingsMatched: number };
}> {
  const reminders = await runAuctionReminders();
  const alerts = await runMatchingAlerts();
  return { reminders, alerts };
}
