/**
 * Email templates for transactional emails.
 */

const SITE_NAME = "Auction Bharat";

function wrapHtml(body: string, unsubscribeUrl?: string): string {
  const unsub = unsubscribeUrl
    ? `<a href="${unsubscribeUrl}">Unsubscribe</a>`
    : "Unsubscribe link";
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#333;">
  <div style="margin-bottom:24px;"><strong style="font-size:18px;">${SITE_NAME}</strong></div>
  ${body}
  <hr style="border:none;border-top:1px solid #eee;margin:24px 0;">
  <p style="font-size:12px;color:#888;">You received this from ${SITE_NAME}. ${unsub} from these emails.</p>
</body>
</html>`.trim();
}

export interface AuctionReminderData {
  userName: string;
  listingTitle: string;
  listingUrl: string;
  endDate: string;
  currentBid: string;
}

export function auctionReminder(data: AuctionReminderData, unsubscribeUrl?: string): { subject: string; html: string; text: string } {
  const subject = `Reminder: "${data.listingTitle}" ends soon`;
  const body = `
    <p>Hi ${data.userName},</p>
    <p>Your saved auction is closing soon:</p>
    <p><strong>${data.listingTitle}</strong></p>
    <p>Ends: ${data.endDate}<br>Current bid: ${data.currentBid}</p>
    <p><a href="${data.listingUrl}" style="display:inline-block;padding:10px 20px;background:#c2410c;color:#fff;text-decoration:none;border-radius:6px;">View auction</a></p>
  `;
  const text = `Hi ${data.userName}, "${data.listingTitle}" ends soon (${data.endDate}). Current bid: ${data.currentBid}. View: ${data.listingUrl}`;
  return { subject, html: wrapHtml(body, unsubscribeUrl), text };
}

export interface NewMatchingAuctionData {
  userName: string;
  listingTitle: string;
  listingUrl: string;
  category: string;
  location: string;
  basePrice: string;
  endDate: string;
  searchCriteria: string;
}

export function newMatchingAuction(data: NewMatchingAuctionData, unsubscribeUrl?: string): { subject: string; html: string; text: string } {
  const subject = `New auction matching your search: ${data.listingTitle}`;
  const body = `
    <p>Hi ${data.userName},</p>
    <p>A new auction matches your saved search (${data.searchCriteria}):</p>
    <p><strong>${data.listingTitle}</strong></p>
    <p>Category: ${data.category}<br>Location: ${data.location}<br>Base price: ${data.basePrice}<br>Ends: ${data.endDate}</p>
    <p><a href="${data.listingUrl}" style="display:inline-block;padding:10px 20px;background:#c2410c;color:#fff;text-decoration:none;border-radius:6px;">View auction</a></p>
  `;
  const text = `New match: "${data.listingTitle}". ${data.category}, ${data.location}, ${data.basePrice}. Ends ${data.endDate}. ${data.listingUrl}`;
  return { subject, html: wrapHtml(body, unsubscribeUrl), text };
}

export interface WelcomeEmailData {
  userName: string;
  loginUrl: string;
}

export function welcomeEmail(data: WelcomeEmailData, unsubscribeUrl?: string): { subject: string; html: string; text: string } {
  const subject = `Welcome to ${SITE_NAME}`;
  const body = `
    <p>Hi ${data.userName},</p>
    <p>Welcome to ${SITE_NAME} – India's premier auction aggregator.</p>
    <p>You can browse auctions, save favorites, set reminders, and place bids.</p>
    <p><a href="${data.loginUrl}" style="display:inline-block;padding:10px 20px;background:#c2410c;color:#fff;text-decoration:none;border-radius:6px;">Go to dashboard</a></p>
  `;
  const text = `Welcome ${data.userName}! Visit ${data.loginUrl} to get started.`;
  return { subject, html: wrapHtml(body, unsubscribeUrl), text };
}
