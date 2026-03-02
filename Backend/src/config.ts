import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "4000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  databaseUrl: process.env.DATABASE_URL || "",
  jwtSecret: process.env.JWT_SECRET || "change-me-in-production",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
  uploadDir: process.env.UPLOAD_DIR || "uploads",
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || "",
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || "",
  /** User ID used as owner for scraped listings (e.g. first admin). */
  scraperSystemUserId: process.env.SCRAPER_SYSTEM_USER_ID || "",
  /** SendGrid API key for transactional email. */
  sendgridApiKey: process.env.SENDGRID_API_KEY || "",
  /** From address for outgoing email. */
  emailFrom: process.env.EMAIL_FROM || "noreply@auctionbharat.com",
  /** App base URL for links in emails (e.g. https://auctionbharat.com). */
  appBaseUrl: process.env.APP_BASE_URL || "http://localhost:3000",
};
