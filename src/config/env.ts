function positiveInt(
  raw: string | undefined,
  fallback: number,
): number {
  const trimmed = raw?.trim();
  if (!trimmed) return fallback;
  const parsed = Number(trimmed);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export const frontendEnv = {
  apiBaseUrl: (
    process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || 'http://localhost:3000'
  ).replace(/\/+$/, ''),
  apiTimeoutMs: positiveInt(
    process.env.NEXT_PUBLIC_API_TIMEOUT_MS,
    15_000,
  ),
  appName: process.env.NEXT_PUBLIC_APP_NAME?.trim() || 'Học Tập',
} as const;
