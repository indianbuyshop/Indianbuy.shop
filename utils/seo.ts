import {
  BRAND_DEFAULT_DESCRIPTION,
  BRAND_LOCALE,
  BRAND_NAME,
  BRAND_OG_IMAGE_PATH,
  BRAND_TAGLINE,
  SITE_URL,
} from '../config/brand';

export interface PageSeoConfig {
  title: string;
  description: string;
  canonicalPath?: string;
  keywords?: string;
  ogType?: 'website' | 'article' | 'product';
  ogImage?: string;
  ogImageAlt?: string;
  publishedTime?: string;
  section?: string;
  noIndex?: boolean;
  followOnNoIndex?: boolean;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

const JSON_LD_SCRIPT_ID = 'indianbuy-dynamic-jsonld';
const LEGACY_JSON_LD_SCRIPT_ID = 'earnwern-dynamic-jsonld';

function upsertMeta(selector: string, attrs: Record<string, string>, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(selector: string) {
  document.head.querySelector(selector)?.remove();
}

function upsertLink(selector: string, attrs: Record<string, string>, href: string) {
  let link = document.head.querySelector<HTMLLinkElement>(selector);
  if (!link) {
    link = document.createElement('link');
    Object.entries(attrs).forEach(([k, v]) => link!.setAttribute(k, v));
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Returns the canonical public origin (https://indianbuy.shop) so search engines
 * always consolidate link equity on the primary custom domain rather than www or
 * temporary staging/preview hostnames.
 */
export function getSiteOrigin(): string {
  return SITE_URL;
}

export function normalizeCanonicalPath(rawPath: string): string {
  const trimmed = (rawPath || '/').trim();
  const [pathOnly, query] = trimmed.split('?');
  const withLeading = pathOnly.startsWith('/') ? pathOnly : `/${pathOnly}`;
  const cleanPath = withLeading.length > 1 ? withLeading.replace(/\/+$/, '') : '/';
  return query ? `${cleanPath}?${query}` : cleanPath;
}

export function updatePageSeo(config: PageSeoConfig) {
  if (typeof document === 'undefined') return;

  const origin = getSiteOrigin();
  const rawPath =
    config.canonicalPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const canonicalPath = normalizeCanonicalPath(rawPath);
  const canonicalUrl = `${origin}${canonicalPath}`;
  const description = (config.description || BRAND_DEFAULT_DESCRIPTION).trim().slice(0, 300);

  const isDefaultOg = !config.ogImage || config.ogImage === BRAND_OG_IMAGE_PATH;
  const ogImage = config.ogImage?.startsWith('http')
    ? config.ogImage
    : `${origin}${config.ogImage || BRAND_OG_IMAGE_PATH}`;
  const ogImageAlt = config.ogImageAlt || `${BRAND_NAME} — ${BRAND_TAGLINE}`;

  document.title = config.title;

  upsertMeta('meta[name="description"]', { name: 'description' }, description);
  if (config.keywords) {
    upsertMeta('meta[name="keywords"]', { name: 'keywords' }, config.keywords);
  }

  const robotsValue = config.noIndex
    ? config.followOnNoIndex
      ? 'noindex, follow'
      : 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  upsertMeta('meta[name="robots"]', { name: 'robots' }, robotsValue);
  upsertMeta('meta[name="googlebot"]', { name: 'googlebot' }, robotsValue);
  upsertMeta('meta[name="bingbot"]', { name: 'bingbot' }, robotsValue);

  // Open Graph
  upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name' }, BRAND_NAME);
  upsertMeta('meta[property="og:locale"]', { property: 'og:locale' }, BRAND_LOCALE);
  upsertMeta('meta[property="og:type"]', { property: 'og:type' }, config.ogType || 'website');
  upsertMeta('meta[property="og:title"]', { property: 'og:title' }, config.title);
  upsertMeta('meta[property="og:description"]', { property: 'og:description' }, description);
  upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);
  upsertMeta('meta[property="og:image"]', { property: 'og:image' }, ogImage);
  upsertMeta('meta[property="og:image:alt"]', { property: 'og:image:alt' }, ogImageAlt);

  if (ogImage.startsWith('https://')) {
    upsertMeta('meta[property="og:image:secure_url"]', { property: 'og:image:secure_url' }, ogImage);
  } else {
    removeMeta('meta[property="og:image:secure_url"]');
  }

  if (isDefaultOg) {
    upsertMeta('meta[property="og:image:type"]', { property: 'og:image:type' }, 'image/jpeg');
    upsertMeta('meta[property="og:image:width"]', { property: 'og:image:width' }, '1376');
    upsertMeta('meta[property="og:image:height"]', { property: 'og:image:height' }, '768');
  } else {
    removeMeta('meta[property="og:image:type"]');
    removeMeta('meta[property="og:image:width"]');
    removeMeta('meta[property="og:image:height"]');
  }

  if (config.ogType === 'article' && config.publishedTime) {
    upsertMeta(
      'meta[property="article:published_time"]',
      { property: 'article:published_time' },
      config.publishedTime
    );
  } else {
    removeMeta('meta[property="article:published_time"]');
  }

  if (config.ogType === 'article' && config.section) {
    upsertMeta('meta[property="article:section"]', { property: 'article:section' }, config.section);
  } else {
    removeMeta('meta[property="article:section"]');
  }

  // Twitter / X Card
  upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card' }, 'summary_large_image');
  upsertMeta('meta[name="twitter:url"]', { name: 'twitter:url' }, canonicalUrl);
  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, config.title);
  upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, description);
  upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image' }, ogImage);
  upsertMeta('meta[name="twitter:image:alt"]', { name: 'twitter:image:alt' }, ogImageAlt);

  // Canonical & hreflang
  upsertLink('link[rel="canonical"]', { rel: 'canonical' }, canonicalUrl);
  upsertLink(
    'link[rel="alternate"][hreflang="en-IN"]',
    { rel: 'alternate', hreflang: 'en-IN' },
    canonicalUrl
  );
  upsertLink(
    'link[rel="alternate"][hreflang="x-default"]',
    { rel: 'alternate', hreflang: 'x-default' },
    canonicalUrl
  );

  // Dynamic JSON-LD structured data (always clear SSR fallback on client route updates)
  document.getElementById(LEGACY_JSON_LD_SCRIPT_ID)?.remove();
  document.getElementById('indianbuy-ssr-jsonld')?.remove();
  const existing = document.getElementById(JSON_LD_SCRIPT_ID);
  if (config.jsonLd) {
    const script = existing || document.createElement('script');
    script.id = JSON_LD_SCRIPT_ID;
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify(config.jsonLd);
    if (!existing) {
      document.head.appendChild(script);
    }
  } else if (existing) {
    existing.remove();
  }
}
