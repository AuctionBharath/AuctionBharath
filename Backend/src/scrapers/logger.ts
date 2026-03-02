/**
 * Scraper-specific logger. Prefixes messages with [Scraper] and timestamp.
 */

const PREFIX = "[Scraper]";

function timestamp(): string {
  return new Date().toISOString();
}

export const scraperLogger = {
  info(message: string, meta?: Record<string, unknown>) {
    console.log(`${timestamp()} ${PREFIX} INFO ${message}`, meta ? JSON.stringify(meta) : "");
  },
  warn(message: string, meta?: Record<string, unknown>) {
    console.warn(`${timestamp()} ${PREFIX} WARN ${message}`, meta ? JSON.stringify(meta) : "");
  },
  error(message: string, err?: unknown, meta?: Record<string, unknown>) {
    const errStr = err instanceof Error ? err.message : err;
    console.error(`${timestamp()} ${PREFIX} ERROR ${message}`, errStr, meta ? JSON.stringify(meta) : "");
  },
  result(source: string, result: { scraped: number; duplicates: number; errors: number; durationMs: number }) {
    this.info(`${source} completed`, {
      ...result,
      total: result.scraped + result.duplicates + result.errors,
    });
  },
};
