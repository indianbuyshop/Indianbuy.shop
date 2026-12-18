import { copyTextToClipboard } from './clipboard';

export interface SharePayload {
  title: string;
  text?: string;
  url: string;
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

/**
 * Shares a canonical URL using the native Web Share sheet when available,
 * ignoring explicit user cancellation and falling back to clipboard copy
 * on browsers or iframes where Web Share is unavailable or blocked.
 */
export async function shareLink(payload: SharePayload): Promise<ShareOutcome> {
  const url = payload.url.trim();
  if (!url) return 'failed';

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: payload.title,
        text: payload.text || payload.title,
        url,
      });
      return 'shared';
    } catch (err) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'name' in err &&
        (err as { name?: unknown }).name === 'AbortError'
      ) {
        return 'cancelled';
      }
      // Fall through to clipboard copy when blocked (e.g. iframe / desktop policy)
    }
  }

  const copied = await copyTextToClipboard(url);
  return copied ? 'copied' : 'failed';
}
