/**
 * Safely parses a fetch Response as JSON, protecting against HTML fallback pages
 * (e.g. "<!DOCTYPE html>...") or empty bodies returned by misconfigured proxies/hosts.
 */
export async function readJsonSafe<T = Record<string, unknown>>(
  res: Response
): Promise<{ data: T | null; isJson: boolean }> {
  const raw = await res.text();
  const trimmed = raw.trim();
  if (!trimmed) {
    return { data: null, isJson: false };
  }
  if (trimmed.startsWith('<')) {
    return { data: null, isJson: false };
  }
  try {
    return { data: JSON.parse(trimmed) as T, isJson: true };
  } catch {
    return { data: null, isJson: false };
  }
}
