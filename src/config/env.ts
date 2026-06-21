import type { CorsOptions } from 'cors';

function normalizeOrigin(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

/**
 * CORS allowlist: CORS_ORIGINS (comma-separated) wins; else FRONTEND_URL; else localhost dev defaults.
 */
function getCorsOptions(): CorsOptions {
  const fromList = process.env.CORS_ORIGINS?.split(',')
    .map((s) => normalizeOrigin(s))
    .filter(Boolean);

  if (fromList?.length) {
    return { origin: fromList, credentials: true };
  }

  const single = process.env.FRONTEND_URL?.trim();
  if (single) {
    return { origin: [normalizeOrigin(single)], credentials: true };
  }

  return {
    origin: ['http://localhost:3000', 'http://localhost:5173'],
    credentials: true,
  };
}

/**
 * Fail fast in production when the database connection string is missing.
 */
function assertProductionConfig(): void {
  if (process.env.NODE_ENV !== 'production') {
    return;
  }

  const missing: string[] = [];
  if (!process.env.MONGODB_URI?.trim()) {
    missing.push('MONGODB_URI');
  }

  if (missing.length > 0) {
    console.error(
      `[config] Refusing to start: missing required environment variable(s): ${missing.join(', ')}`
    );
    process.exit(1);
  }
}

export { getCorsOptions, assertProductionConfig };
