import express from "express";
import path from "path";
import cors from "cors";
import { config } from "./config";
import { authRouter } from "./routes/auth";
import { listingsRouter } from "./routes/listings";
import { categoriesRouter } from "./routes/categories";
import { favoritesRouter } from "./routes/favorites";
import { bidsRouter } from "./routes/bids";
import { remindersRouter } from "./routes/reminders";
import { notificationsRouter } from "./routes/notifications";
import { adminRouter } from "./routes/admin";
import { paymentsRouter } from "./routes/payments";
import { emailRouter } from "./routes/email";
import { savedSearchRouter } from "./routes/savedSearch";
import { errorHandler } from "./middleware/errorHandler";
import { loggingMiddleware } from "./middleware/logging";
import { apiLimiter, authLimiter } from "./middleware/rateLimit";
import { scheduleScraperCron } from "./scrapers/scraperRunner";
import { scheduleEmailAlertsCron } from "./jobs/emailAlerts.cron";

const app = express();

app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(loggingMiddleware);
app.use("/uploads", express.static(path.join(process.cwd(), config.uploadDir)));

app.use("/api", apiLimiter);
app.use("/api/auth", authLimiter);

// Public routes
app.use("/api/auth", authRouter);
app.use("/api/listings", listingsRouter);
app.use("/api/categories", categoriesRouter);

// Protected routes
app.use("/api/favorites", favoritesRouter);
app.use("/api/bids", bidsRouter);
app.use("/api/reminders", remindersRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/payments", paymentsRouter);
app.use("/api/email", emailRouter);
app.use("/api/saved-search", savedSearchRouter);
app.use("/api/admin", adminRouter);

app.get("/api/health", (_, res) =>
  res.json({ ok: true, timestamp: new Date().toISOString() })
);

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`Auction Bharat API running on port ${config.port}`);
  scheduleScraperCron();
  scheduleEmailAlertsCron();
});
