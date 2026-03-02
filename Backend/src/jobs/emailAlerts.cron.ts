/**
 * Schedules daily email alerts job (reminders + matching alerts) at 3 AM.
 */

import cron from "node-cron";
import { runDailyEmailAlerts } from "./emailAlerts.job";

const CRON_SCHEDULE = "0 3 * * *";

export function scheduleEmailAlertsCron(): void {
  cron.schedule(CRON_SCHEDULE, async () => {
    console.log("[EmailAlerts] Cron triggered: running daily email alerts (3 AM)");
    try {
      const result = await runDailyEmailAlerts();
      console.log("[EmailAlerts] Done", result);
    } catch (err) {
      console.error("[EmailAlerts] Job failed", err);
    }
  });
  console.log(`[EmailAlerts] Cron scheduled: ${CRON_SCHEDULE} (3 AM daily)`);
}
