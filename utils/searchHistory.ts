import { RECENT_SEARCHES_STORAGE_KEY } from '../config/brand';

const MAX_RECENT_SEARCHES = 6;
const MAX_QUERY_LENGTH = 60;
const UPDATE_EVENT = 'indianbuy-recent-searches-updated';

function normalizeQuery(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_QUERY_LENGTH).trim();
}

function sanitizeList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const cleaned = normalizeQuery(item);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
    if (result.length >= MAX_RECENT_SEARCHES) break;
  }
  return result;
}

function persistList(list: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    if (list.length === 0) {
      window.localStorage.removeItem(RECENT_SEARCHES_STORAGE_KEY);
    } else {
      window.localStorage.setItem(RECENT_SEARCHES_STORAGE_KEY, JSON.stringify(list));
    }
    window.dispatchEvent(new Event(UPDATE_EVENT));
  } catch {
    // Ignore storage quota or restricted iframe errors
  }
}

export function getRecentSearches(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeList(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function addRecentSearch(query: string): string[] {
  const cleaned = normalizeQuery(query);
  const current = getRecentSearches();
  if (!cleaned) return current;
  const key = cleaned.toLowerCase();
  const next = [cleaned, ...current.filter((item) => item.toLowerCase() !== key)].slice(
    0,
    MAX_RECENT_SEARCHES
  );
  persistList(next);
  return next;
}

export function removeRecentSearch(query: string): string[] {
  const key = normalizeQuery(query).toLowerCase();
  const next = getRecentSearches().filter((item) => item.toLowerCase() !== key);
  persistList(next);
  return next;
}

export function clearRecentSearches(): string[] {
  persistList([]);
  return [];
}

export function subscribeRecentSearches(listener: (items: string[]) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handleCustom = () => listener(getRecentSearches());
  const handleStorage = (e: StorageEvent) => {
    if (e.key === RECENT_SEARCHES_STORAGE_KEY || e.key === null) {
      listener(getRecentSearches());
    }
  };
  window.addEventListener(UPDATE_EVENT, handleCustom);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(UPDATE_EVENT, handleCustom);
    window.removeEventListener('storage', handleStorage);
  };
}
