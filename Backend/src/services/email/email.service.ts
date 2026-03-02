/**
 * Email service – SendGrid integration, template rendering, logging, unsubscribe check.
 */

import sgMail from "@sendgrid/mail";
import { prisma } from "../../lib/prisma";
import { config } from "../../config";
import { auctionReminder, newMatchingAuction, welcomeEmail } from "./templates";
import type { AuctionReminderData, NewMatchingAuctionData, WelcomeEmailData } from "./templates";

export const EMAIL_TYPES = {
  AUCTION_REMINDER: "auctionReminder",
  NEW_MATCHING_AUCTION: "newMatchingAuction",
  WELCOME_EMAIL: "welcomeEmail",
} as const;

export type EmailType = (typeof EMAIL_TYPES)[keyof typeof EMAIL_TYPES];

const UNSUB_TYPE_MAP: Record<EmailType, string> = {
  [EMAIL_TYPES.AUCTION_REMINDER]: "reminders",
  [EMAIL_TYPES.NEW_MATCHING_AUCTION]: "alerts",
  [EMAIL_TYPES.WELCOME_EMAIL]: "welcome",
};

if (config.sendgridApiKey) {
  sgMail.setApiKey(config.sendgridApiKey);
}

export async function isUnsubscribed(userId: string, emailType: EmailType): Promise<boolean> {
  const type = UNSUB_TYPE_MAP[emailType];
  const all = await prisma.emailUnsubscribe.findUnique({
    where: { userId_type: { userId, type: "all" } },
  });
  if (all) return true;
  const specific = await prisma.emailUnsubscribe.findUnique({
    where: { userId_type: { userId, type } },
  });
  return !!specific;
}

async function logEmail(params: {
  userId: string | null;
  to: string;
  subject: string;
  type: string;
  status: "sent" | "failed";
  error?: string;
  meta?: string;
}): Promise<void> {
  await prisma.emailLog.create({
    data: {
      userId: params.userId,
      to: params.to,
      subject: params.subject,
      type: params.type,
      status: params.status,
      error: params.error,
      meta: params.meta,
    },
  });
}

async function send(to: string, subject: string, html: string, text: string): Promise<boolean> {
  if (!config.sendgridApiKey) {
    console.warn("[Email] SENDGRID_API_KEY not set; skipping send");
    return false;
  }
  try {
    await sgMail.send({
      to,
      from: config.emailFrom,
      subject,
      html,
      text,
    });
    return true;
  } catch (err) {
    console.error("[Email] Send failed", err);
    throw err;
  }
}

export async function sendAuctionReminder(
  userId: string,
  to: string,
  data: AuctionReminderData,
  meta?: { listingId: string; reminderId: string }
): Promise<boolean> {
  if (await isUnsubscribed(userId, EMAIL_TYPES.AUCTION_REMINDER)) return false;
  const type = UNSUB_TYPE_MAP[EMAIL_TYPES.AUCTION_REMINDER];
  const token = Buffer.from(`${userId}:${type}`, "utf8").toString("base64");
  const unsubUrl = `${config.appBaseUrl}/api/email/unsubscribe?token=${encodeURIComponent(token)}`;
  const { subject, html, text } = auctionReminder(data, unsubUrl);
  try {
    const ok = await send(to, subject, html, text);
    await logEmail({
      userId,
      to,
      subject,
      type: EMAIL_TYPES.AUCTION_REMINDER,
      status: ok ? "sent" : "failed",
      meta: meta ? JSON.stringify(meta) : undefined,
    });
    return ok;
  } catch (err) {
    await logEmail({
      userId,
      to,
      subject,
      type: EMAIL_TYPES.AUCTION_REMINDER,
      status: "failed",
      error: err instanceof Error ? err.message : String(err),
      meta: meta ? JSON.stringify(meta) : undefined,
    });
    return false;
  }
}

export async function sendNewMatchingAuction(
  userId: string,
  to: string,
  data: NewMatchingAuctionData,
  meta?: { listingId: string; searchId: string }
): Promise<boolean> {
  if (await isUnsubscribed(userId, EMAIL_TYPES.NEW_MATCHING_AUCTION)) return false;
  const type = UNSUB_TYPE_MAP[EMAIL_TYPES.NEW_MATCHING_AUCTION];
  const token = Buffer.from(`${userId}:${type}`, "utf8").toString("base64");
  const unsubUrl = `${config.appBaseUrl}/api/email/unsubscribe?token=${encodeURIComponent(token)}`;
  const { subject, html, text } = newMatchingAuction(data, unsubUrl);
  try {
    const ok = await send(to, subject, html, text);
    await logEmail({
      userId,
      to,
      subject,
      type: EMAIL_TYPES.NEW_MATCHING_AUCTION,
      status: ok ? "sent" : "failed",
      meta: meta ? JSON.stringify(meta) : undefined,
    });
    return ok;
  } catch (err) {
    await logEmail({
      userId,
      to,
      subject,
      type: EMAIL_TYPES.NEW_MATCHING_AUCTION,
      status: "failed",
      error: err instanceof Error ? err.message : String(err),
      meta: meta ? JSON.stringify(meta) : undefined,
    });
    return false;
  }
}

export async function sendWelcomeEmail(userId: string, to: string, data: WelcomeEmailData): Promise<boolean> {
  if (await isUnsubscribed(userId, EMAIL_TYPES.WELCOME_EMAIL)) return false;
  const type = UNSUB_TYPE_MAP[EMAIL_TYPES.WELCOME_EMAIL];
  const token = Buffer.from(`${userId}:${type}`, "utf8").toString("base64");
  const unsubUrl = `${config.appBaseUrl}/api/email/unsubscribe?token=${encodeURIComponent(token)}`;
  const { subject, html, text } = welcomeEmail(data, unsubUrl);
  try {
    const ok = await send(to, subject, html, text);
    await logEmail({
      userId,
      to,
      subject,
      type: EMAIL_TYPES.WELCOME_EMAIL,
      status: ok ? "sent" : "failed",
    });
    return ok;
  } catch (err) {
    await logEmail({
      userId,
      to,
      subject,
      type: EMAIL_TYPES.WELCOME_EMAIL,
      status: "failed",
      error: err instanceof Error ? err.message : String(err),
    });
    return false;
  }
}
