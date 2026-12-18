import crypto from 'crypto';
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import express, { type Request, type Response, type NextFunction } from 'express';
import { createServer as createViteServer, loadEnv } from 'vite';
import { CATEGORIES } from './data/categories';
import { CALCULATOR_REGISTRY } from './data/calculatorRegistry';
import { blogPosts } from './data/blogPosts';
import { WEBSITE_FAQS } from './data/faqs';
import { getCalculatorContent } from './data/content';
import {
  BRAND_ALT_DOMAIN,
  BRAND_DEFAULT_DESCRIPTION,
  BRAND_DEFAULT_TITLE,
  BRAND_DEVELOPER,
  BRAND_EMAIL,
  BRAND_NAME,
  BRAND_OG_IMAGE_PATH,
  SITE_URL,
} from './config/brand';

const mode = process.env.NODE_ENV === 'production' ? 'production' : 'development';
const loadedEnv = loadEnv(mode, process.cwd(), '');

function getEnvVar(name: string): string {
  return (process.env[name] ?? loadedEnv[name] ?? '').trim().replace(/^(['"])(.*)\1$/, '$2').trim();
}

const PORT = Number(getEnvVar('PORT')) || 3000;
const CUELINKS_BASE_URL = 'https://www.cuelinks.com/api/v2';
const PUBLIC_ENDPOINTS = new Set(['campaigns', 'offers']);
const CACHE_TTL_MS = 5 * 60 * 1000;
const CATEGORIES_CACHE_TTL_MS = 30 * 60 * 1000;
const CATEGORIES_SCHEMA_VERSION = 2;
const MIN_WORKING_INDIA_ITEMS = 2;
// Merge duplicate partner API category "Grocery & Food" (23) into "Food & Grocery" (7)
const CATEGORY_ID_ALIASES: Record<number, number> = {
  23: 7,
};
const CANONICAL_CATEGORY_NAMES: Record<number, string> = {
  7: 'Food & Grocery',
};
const MAX_CAMPAIGN_SCAN_PAGES = 25;
const MAX_OFFER_SCAN_PAGES = 20;
const SCAN_CONCURRENCY = 5;

// Ephemeral fallback if ADMIN_SESSION_SECRET isn't provided
const SESSION_SECRET = getEnvVar('ADMIN_SESSION_SECRET') || crypto.randomBytes(32).toString('hex');
const STATE_FILE_PATH = path.join(os.tmpdir(), 'indianbuy-server-state.json');
const LEGACY_STATE_FILE_PATH = path.join(os.tmpdir(), 'earnwern-server-state.json');

interface CacheEntry {
  status: number;
  body: string;
  expiresAt: number;
}

interface FailedRequestLog {
  timestamp: string;
  endpoint: string;
  status: number;
  message: string;
}

interface LiveCategorySummary {
  id: number;
  name: string;
  campaignsCount: number;
  indiaCampaignsCount: number;
  offersCount: number;
  couponsCount: number;
  indiaWorkingCount: number;
  totalCount: number;
}

interface PersistedServerState {
  claimedAdminHash?: string;
  featuredNote?: string;
  heroTagline?: string;
  lastSyncAt?: string;
  liveCategories?: LiveCategorySummary[];
  liveCategoriesSyncedAt?: string;
  liveCategoriesVersion?: number;
}

function loadServerState(): PersistedServerState {
  for (const filePath of [STATE_FILE_PATH, LEGACY_STATE_FILE_PATH]) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return parsed as PersistedServerState;
        }
      }
    } catch {
      // Ignore corrupt state
    }
  }
  return {};
}

function saveServerState(nextState: PersistedServerState): void {
  try {
    fs.writeFileSync(STATE_FILE_PATH, JSON.stringify(nextState, null, 2), { mode: 0o600 });
  } catch {
    // Ignore write failure in read-only runtimes
  }
}

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const derived = crypto.scryptSync(passcode, salt, 64);
    const expected = Buffer.from(keyHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function verifyEnvPasscode(candidate: string, envPasscode: string): boolean {
  const candidateDigest = crypto.createHash('sha256').update(candidate).digest();
  const envDigest = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(candidateDigest, envDigest);
}

function signAdminToken(): string {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 12 * 60 * 60 * 1000, // 12h session
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function isBlockedPrivateHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower === '169.254.169.254'
  ) {
    return true;
  }
  const ipv4Match = lower.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  return false;
}

function resolveCanonicalOrigin(): string {
  return SITE_URL;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHtmlPlain(html?: unknown): string {
  if (typeof html !== 'string' || !html.trim()) return '';
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\bcuelinks\b/gi, BRAND_NAME)
    .replace(/\s+/g, ' ')
    .trim();
}

function toIsoDate(input?: string): string {
  if (input) {
    const parsed = Date.parse(input);
    if (Number.isFinite(parsed)) {
      return new Date(parsed).toISOString().slice(0, 10);
    }
  }
  return new Date().toISOString().slice(0, 10);
}

interface SitemapEntry {
  loc: string;
  changefreq: string;
  priority: string;
  lastmod?: string;
}

function buildSitemapXml(origin: string, entries: SitemapEntry[]): string {
  const urls = entries
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(`${origin}${entry.loc}`)}</loc>${entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}

interface RouteSeoMeta {
  title: string;
  description: string;
  canonicalPath: string;
  ogType: 'website' | 'article' | 'product';
  ogImage: string;
  ogImageAlt: string;
  noIndex?: boolean;
  followOnNoIndex?: boolean;
  jsonLd?: Array<Record<string, unknown>>;
  ssrHtml?: string;
}

const STATIC_ROUTE_SEO: Record<string, { title: string; description: string; noIndex?: boolean }> = {
  '/': {
    title: BRAND_DEFAULT_TITLE,
    description: BRAND_DEFAULT_DESCRIPTION,
  },
  '/products': {
    title: `All Partner Brands & Deals | ${BRAND_NAME}`,
    description:
      'Browse 1,400+ verified partner brands, AI tools, software discounts, daily deals, and financial offers on IndianBuy.',
  },
  '/tools': {
    title: `${CALCULATOR_REGISTRY.length} Free Finance, AI & Shopping Calculators | ${BRAND_NAME}`,
    description:
      'Use free 2026 Indian EMI, SIP, new tax regime, crypto tax, AI token, EV vs petrol, solar ROI, and shopping discount calculators on IndianBuy.',
  },
  '/tools/trending-2026': {
    title: `Trending 2026 Free Calculators & AI/Tax Tools | ${BRAND_NAME}`,
    description:
      'Explore 16 trending 2026 calculators including 2026 New Tax Regime, Crypto Tax India, AI Token Cost, EV vs Petrol, Solar ROI, FIRE Number, and Creator Earnings.',
  },
  '/blog': {
    title: `${BRAND_NAME} Insights – Finance, AI & Shopping Guides`,
    description:
      'Read practical IndianBuy guides on credit cards, home loans, mutual funds, Demat accounts, tax planning, AI tools, software, and smart shopping.',
  },
  '/compare': {
    title: `Compare Credit Cards, Loans & Deals | ${BRAND_NAME}`,
    description:
      'Compare top Indian credit cards, Demat accounts, personal loans, and partner brand offers side-by-side on IndianBuy.',
  },
  '/sitemap': {
    title: `Site Directory & Sitemap | ${BRAND_NAME}`,
    description:
      'Browse IndianBuy’s full directory of product categories, partner brands, daily deals, calculators, guides, and trust policies.',
  },
  '/about': {
    title: `About ${BRAND_NAME} – Deals, Finance & Smart Tools`,
    description:
      'Learn how IndianBuy brings together verified online brand deals, credit cards, financial comparisons, and 75+ free calculators.',
  },
  '/faq': {
    title: `Frequently Asked Questions (FAQ) | ${BRAND_NAME}`,
    description:
      'Straight, factual answers about how IndianBuy works, how live brands, deals, coupons, and financial listings are handled, and how our browser-based calculators protect your privacy.',
  },
  '/contact': {
    title: `Contact ${BRAND_NAME} – Support & Partnerships`,
    description:
      'Reach the IndianBuy team for calculator feedback, broken deal reports, or brand and partner inquiries.',
  },
  '/privacy': {
    title: `Privacy Policy | ${BRAND_NAME}`,
    description:
      'Read IndianBuy’s privacy policy explaining how local browser calculation data, cookies, and partner redirects are handled.',
  },
  '/terms': {
    title: `Terms of Use | ${BRAND_NAME}`,
    description:
      'Review IndianBuy’s Terms of Use covering calculator estimates, third-party merchant terms, and platform usage rules.',
  },
  '/affiliate-disclosure': {
    title: `Affiliate Disclosure | ${BRAND_NAME}`,
    description:
      'Full transparency: IndianBuy may earn affiliate commissions on qualifying partner purchases or financial sign-ups at zero extra cost to users.',
  },
  '/disclaimer': {
    title: `Financial Disclaimer & Disclosure | ${BRAND_NAME}`,
    description:
      'Important notice regarding financial calculators, third-party partner rates, and affiliate disclosures on IndianBuy.',
  },
  '/cookie-policy': {
    title: `Cookie Policy | ${BRAND_NAME}`,
    description:
      'Understand how IndianBuy and verified affiliate partners use browser storage and cookies.',
  },
  '/admin': {
    title: `Admin Console | ${BRAND_NAME}`,
    description: 'Protected operations console for IndianBuy.',
    noIndex: true,
  },
};

interface LiveCatalogPreviewItem {
  name: string;
  path: string;
  provider: string;
  category?: string;
  couponCode?: string;
  description?: string;
}

type LiveProductSeoLookup = (slug: string, origin: string, defaultImage: string) => RouteSeoMeta | null;
type LiveCatalogListLookup = (categoryId?: number, limit?: number) => LiveCatalogPreviewItem[];

function buildBlogPostSsrHtml(post: (typeof blogPosts)[number]): string {
  const sectionsHtml = (post.sections || [])
    .map((sec) => {
      const paras = (sec.paragraphs || [])
        .map((p) => `<p class="mt-2 text-slate-700">${escapeHtmlText(p)}</p>`)
        .join('');
      const bullets =
        sec.bullets && sec.bullets.length > 0
          ? `<ul class="mt-2 list-disc pl-5 space-y-1 text-slate-700">${sec.bullets
              .map((b) => `<li>${escapeHtmlText(b)}</li>`)
              .join('')}</ul>`
          : '';
      return `<section class="mt-6"><h2 class="text-xl font-bold text-slate-900">${escapeHtmlText(sec.heading)}</h2>${paras}${bullets}</section>`;
    })
    .join('');

  return `<main class="max-w-4xl mx-auto px-4 py-8">
  <article>
    <p class="text-sm text-violet-700 font-semibold">${escapeHtmlText(post.category)}</p>
    <h1 class="text-3xl font-extrabold text-slate-900 mt-1">${escapeHtmlText(post.title)}</h1>
    <p class="text-sm text-slate-600 mt-2">By ${escapeHtmlText(post.author)} · ${escapeHtmlText(post.date)} · ${escapeHtmlText(post.readTime)}</p>
    <p class="mt-4 text-lg text-slate-800">${escapeHtmlText(post.excerpt)}</p>
    ${sectionsHtml}
    <nav class="mt-8 pt-4 border-t border-slate-200 flex flex-wrap gap-4 text-sm">
      <a href="/blog">All IndianBuy Guides</a>
      ${post.relatedToolLink ? `<a href="${escapeHtmlAttr(post.relatedToolLink)}">${escapeHtmlText(post.relatedToolName || 'Related Calculator')}</a>` : ''}
      ${post.relatedProductLink ? `<a href="${escapeHtmlAttr(post.relatedProductLink)}">${escapeHtmlText(post.relatedProductLabel || 'Explore Offers')}</a>` : ''}
    </nav>
  </article>
</main>`;
}

function getSortedBlogPosts() {
  return [...blogPosts].sort((a, b) => {
    const da = Date.parse(a.date);
    const db = Date.parse(b.date);
    return (Number.isFinite(db) ? db : 0) - (Number.isFinite(da) ? da : 0);
  });
}

function buildBlogIndexSsrHtml(): string {
  const articlesHtml = getSortedBlogPosts()
    .map(
      (post) => `<article class="py-4 border-b border-slate-200">
      <p class="text-xs font-semibold text-violet-700">${escapeHtmlText(post.category)} · ${escapeHtmlText(post.date)}</p>
      <h2 class="text-xl font-bold text-slate-900 mt-1"><a href="/blog/${escapeHtmlAttr(post.slug)}">${escapeHtmlText(post.title)}</a></h2>
      <p class="text-sm text-slate-700 mt-1">${escapeHtmlText(post.excerpt)}</p>
      <p class="text-xs text-slate-500 mt-1">By ${escapeHtmlText(post.author)} · ${escapeHtmlText(post.readTime)}</p>
    </article>`
    )
    .join('');

  return `<main class="max-w-5xl mx-auto px-4 py-8">
  <h1 class="text-3xl font-extrabold text-slate-900">${escapeHtmlText(BRAND_NAME)} Insights – Finance, AI &amp; Shopping Guides</h1>
  <p class="mt-2 text-slate-700">Practical 2026 and evergreen guides on credit cards, home loans, mutual funds, Demat accounts, tax planning, AI tools, software, and smart shopping.</p>
  <section class="mt-6">${articlesHtml}</section>
</main>`;
}

function buildCatalogSsrHtml(
  heading: string,
  description: string,
  items: LiveCatalogPreviewItem[]
): string {
  const catsHtml = CATEGORIES.slice(0, 14)
    .map(
      (c) =>
        `<li><a href="/products/${escapeHtmlAttr(c.slug)}">${escapeHtmlText(c.name)}</a></li>`
    )
    .join('');

  const itemsHtml = items
    .map(
      (item) => `<li class="py-2 border-b border-slate-100">
      <a href="${escapeHtmlAttr(item.path)}" class="font-semibold text-slate-900">${escapeHtmlText(item.name)}</a>
      ${item.provider ? `<span class="text-sm text-slate-600"> — ${escapeHtmlText(item.provider)}</span>` : ''}
      ${item.couponCode ? `<span class="text-xs font-mono"> (Code: ${escapeHtmlText(item.couponCode)})</span>` : ''}
      ${item.description ? `<p class="text-sm text-slate-700 mt-0.5">${escapeHtmlText(item.description.slice(0, 200))}</p>` : ''}
    </li>`
    )
    .join('');

  return `<main class="max-w-5xl mx-auto px-4 py-8">
  <h1 class="text-3xl font-extrabold text-slate-900">${escapeHtmlText(heading)}</h1>
  <p class="mt-2 text-slate-700">${escapeHtmlText(description)}</p>
  <nav aria-label="Categories" class="mt-4"><ul class="flex flex-wrap gap-3 text-sm">${catsHtml}</ul></nav>
  ${items.length > 0 ? `<section class="mt-6"><h2 class="text-xl font-bold text-slate-900">Featured Live Brands &amp; Deals</h2><ul class="mt-3">${itemsHtml}</ul></section>` : ''}
</main>`;
}

function resolveRouteSeo(
  reqPath: string,
  query: Request['query'],
  origin: string,
  lookupLiveProduct?: LiveProductSeoLookup,
  lookupLiveCatalog?: LiveCatalogListLookup
): RouteSeoMeta {
  const cleanPath = reqPath.length > 1 ? reqPath.replace(/\/+$/, '') : '/';
  const defaultImage = `${origin}${BRAND_OG_IMAGE_PATH}`;
  const defaultAlt = `${BRAND_NAME} — Verified Deals, Coupons, Credit Cards & Calculators`;

  const hasSearchQuery =
    typeof query.q === 'string' && query.q.trim().length > 0 && cleanPath.startsWith('/products');

  if (STATIC_ROUTE_SEO[cleanPath]) {
    const entry = STATIC_ROUTE_SEO[cleanPath];
    let title = entry.title;
    let description = entry.description;
    let jsonLd: Array<Record<string, unknown>> | undefined;
    let ssrHtml: string | undefined;

    if (cleanPath === '/') {
      const liveItems = lookupLiveCatalog ? lookupLiveCatalog(undefined, 20) : [];
      const sortedPosts = getSortedBlogPosts();
      jsonLd = [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: title,
          description,
          url: `${origin}/`,
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['main h1', 'main p'],
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: WEBSITE_FAQS.slice(0, 6).map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        },
        ...(liveItems.length > 0
          ? [
              {
                '@context': 'https://schema.org',
                '@type': 'ItemList',
                name: 'Featured Brands & Deals on IndianBuy',
                numberOfItems: liveItems.length,
                itemListElement: liveItems.map((item, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: item.name,
                  url: `${origin}${item.path}`,
                })),
              },
            ]
          : []),
      ];
      ssrHtml = `<main class="max-w-5xl mx-auto px-4 py-8">
  <h1 class="text-3xl font-extrabold text-slate-900">${escapeHtmlText(title)}</h1>
  <p class="mt-2 text-slate-700">${escapeHtmlText(description)}</p>
  <section class="mt-6">
    <h2 class="text-xl font-bold text-slate-900">Explore IndianBuy</h2>
    <ul class="mt-2 space-y-1 text-sm">
      <li><a href="/products">All Partner Brands &amp; Deals</a></li>
      <li><a href="/products?tab=deals">Live Deals &amp; Coupons</a></li>
      <li><a href="/products?tab=finance">Credit Cards, Demat &amp; Finance</a></li>
      <li><a href="/tools">${CALCULATOR_REGISTRY.length} Free Financial &amp; Shopping Calculators</a></li>
      <li><a href="/tools/trending-2026">16 Trending 2026 Calculators</a></li>
      <li><a href="/blog">IndianBuy Insights Blog (${blogPosts.length} Guides)</a></li>
    </ul>
  </section>
  ${liveItems.length > 0 ? `<section class="mt-6"><h2 class="text-xl font-bold text-slate-900">Top Live Offers</h2><ul class="mt-2 space-y-1">${liveItems.slice(0, 12).map((i) => `<li><a href="${escapeHtmlAttr(i.path)}">${escapeHtmlText(i.name)}</a></li>`).join('')}</ul></section>` : ''}
  <section class="mt-6">
    <h2 class="text-xl font-bold text-slate-900">Latest 2026 Finance, AI &amp; Shopping Guides</h2>
    <ul class="mt-2 space-y-1">${sortedPosts.slice(0, 30).map((p) => `<li><a href="/blog/${escapeHtmlAttr(p.slug)}">${escapeHtmlText(p.title)}</a></li>`).join('')}</ul>
  </section>
</main>`;
    } else if (cleanPath === '/faq') {
      jsonLd = [
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: WEBSITE_FAQS.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'FAQ', item: `${origin}/faq` },
          ],
        },
      ];
      ssrHtml = `<main class="max-w-4xl mx-auto px-4 py-8">
  <h1 class="text-3xl font-extrabold text-slate-900">${escapeHtmlText(title)}</h1>
  <p class="mt-2 text-slate-700">${escapeHtmlText(description)}</p>
  <dl class="mt-6 space-y-4">
    ${WEBSITE_FAQS.map(
      (faq) => `<div class="border-b border-slate-200 pb-3">
      <dt class="font-bold text-slate-900">${escapeHtmlText(faq.question)}</dt>
      <dd class="mt-1 text-slate-700">${escapeHtmlText(faq.answer)}</dd>
    </div>`
    ).join('')}
  </dl>
</main>`;
    } else if (cleanPath === '/blog') {
      const sortedPosts = getSortedBlogPosts();
      jsonLd = [
        {
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: `${BRAND_NAME} Insights`,
          description,
          url: `${origin}/blog`,
          inLanguage: 'en-IN',
          publisher: { '@type': 'Organization', name: BRAND_NAME, url: `${origin}/` },
          blogPost: sortedPosts.map((post) => ({
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.excerpt,
            url: `${origin}/blog/${post.slug}`,
            datePublished: toIsoDate(post.date),
            articleSection: post.category,
            author: { '@type': 'Person', name: post.author },
            image: post.image || defaultImage,
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${origin}/blog` },
          ],
        },
      ];
      ssrHtml = buildBlogIndexSsrHtml();
    } else if (cleanPath === '/products') {
      if (query.tab === 'deals') {
        title = `Live Deals & Verified Coupons | ${BRAND_NAME}`;
        description =
          'Claim verified daily promo codes, discounts, and live deals across India’s top online stores on IndianBuy.';
      } else if (query.tab === 'finance') {
        title = `Credit Cards, Demat & Finance Offers | ${BRAND_NAME}`;
        description =
          'Compare credit cards, Demat accounts, personal loans, savings accounts, and mutual fund apps on IndianBuy.';
      }
      const liveItems = !hasSearchQuery && lookupLiveCatalog ? lookupLiveCatalog(undefined, 30) : [];
      jsonLd = [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: title,
          description,
          url: `${origin}/products`,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Products', item: `${origin}/products` },
          ],
        },
        ...(liveItems.length > 0
          ? [
              {
                '@context': 'https://schema.org',
                '@type': 'ItemList',
                name: title,
                numberOfItems: liveItems.length,
                itemListElement: liveItems.map((item, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: item.name,
                  url: `${origin}${item.path}`,
                })),
              },
            ]
          : []),
      ];
      ssrHtml = buildCatalogSsrHtml(title, description, liveItems);
    } else if (cleanPath === '/tools') {
      jsonLd = [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: title,
          description,
          url: `${origin}/tools`,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: title,
          numberOfItems: CALCULATOR_REGISTRY.length,
          itemListElement: CALCULATOR_REGISTRY.map((c, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: c.name,
            description: c.description,
            url: `${origin}/calculator/${c.slug}`,
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Tools', item: `${origin}/tools` },
          ],
        },
      ];
      ssrHtml = `<main class="max-w-5xl mx-auto px-4 py-8">
  <h1 class="text-3xl font-extrabold text-slate-900">${escapeHtmlText(title)}</h1>
  <p class="mt-2 text-slate-700">${escapeHtmlText(description)}</p>
  <ul class="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2">${CALCULATOR_REGISTRY.map(
    (c) => `<li><a href="/calculator/${escapeHtmlAttr(c.slug)}">${escapeHtmlText(c.name)}</a> — ${escapeHtmlText(c.description)}</li>`
  ).join('')}</ul>
</main>`;
    } else if (cleanPath === '/tools/trending-2026') {
      const trendingList = CALCULATOR_REGISTRY.filter((c) => c.trending2026);
      jsonLd = [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: title,
          description,
          url: `${origin}/tools/trending-2026`,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: title,
          numberOfItems: trendingList.length,
          itemListElement: trendingList.map((c, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: c.name,
            description: c.description,
            url: `${origin}/calculator/${c.slug}`,
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Tools', item: `${origin}/tools` },
            { '@type': 'ListItem', position: 3, name: 'Trending 2026', item: `${origin}/tools/trending-2026` },
          ],
        },
      ];
      ssrHtml = `<main class="max-w-5xl mx-auto px-4 py-8">
  <h1 class="text-3xl font-extrabold text-slate-900">${escapeHtmlText(title)}</h1>
  <p class="mt-2 text-slate-700">${escapeHtmlText(description)}</p>
  <ul class="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2">${trendingList.map(
    (c) => `<li><a href="/calculator/${escapeHtmlAttr(c.slug)}">${escapeHtmlText(c.name)}</a> — ${escapeHtmlText(c.description)}</li>`
  ).join('')}</ul>
</main>`;
    } else if (!entry.noIndex) {
      ssrHtml = `<main class="max-w-4xl mx-auto px-4 py-8">
  <h1 class="text-3xl font-extrabold text-slate-900">${escapeHtmlText(title)}</h1>
  <p class="mt-2 text-slate-700">${escapeHtmlText(description)}</p>
</main>`;
    }

    return {
      title,
      description,
      canonicalPath: cleanPath,
      ogType: 'website',
      ogImage: defaultImage,
      ogImageAlt: defaultAlt,
      noIndex: entry.noIndex || hasSearchQuery,
      followOnNoIndex: hasSearchQuery,
      jsonLd,
      ssrHtml,
    };
  }

  if (cleanPath.startsWith('/products/')) {
    const slug = cleanPath.slice('/products/'.length).toLowerCase();
    const cat = CATEGORIES.find((c) => c.slug === slug);
    if (cat) {
      const title = `${cat.name} Offers & Brands | ${BRAND_NAME}`;
      const liveItems = !hasSearchQuery && lookupLiveCatalog ? lookupLiveCatalog(cat.apiId, 30) : [];
      return {
        title,
        description: cat.description,
        canonicalPath: `/products/${cat.slug}`,
        ogType: 'website',
        ogImage: defaultImage,
        ogImageAlt: `${cat.name} deals on ${BRAND_NAME}`,
        noIndex: hasSearchQuery,
        followOnNoIndex: hasSearchQuery,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: title,
            description: cat.description,
            url: `${origin}/products/${cat.slug}`,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
              { '@type': 'ListItem', position: 2, name: 'Products', item: `${origin}/products` },
              { '@type': 'ListItem', position: 3, name: cat.name, item: `${origin}/products/${cat.slug}` },
            ],
          },
          ...(liveItems.length > 0
            ? [
                {
                  '@context': 'https://schema.org',
                  '@type': 'ItemList',
                  name: title,
                  numberOfItems: liveItems.length,
                  itemListElement: liveItems.map((item, idx) => ({
                    '@type': 'ListItem',
                    position: idx + 1,
                    name: item.name,
                    url: `${origin}${item.path}`,
                  })),
                },
              ]
            : []),
        ],
        ssrHtml: buildCatalogSsrHtml(title, cat.description, liveItems),
      };
    }
  }

  if (cleanPath.startsWith('/product/')) {
    const slug = cleanPath.slice('/product/'.length).toLowerCase();
    const liveSeo = lookupLiveProduct ? lookupLiveProduct(slug, origin, defaultImage) : null;
    if (liveSeo) {
      return liveSeo;
    }
    return {
      title: `Offer & Brand Details | ${BRAND_NAME}`,
      description: `Explore verified live brand offers, promo codes, and official store links on ${BRAND_NAME}.`,
      canonicalPath: `/product/${slug}`,
      ogType: 'product',
      ogImage: defaultImage,
      ogImageAlt: defaultAlt,
      ssrHtml: `<main class="max-w-4xl mx-auto px-4 py-8">
  <h1 class="text-2xl font-bold text-slate-900">Offer &amp; Brand Details</h1>
  <p class="mt-2 text-slate-700">Explore verified live brand offers, promo codes, and official store links on ${escapeHtmlText(BRAND_NAME)}.</p>
  <p class="mt-4"><a href="/products">Browse All Verified Brands &amp; Deals</a></p>
</main>`,
    };
  }

  if (cleanPath.startsWith('/calculator/')) {
    const slug = cleanPath.slice('/calculator/'.length).toLowerCase();
    const calc = CALCULATOR_REGISTRY.find((c) => c.slug === slug);
    if (calc) {
      const calcUrl = `${origin}/calculator/${calc.slug}`;
      const calcContent = getCalculatorContent(calc.slug);
      const calcFaqs = calcContent.content?.faq || [];
      const keyTakeaways = calcContent.content?.keyTakeaways || [];
      const richDescription =
        calcContent.metaDescription && !/use our free financial calculator/i.test(calcContent.metaDescription)
          ? calcContent.metaDescription
          : `${calc.description} Free online calculator at IndianBuy.`;

      return {
        title: `${calc.name} | ${BRAND_NAME}`,
        description: richDescription,
        canonicalPath: `/calculator/${calc.slug}`,
        ogType: 'website',
        ogImage: defaultImage,
        ogImageAlt: `${calc.name} on ${BRAND_NAME}`,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: calc.name,
            description: richDescription,
            url: calcUrl,
            applicationCategory: 'FinanceApplication',
            operatingSystem: 'All',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
            provider: { '@type': 'Organization', name: BRAND_NAME, url: `${origin}/` },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
              { '@type': 'ListItem', position: 2, name: 'Calculators', item: `${origin}/tools` },
              { '@type': 'ListItem', position: 3, name: calc.name, item: calcUrl },
            ],
          },
          ...(calcFaqs.length > 0
            ? [
                {
                  '@context': 'https://schema.org',
                  '@type': 'FAQPage',
                  mainEntity: calcFaqs.map((item) => ({
                    '@type': 'Question',
                    name: item.question,
                    acceptedAnswer: { '@type': 'Answer', text: item.answer },
                  })),
                },
              ]
            : []),
        ],
        ssrHtml: `<main class="max-w-4xl mx-auto px-4 py-8">
  <p class="text-sm text-violet-700 font-semibold">${escapeHtmlText(calc.category)}${calc.trending2026 ? ' · Trending 2026' : ''}</p>
  <h1 class="text-3xl font-extrabold text-slate-900 mt-1">${escapeHtmlText(calc.name)}</h1>
  <p class="mt-2 text-slate-700">${escapeHtmlText(richDescription)}</p>
  ${keyTakeaways.length > 0 ? `<ul class="mt-4 list-disc pl-5 text-slate-700">${keyTakeaways.map((k) => `<li>${escapeHtmlText(k)}</li>`).join('')}</ul>` : ''}
  ${calcFaqs.length > 0 ? `<section class="mt-6"><h2 class="text-xl font-bold text-slate-900">Frequently Asked Questions</h2><dl class="mt-3 space-y-3">${calcFaqs.map((f) => `<div><dt class="font-semibold text-slate-900">${escapeHtmlText(f.question)}</dt><dd class="text-slate-700 mt-1">${escapeHtmlText(f.answer)}</dd></div>`).join('')}</dl></section>` : ''}
  <p class="mt-4"><a href="/tools">View All ${CALCULATOR_REGISTRY.length} Free Calculators</a></p>
</main>`,
      };
    }
  }

  if (cleanPath.startsWith('/blog/')) {
    const slug = cleanPath.slice('/blog/'.length).toLowerCase();
    const post = blogPosts.find((p) => p.slug === slug);
    if (post) {
      const img = post.image && /^https?:\/\//i.test(post.image) ? post.image : defaultImage;
      const articleUrl = `${origin}/blog/${post.slug}`;
      const isoDate = toIsoDate(post.date);
      const articleBody = [
        post.excerpt,
        ...(post.sections || []).flatMap((sec) => [
          sec.heading,
          ...(sec.paragraphs || []),
          ...(sec.bullets || []),
        ]),
      ]
        .filter(Boolean)
        .join('\n\n');

      return {
        title: `${post.title} | ${BRAND_NAME} Insights`,
        description: post.excerpt,
        canonicalPath: `/blog/${post.slug}`,
        ogType: 'article',
        ogImage: img,
        ogImageAlt: post.title,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.excerpt,
            articleBody,
            image: img,
            datePublished: isoDate,
            dateModified: isoDate,
            isAccessibleForFree: true,
            keywords: `${post.category}, ${post.title}, ${BRAND_NAME}`,
            author: { '@type': 'Person', name: post.author },
            publisher: {
              '@type': 'Organization',
              name: BRAND_NAME,
              logo: { '@type': 'ImageObject', url: `${origin}/icon-512.png` },
            },
            mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl },
            articleSection: post.category,
            inLanguage: 'en-IN',
            speakable: {
              '@type': 'SpeakableSpecification',
              cssSelector: ['article h1', 'article p'],
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
              { '@type': 'ListItem', position: 2, name: 'Blog', item: `${origin}/blog` },
              { '@type': 'ListItem', position: 3, name: post.title, item: articleUrl },
            ],
          },
        ],
        ssrHtml: buildBlogPostSsrHtml(post),
      };
    }
  }

  return {
    title: BRAND_DEFAULT_TITLE,
    description: BRAND_DEFAULT_DESCRIPTION,
    canonicalPath: cleanPath,
    ogType: 'website',
    ogImage: defaultImage,
    ogImageAlt: defaultAlt,
  };
}

function injectRouteSeo(html: string, meta: RouteSeoMeta, origin: string): string {
  const canonicalUrl = `${origin}${meta.canonicalPath}`;
  const robots = meta.noIndex
    ? meta.followOnNoIndex
      ? 'noindex, follow'
      : 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const t = escapeHtmlAttr(meta.title);
  const d = escapeHtmlAttr(meta.description.slice(0, 300));
  const u = escapeHtmlAttr(canonicalUrl);
  const img = escapeHtmlAttr(meta.ogImage);
  const alt = escapeHtmlAttr(meta.ogImageAlt);
  const r = escapeHtmlAttr(robots);

  const isDefaultImage = meta.ogImage === `${origin}${BRAND_OG_IMAGE_PATH}`;

  let output = html
    .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${t}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/i,
      () => `<meta name="description" content="${d}" />`
    )
    .replace(
      /<meta\s+name="robots"[\s\S]*?\/>/i,
      () => `<meta name="robots" content="${r}" />`
    )
    .replace(
      /<meta\s+name="googlebot"[\s\S]*?\/>/i,
      () => `<meta name="googlebot" content="${r}" />`
    )
    .replace(
      /<meta\s+name="bingbot"[\s\S]*?\/>/i,
      () => `<meta name="bingbot" content="${r}" />`
    )
    .replace(
      /<link\s+rel="canonical"[\s\S]*?\/>/i,
      () => `<link rel="canonical" href="${u}" />`
    )
    .replace(
      /<link\s+rel="alternate"\s+hreflang="en-IN"[\s\S]*?\/>/i,
      () => `<link rel="alternate" hreflang="en-IN" href="${u}" />`
    )
    .replace(
      /<link\s+rel="alternate"\s+hreflang="x-default"[\s\S]*?\/>/i,
      () => `<link rel="alternate" hreflang="x-default" href="${u}" />`
    )
    .replace(
      /<meta\s+property="og:type"[\s\S]*?\/>/i,
      () => `<meta property="og:type" content="${meta.ogType}" />`
    )
    .replace(
      /<meta\s+property="og:url"[\s\S]*?\/>/i,
      () => `<meta property="og:url" content="${u}" />`
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/>/i,
      () => `<meta property="og:title" content="${t}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/i,
      () => `<meta property="og:description" content="${d}" />`
    )
    .replace(
      /<meta\s+property="og:image"[\s\S]*?\/>/i,
      () => `<meta property="og:image" content="${img}" />`
    )
    .replace(
      /<meta\s+property="og:image:secure_url"[\s\S]*?\/>/i,
      () => `<meta property="og:image:secure_url" content="${img}" />`
    )
    .replace(
      /<meta\s+property="og:image:alt"[\s\S]*?\/>/i,
      () => `<meta property="og:image:alt" content="${alt}" />`
    )
    .replace(
      /<meta\s+name="twitter:url"[\s\S]*?\/>/i,
      () => `<meta name="twitter:url" content="${u}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
      () => `<meta name="twitter:title" content="${t}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
      () => `<meta name="twitter:description" content="${d}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"[\s\S]*?\/>/i,
      () => `<meta name="twitter:image" content="${img}" />`
    )
    .replace(
      /<meta\s+name="twitter:image:alt"[\s\S]*?\/>/i,
      () => `<meta name="twitter:image:alt" content="${alt}" />`
    );

  if (!isDefaultImage) {
    output = output
      .replace(/\s*<meta\s+property="og:image:type"[\s\S]*?\/>/i, '')
      .replace(/\s*<meta\s+property="og:image:width"[\s\S]*?\/>/i, '')
      .replace(/\s*<meta\s+property="og:image:height"[\s\S]*?\/>/i, '');
  }

  if (meta.jsonLd && meta.jsonLd.length > 0) {
    const serialized = JSON.stringify(
      meta.jsonLd.length === 1 ? meta.jsonLd[0] : meta.jsonLd
    ).replace(/<\/script/gi, '<\\/script');
    output = output.replace(
      /<\/head>/i,
      () => `  <script id="indianbuy-ssr-jsonld" type="application/ld+json">${serialized}</script>\n  </head>`
    );
  }

  if (meta.ssrHtml) {
    output = output.replace(
      /<div\s+id="root"><\/div>/i,
      () => `<div id="root">${meta.ssrHtml}</div>`
    );
  }

  return output;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Canonical www -> apex redirect (https://www.indianbuy.shop -> https://indianbuy.shop)
  app.use((req, res, next) => {
    const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
      .split(',')[0]
      .trim()
      .toLowerCase()
      .replace(/:\d+$/, '');
    if (rawHost === BRAND_ALT_DOMAIN && (req.method === 'GET' || req.method === 'HEAD')) {
      const safePath =
        req.originalUrl && req.originalUrl.startsWith('/') && !req.originalUrl.startsWith('//')
          ? req.originalUrl
          : '/';
      res.redirect(301, `${SITE_URL}${safePath}`);
      return;
    }
    next();
  });

  // Baseline security headers (keeping iframe preview compatible)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  const apiCache = new Map<string, CacheEntry>();
  const failedLogs: FailedRequestLog[] = [];
  let state: PersistedServerState = loadServerState();
  let totalRequests = 0;
  let cacheHits = 0;

  let cachedLiveCategories: { items: LiveCategorySummary[]; syncedAt: string; expiresAt: number } | null =
    state.liveCategoriesVersion === CATEGORIES_SCHEMA_VERSION &&
    Array.isArray(state.liveCategories) &&
    state.liveCategories.length > 0 &&
    state.liveCategoriesSyncedAt
      ? {
          items: state.liveCategories.filter(
            (item) => typeof item.indiaWorkingCount === 'number' && item.indiaWorkingCount >= MIN_WORKING_INDIA_ITEMS
          ),
          syncedAt: state.liveCategoriesSyncedAt,
          expiresAt: Date.parse(state.liveCategoriesSyncedAt) + CATEGORIES_CACHE_TTL_MS,
        }
      : null;
  let categoriesSyncInFlight: Promise<LiveCategorySummary[] | null> | null = null;
  const liveCampaignById = new Map<number, Record<string, any>>();
  const liveOfferById = new Map<number, Record<string, any>>();

  const slugifyServer = (text: string, maxLen = 58): string =>
    (text || '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, maxLen)
      .replace(/-+$/g, '');

  const cleanServerCampaignName = (rawName: string): string =>
    (rawName || '')
      .replace(/\s*[-–|]?\s*\b(CPL|CPA|CPS|CPI|CPR|CPO)\b\s*/gi, ' ')
      .replace(/\s*\((Web|Mobile|Android|iOS|India|IN)\)\s*/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const buildCampaignSlug = (c: Record<string, any>): string => {
    const id = Number(c.id);
    const part = slugifyServer(cleanServerCampaignName(String(c.name || '')));
    return part ? `brand-${id}-${part}` : `brand-${id}`;
  };

  const buildOfferSlug = (o: Record<string, any>): string => {
    const id = Number(o.id);
    const part = slugifyServer(`${String(o.campaign || '')} ${String(o.title || '')}`);
    return part ? `deal-${id}-${part}` : `deal-${id}`;
  };

  const sanitizeServerImage = (raw: unknown): string => {
    const trimmed = typeof raw === 'string' ? raw.trim() : '';
    if (!trimmed) return '';
    const lower = trimmed.toLowerCase();
    if (lower.includes('missing.png') || lower.includes('no-image') || lower.includes('placeholder')) {
      return '';
    }
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (trimmed.startsWith('//')) return `https:${trimmed}`;
    return '';
  };

  const indexUpstreamPayload = (endpoint: string, body: string) => {
    if (endpoint !== 'campaigns' && endpoint !== 'offers') return;
    try {
      const parsed = JSON.parse(body);
      if (endpoint === 'campaigns' && Array.isArray(parsed.campaigns)) {
        for (const c of parsed.campaigns) {
          const id = Number(c?.id);
          if (Number.isFinite(id) && id > 0) liveCampaignById.set(id, c);
        }
      } else if (endpoint === 'offers' && Array.isArray(parsed.offers)) {
        for (const o of parsed.offers) {
          const id = Number(o?.id);
          if (Number.isFinite(id) && id > 0) liveOfferById.set(id, o);
        }
      }
    } catch {
      // Ignore non-JSON body
    }
  };

  const lookupLiveProductSeo: LiveProductSeoLookup = (slug, origin, defaultImage) => {
    const match = slug.match(/^(brand|deal)-(\d+)(?:-|$)/i);
    if (!match) return null;
    const kind = match[1].toLowerCase();
    const id = Number(match[2]);
    if (kind === 'brand') {
      const c = liveCampaignById.get(id);
      if (!c) return null;
      const name = cleanServerCampaignName(String(c.name || 'Partner Brand'));
      const canonicalSlug = buildCampaignSlug(c);
      const productUrl = `${origin}/product/${canonicalSlug}`;
      const categoryName =
        Array.isArray(c.categories) && c.categories[0]?.name
          ? String(c.categories[0].name).trim()
          : 'Partner Brand';
      const merchant = String(c.domain || categoryName || BRAND_NAME).trim();
      const description =
        stripHtmlPlain(c.additional_info || c.additional_info_html) ||
        `Explore live offers and details for ${name} on ${BRAND_NAME}.`;
      const ogImage = sanitizeServerImage(c.image) || defaultImage;

      return {
        title: `${name} – Offers & Details | ${BRAND_NAME}`,
        description,
        canonicalPath: `/product/${canonicalSlug}`,
        ogType: 'product',
        ogImage,
        ogImageAlt: `${name} on ${BRAND_NAME}`,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name,
            description,
            category: categoryName,
            image: ogImage,
            brand: { '@type': 'Brand', name: merchant },
            offers: {
              '@type': 'Offer',
              url: productUrl,
              availability: 'https://schema.org/InStock',
              priceCurrency: 'INR',
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
              { '@type': 'ListItem', position: 2, name: 'Products', item: `${origin}/products` },
              { '@type': 'ListItem', position: 3, name, item: productUrl },
            ],
          },
        ],
        ssrHtml: `<main class="max-w-4xl mx-auto px-4 py-8">
  <article>
    <p class="text-sm text-violet-700 font-semibold">${escapeHtmlText(categoryName)}</p>
    <h1 class="text-3xl font-extrabold text-slate-900 mt-1">${escapeHtmlText(name)}</h1>
    <p class="text-sm text-slate-600 mt-1">Official Partner: ${escapeHtmlText(merchant)}</p>
    <p class="mt-4 text-slate-800">${escapeHtmlText(description)}</p>
    <p class="mt-6 text-sm"><a href="/products">Browse All Verified Brands &amp; Deals</a></p>
  </article>
</main>`,
      };
    }

    const o = liveOfferById.get(id);
    if (!o) return null;
    const title = String(o.title || 'Live Offer').trim();
    const provider = String(o.campaign || 'Official Store').trim();
    const canonicalSlug = buildOfferSlug(o);
    const productUrl = `${origin}/product/${canonicalSlug}`;
    const couponCode = o.coupon_code ? String(o.coupon_code).trim() : '';
    const categoryName =
      o.categories && typeof o.categories === 'object'
        ? String(Object.values(o.categories)[0] || 'Special Offer').trim()
        : 'Special Offer';
    const descPlain = stripHtmlPlain(o.description);
    const description =
      descPlain ||
      `${title} — official live offer from ${provider}${couponCode ? ` (Code: ${couponCode})` : ''} on ${BRAND_NAME}.`;
    const ogImage = sanitizeServerImage(o.image_url) || defaultImage;

    return {
      title: `${title} – ${provider} | ${BRAND_NAME}`,
      description,
      canonicalPath: `/product/${canonicalSlug}`,
      ogType: 'product',
      ogImage,
      ogImageAlt: `${title} on ${BRAND_NAME}`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: title,
          description,
          category: categoryName,
          image: ogImage,
          brand: { '@type': 'Brand', name: provider },
          offers: {
            '@type': 'Offer',
            url: productUrl,
            availability: 'https://schema.org/InStock',
            priceCurrency: 'INR',
            ...(o.end_date ? { priceValidUntil: String(o.end_date) } : {}),
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Deals', item: `${origin}/products?tab=deals` },
            { '@type': 'ListItem', position: 3, name: title, item: productUrl },
          ],
        },
      ],
      ssrHtml: `<main class="max-w-4xl mx-auto px-4 py-8">
  <article>
    <p class="text-sm text-violet-700 font-semibold">${escapeHtmlText(categoryName)} · ${escapeHtmlText(provider)}</p>
    <h1 class="text-3xl font-extrabold text-slate-900 mt-1">${escapeHtmlText(title)}</h1>
    ${couponCode ? `<p class="mt-2 font-mono text-sm">Coupon Code: ${escapeHtmlText(couponCode)}</p>` : ''}
    ${o.end_date ? `<p class="text-xs text-slate-600 mt-1">Valid Until: ${escapeHtmlText(String(o.end_date))}</p>` : ''}
    <p class="mt-4 text-slate-800">${escapeHtmlText(description)}</p>
    <p class="mt-6 text-sm"><a href="/products?tab=deals">Browse All Live Deals &amp; Coupons</a></p>
  </article>
</main>`,
    };
  };

  const lookupLiveCatalogList: LiveCatalogListLookup = (categoryId, limit = 30) => {
    const items: LiveCatalogPreviewItem[] = [];
    const seen = new Set<string>();
    const matchesCat = (rawIds: number[]): boolean => {
      if (!categoryId) return true;
      return rawIds.some((id) => (CATEGORY_ID_ALIASES[id] ?? id) === categoryId);
    };

    for (const o of liveOfferById.values()) {
      if (items.length >= Math.floor(limit / 2)) break;
      const catIds =
        o.categories && typeof o.categories === 'object'
          ? Object.keys(o.categories).map((k) => Number(k)).filter(Number.isFinite)
          : [];
      if (!matchesCat(catIds)) continue;
      const pathStr = `/product/${buildOfferSlug(o)}`;
      if (seen.has(pathStr)) continue;
      seen.add(pathStr);
      items.push({
        name: String(o.title || 'Live Deal').trim(),
        path: pathStr,
        provider: String(o.campaign || 'Official Store').trim(),
        couponCode: o.coupon_code ? String(o.coupon_code).trim() : undefined,
        description: stripHtmlPlain(o.description),
      });
    }

    for (const c of liveCampaignById.values()) {
      if (items.length >= limit) break;
      const catIds = Array.isArray(c.categories)
        ? c.categories.map((cat: any) => Number(cat?.id)).filter(Number.isFinite)
        : [];
      if (!matchesCat(catIds)) continue;
      const pathStr = `/product/${buildCampaignSlug(c)}`;
      if (seen.has(pathStr)) continue;
      seen.add(pathStr);
      items.push({
        name: cleanServerCampaignName(String(c.name || 'Partner Brand')),
        path: pathStr,
        provider: String(c.domain || '').trim(),
        description: stripHtmlPlain(c.additional_info || c.additional_info_html),
      });
    }

    return items;
  };

  const getLiveProductSitemapEntries = (limit: number, lastmod: string): SitemapEntry[] => {
    const entries: SitemapEntry[] = [];
    const seen = new Set<string>();
    const campaigns = Array.from(liveCampaignById.values()).sort((a, b) => {
      const aIn = Array.isArray(a.countries) && a.countries.some((co: any) => Number(co?.id) === 252 || String(co?.iso || '').toUpperCase() === 'IN');
      const bIn = Array.isArray(b.countries) && b.countries.some((co: any) => Number(co?.id) === 252 || String(co?.iso || '').toUpperCase() === 'IN');
      return Number(bIn) - Number(aIn);
    });
    const offers = Array.from(liveOfferById.values());
    const maxOffers = Math.min(offers.length, Math.floor(limit / 2));
    for (let i = 0; i < maxOffers && entries.length < limit; i++) {
      const loc = `/product/${buildOfferSlug(offers[i])}`;
      if (!seen.has(loc)) {
        seen.add(loc);
        entries.push({ loc, changefreq: 'daily', priority: '0.8', lastmod });
      }
    }
    for (let i = 0; i < campaigns.length && entries.length < limit; i++) {
      const loc = `/product/${buildCampaignSlug(campaigns[i])}`;
      if (!seen.has(loc)) {
        seen.add(loc);
        entries.push({ loc, changefreq: 'weekly', priority: '0.75', lastmod });
      }
    }
    return entries;
  };

  const recordFailure = (endpoint: string, status: number, message: string) => {
    failedLogs.unshift({
      timestamp: new Date().toISOString(),
      endpoint,
      status,
      message: message.slice(0, 180),
    });
    if (failedLogs.length > 25) failedLogs.length = 25;
  };

  const getApiKey = () => getEnvVar('CUELINKS_API_KEY');

  const fetchUpstreamCuelinks = async (endpoint: string, searchParams: URLSearchParams) => {
    const apiKey = getApiKey();
    if (!apiKey) {
      return {
        ok: false,
        status: 503,
        body: JSON.stringify({ error: 'CUELINKS_API_KEY is not configured on the server.' }),
        cached: false,
      };
    }

    const queryStr = searchParams.toString();
    const upstreamUrl = `${CUELINKS_BASE_URL}/${endpoint}.json${queryStr ? `?${queryStr}` : ''}`;
    const cacheKey = `${endpoint}:${queryStr}`;

    if (endpoint !== 'links') {
      const hit = apiCache.get(cacheKey);
      if (hit && hit.expiresAt > Date.now()) {
        cacheHits += 1;
        return { ok: true, status: hit.status, body: hit.body, cached: true };
      }
    }

    totalRequests += 1;
    try {
      const upstream = await fetch(upstreamUrl, {
        method: 'GET',
        headers: {
          Authorization: `Token token="${apiKey}"`,
          Accept: 'application/json',
        },
      });

      const rawText = (await upstream.text()).trim();
      let safeBody = rawText;

      if (!safeBody || upstream.status === 204) {
        if (endpoint === 'campaigns') safeBody = JSON.stringify({ campaigns: [] });
        else if (endpoint === 'offers') safeBody = JSON.stringify({ offers: [], total_count: 0 });
        else safeBody = JSON.stringify({ error: 'Empty response from upstream API' });
      }

      const normalizedStatus =
        (upstream.status === 204 || !rawText) && (endpoint === 'campaigns' || endpoint === 'offers')
          ? 200
          : upstream.status;

      try {
        JSON.parse(safeBody);
      } catch {
        recordFailure(endpoint, upstream.status, 'Upstream returned non-JSON response');
        return {
          ok: false,
          status: 502,
          body: JSON.stringify({
            error: `Upstream API returned non-JSON response (HTTP ${upstream.status}).`,
          }),
          cached: false,
        };
      }

      if (upstream.ok) {
        indexUpstreamPayload(endpoint, safeBody);
        state = { ...state, lastSyncAt: new Date().toISOString() };
        saveServerState(state);
        if (endpoint !== 'links') {
          apiCache.set(cacheKey, {
            status: normalizedStatus,
            body: safeBody,
            expiresAt: Date.now() + CACHE_TTL_MS,
          });
          if (apiCache.size > 250) {
            const firstKey = apiCache.keys().next().value;
            if (firstKey) apiCache.delete(firstKey);
          }
        }
      } else {
        recordFailure(endpoint, upstream.status, `Upstream HTTP ${upstream.status}`);
      }

      return { ok: upstream.ok, status: normalizedStatus, body: safeBody, cached: false };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error';
      recordFailure(endpoint, 502, msg);
      return {
        ok: false,
        status: 502,
        body: JSON.stringify({ error: 'Failed to reach affiliate API', details: msg }),
        cached: false,
      };
    }
  };

  const knownOrderById = new Map<number, number>(CATEGORIES.map((c, idx) => [c.apiId, idx]));
  const knownSlugById = new Map<number, string>(CATEGORIES.map((c) => [c.apiId, c.slug]));
  const knownFeaturedIds = new Set<number>(CATEGORIES.filter((c) => c.featured).map((c) => c.apiId));

  const getEffectiveCategories = (): { items: LiveCategorySummary[]; synced: boolean; syncedAt: string | null } => {
    if (cachedLiveCategories && cachedLiveCategories.items.length > 0) {
      return {
        items: cachedLiveCategories.items,
        synced: true,
        syncedAt: cachedLiveCategories.syncedAt,
      };
    }
    return {
      items: [],
      synced: false,
      syncedAt: null,
    };
  };

  const refreshLiveCategories = (): Promise<LiveCategorySummary[] | null> => {
    if (!getApiKey()) return Promise.resolve(null);
    if (categoriesSyncInFlight) return categoriesSyncInFlight;

    categoriesSyncInFlight = (async () => {
      try {
        const names = new Map<number, string>();
        const campIdsByCat = new Map<number, Set<number>>();
        const indiaCampIdsByCat = new Map<number, Set<number>>();
        const offerIdsByCat = new Map<number, Set<number>>();
        const couponOfferIdsByCat = new Map<number, Set<number>>();
        let campaignsOkPages = 0;
        let offersOkPages = 0;

        // Scan campaigns in bounded parallel batches
        for (let start = 1; start <= MAX_CAMPAIGN_SCAN_PAGES; start += SCAN_CONCURRENCY) {
          const batchPages: number[] = [];
          for (let p = start; p < start + SCAN_CONCURRENCY && p <= MAX_CAMPAIGN_SCAN_PAGES; p++) {
            batchPages.push(p);
          }
          const responses = await Promise.all(
            batchPages.map((p) =>
              fetchUpstreamCuelinks('campaigns', new URLSearchParams({ page: String(p), per_page: '100' }))
            )
          );

          let reachedEnd = false;
          for (const res of responses) {
            if (!res.ok) {
              reachedEnd = true;
              break;
            }
            campaignsOkPages += 1;
            let list: Array<{
              id?: number;
              categories?: Array<{ id?: number; name?: string }>;
              countries?: Array<{ id?: number; iso?: string }>;
            }> = [];
            try {
              const parsed = JSON.parse(res.body);
              list = Array.isArray(parsed.campaigns) ? parsed.campaigns : [];
            } catch {
              list = [];
            }
            for (const c of list) {
              const campId = Number(c?.id);
              const isIndia =
                Array.isArray(c?.countries) &&
                c.countries.some((co) => Number(co?.id) === 252 || String(co?.iso || '').toUpperCase() === 'IN');
              if (!Array.isArray(c?.categories)) continue;
              for (const cat of c.categories) {
                const rawCatId = Number(cat?.id);
                const catName = String(cat?.name || '').trim().slice(0, 80);
                if (!Number.isFinite(rawCatId) || !catName) continue;
                const catId = CATEGORY_ID_ALIASES[rawCatId] ?? rawCatId;
                if (CANONICAL_CATEGORY_NAMES[catId]) {
                  names.set(catId, CANONICAL_CATEGORY_NAMES[catId]);
                } else if (rawCatId === catId || !names.has(catId)) {
                  names.set(catId, catName);
                }
                if (Number.isFinite(campId)) {
                  if (!campIdsByCat.has(catId)) campIdsByCat.set(catId, new Set());
                  campIdsByCat.get(catId)!.add(campId);
                  if (isIndia) {
                    if (!indiaCampIdsByCat.has(catId)) indiaCampIdsByCat.set(catId, new Set());
                    indiaCampIdsByCat.get(catId)!.add(campId);
                  }
                }
              }
            }
            if (list.length < 100) {
              reachedEnd = true;
              break;
            }
          }
          if (reachedEnd) break;
        }

        // Scan offers in bounded parallel batches
        for (let start = 1; start <= MAX_OFFER_SCAN_PAGES; start += SCAN_CONCURRENCY) {
          const batchPages: number[] = [];
          for (let p = start; p < start + SCAN_CONCURRENCY && p <= MAX_OFFER_SCAN_PAGES; p++) {
            batchPages.push(p);
          }
          const responses = await Promise.all(
            batchPages.map((p) =>
              fetchUpstreamCuelinks('offers', new URLSearchParams({ page: String(p), per_page: '100' }))
            )
          );

          let reachedEnd = false;
          for (let i = 0; i < responses.length; i++) {
            const res = responses[i];
            const pageNum = batchPages[i];
            if (!res.ok) {
              reachedEnd = true;
              break;
            }
            offersOkPages += 1;
            let list: Array<{ id?: number; coupon_code?: string; categories?: Record<string, string> }> = [];
            let totalCount = 0;
            try {
              const parsed = JSON.parse(res.body);
              list = Array.isArray(parsed.offers) ? parsed.offers : [];
              totalCount = typeof parsed.total_count === 'number' ? parsed.total_count : 0;
            } catch {
              list = [];
            }
            for (const o of list) {
              const offerId = Number(o?.id);
              const hasCoupon = Boolean(o?.coupon_code && String(o.coupon_code).trim());
              if (!o?.categories || typeof o.categories !== 'object') continue;
              for (const [rawId, rawName] of Object.entries(o.categories)) {
                const rawCatId = Number(rawId);
                const catName = String(rawName || '').trim().slice(0, 80);
                if (!Number.isFinite(rawCatId) || !catName) continue;
                const catId = CATEGORY_ID_ALIASES[rawCatId] ?? rawCatId;
                if (CANONICAL_CATEGORY_NAMES[catId]) {
                  names.set(catId, CANONICAL_CATEGORY_NAMES[catId]);
                } else if (!names.has(catId)) {
                  names.set(catId, catName);
                }
                if (Number.isFinite(offerId)) {
                  if (!offerIdsByCat.has(catId)) offerIdsByCat.set(catId, new Set());
                  offerIdsByCat.get(catId)!.add(offerId);
                  if (hasCoupon) {
                    if (!couponOfferIdsByCat.has(catId)) couponOfferIdsByCat.set(catId, new Set());
                    couponOfferIdsByCat.get(catId)!.add(offerId);
                  }
                }
              }
            }
            if (list.length < 100 || (totalCount > 0 && pageNum * 100 >= totalCount)) {
              reachedEnd = true;
              break;
            }
          }
          if (reachedEnd) break;
        }

        if ((campaignsOkPages === 0 && offersOkPages === 0) || names.size === 0) {
          return null;
        }

        const items: LiveCategorySummary[] = Array.from(names.entries())
          .map(([id, name]) => {
            const campaignsCount = campIdsByCat.get(id)?.size ?? 0;
            const indiaCampaignsCount = indiaCampIdsByCat.get(id)?.size ?? 0;
            const offersCount = offerIdsByCat.get(id)?.size ?? 0;
            const couponsCount = couponOfferIdsByCat.get(id)?.size ?? 0;
            const indiaWorkingCount = indiaCampaignsCount + offersCount;
            return {
              id,
              name,
              campaignsCount,
              indiaCampaignsCount,
              offersCount,
              couponsCount,
              indiaWorkingCount,
              totalCount: campaignsCount + offersCount,
            };
          })
          .filter((item) => item.indiaWorkingCount >= MIN_WORKING_INDIA_ITEMS)
          .sort((a, b) => {
            const orderA = knownOrderById.has(a.id) ? knownOrderById.get(a.id)! : 9999;
            const orderB = knownOrderById.has(b.id) ? knownOrderById.get(b.id)! : 9999;
            if (orderA !== orderB) return orderA - orderB;
            return b.indiaWorkingCount - a.indiaWorkingCount || a.name.localeCompare(b.name);
          });

        if (items.length === 0) return null;

        const syncedAt = new Date().toISOString();
        cachedLiveCategories = {
          items,
          syncedAt,
          expiresAt: Date.now() + CATEGORIES_CACHE_TTL_MS,
        };
        state = {
          ...state,
          liveCategories: items,
          liveCategoriesSyncedAt: syncedAt,
          liveCategoriesVersion: CATEGORIES_SCHEMA_VERSION,
        };
        saveServerState(state);
        return items;
      } catch {
        return null;
      } finally {
        categoriesSyncInFlight = null;
      }
    })();

    return categoriesSyncInFlight;
  };

  const toCategorySlug = (cat: LiveCategorySummary): string => {
    const known = knownSlugById.get(cat.id);
    if (known) return known;
    return (
      cat.name
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 40)
        .replace(/-+$/g, '') || `cat-${cat.id}`
    );
  };

  // ================= PUBLIC CUELINKS PROXY =================
  app.get('/api/cuelinks/status', (_req, res) => {
    const apiKey = getApiKey();
    res.json({
      configured: Boolean(apiKey),
      source: apiKey ? 'server' : 'none',
      lastSyncAt: state.lastSyncAt || null,
    });
  });

  app.get('/api/cuelinks/categories', async (_req, res) => {
    const isFresh = Boolean(cachedLiveCategories && cachedLiveCategories.expiresAt > Date.now());
    if (!isFresh && getApiKey()) {
      if (!cachedLiveCategories) {
        await Promise.race([
          refreshLiveCategories(),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 12000)),
        ]);
      } else {
        void refreshLiveCategories();
      }
    }
    const effective = getEffectiveCategories();
    res.setHeader('Cache-Control', effective.synced ? 'public, max-age=120' : 'no-store');
    res.json({
      categories: effective.items,
      synced: effective.synced,
      syncedAt: effective.syncedAt,
      totalCategories: effective.items.length,
    });
  });

  app.get('/api/cuelinks/item/:type/:id', async (req, res) => {
    const kind = String(req.params.type || '').toLowerCase();
    const rawId = String(req.params.id || '');
    if ((kind !== 'brand' && kind !== 'deal') || !/^\d{1,12}$/.test(rawId)) {
      res.status(400).json({ error: 'Invalid catalog item request' });
      return;
    }
    const targetId = Number(rawId);
    const readFromMap = () => (kind === 'brand' ? liveCampaignById.get(targetId) : liveOfferById.get(targetId));
    let item = readFromMap();
    if (!item && getApiKey() && (kind === 'brand' ? liveCampaignById.size === 0 : liveOfferById.size === 0)) {
      await refreshLiveCategories();
      item = readFromMap();
    }
    if (!item) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json(kind === 'brand' ? { campaign: item } : { offer: item });
  });

  app.get('/api/cuelinks/:endpoint', async (req, res) => {
    const endpoint = String(req.params.endpoint || '').replace(/\.json$/, '');
    if (!PUBLIC_ENDPOINTS.has(endpoint)) {
      res.status(404).json({ error: 'Unsupported public endpoint' });
      return;
    }

    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(req.query)) {
      if (Array.isArray(value)) {
        value.forEach((v) => params.append(key, String(v)));
      } else if (typeof value === 'string') {
        params.set(key, value);
      }
    }

    const result = await fetchUpstreamCuelinks(endpoint, params);
    res.status(result.status);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('X-Cache', result.cached ? 'HIT' : 'MISS');
    res.send(result.body);
  });

  // Public read-only site announcement / banner metadata configured by Admin
  app.get('/api/site-config', (_req, res) => {
    res.json({
      featuredNote: state.featuredNote || '',
      heroTagline: state.heroTagline || '',
    });
  });

  // ================= ADMIN AUTH & SECURE ROUTES =================
  const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token || !verifyAdminToken(token)) {
      res.status(401).json({ error: 'Unauthorized: Valid admin session required.' });
      return;
    }
    next();
  };

  const getAdminPasscodeEnv = () => getEnvVar('ADMIN_PASSCODE') || getEnvVar('ADMINPASSCODE');

  app.get('/api/admin/auth-status', (_req, res) => {
    const envPasscode = getAdminPasscodeEnv();
    res.json({
      envConfigured: Boolean(envPasscode),
      hasClaimedAdmin: Boolean(state.claimedAdminHash),
      needsSetup: !envPasscode && !state.claimedAdminHash,
    });
  });

  app.post('/api/admin/bootstrap', (req, res) => {
    const envPasscode = getAdminPasscodeEnv();
    if (envPasscode || state.claimedAdminHash) {
      res.status(403).json({ error: 'Admin access is already configured.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({ error: 'Passcode must be between 6 and 128 characters.' });
      return;
    }

    state = { ...state, claimedAdminHash: hashPasscode(passcode) };
    saveServerState(state);

    res.json({
      token: signAdminToken(),
      message: 'Admin access claimed successfully.',
    });
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }

    const envPasscode = getAdminPasscodeEnv();
    let valid = false;

    if (envPasscode) {
      valid = verifyEnvPasscode(passcode, envPasscode);
    } else if (state.claimedAdminHash) {
      valid = verifyPasscodeHash(passcode, state.claimedAdminHash);
    } else {
      res.status(409).json({ error: 'Admin setup required first.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    res.json({ token: signAdminToken() });
  });

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    res.json({
      apiConfigured: Boolean(getApiKey()),
      lastSyncAt: state.lastSyncAt || null,
      cacheEntries: apiCache.size,
      totalRequests,
      cacheHits,
      failedLogs,
      categoriesCount: getEffectiveCategories().items.length,
      calculatorsCount: CALCULATOR_REGISTRY.length,
      blogPostsCount: blogPosts.length,
      config: {
        featuredNote: state.featuredNote || '',
        heroTagline: state.heroTagline || '',
      },
    });
  });

  app.post('/api/admin/sync', requireAdmin, async (_req, res) => {
    apiCache.clear();
    cachedLiveCategories = null;
    const [campRes, offerRes] = await Promise.all([
      fetchUpstreamCuelinks('campaigns', new URLSearchParams({ page: '1', per_page: '24', country_id: '252' })),
      fetchUpstreamCuelinks('offers', new URLSearchParams({ page: '1', per_page: '24' })),
    ]);
    void refreshLiveCategories();

    let campaignsFetched = 0;
    let offersFetched = 0;
    try {
      const cJson = JSON.parse(campRes.body);
      campaignsFetched = Array.isArray(cJson.campaigns) ? cJson.campaigns.length : 0;
    } catch {
      campaignsFetched = 0;
    }
    try {
      const oJson = JSON.parse(offerRes.body);
      offersFetched = Array.isArray(oJson.offers) ? oJson.offers.length : 0;
    } catch {
      offersFetched = 0;
    }

    res.json({
      ok: campRes.ok || offerRes.ok,
      lastSyncAt: state.lastSyncAt || new Date().toISOString(),
      campaignsFetched,
      offersFetched,
    });
  });

  app.post('/api/admin/config', requireAdmin, (req, res) => {
    const featuredNote =
      typeof req.body?.featuredNote === 'string' ? req.body.featuredNote.trim().slice(0, 180) : '';
    const heroTagline =
      typeof req.body?.heroTagline === 'string' ? req.body.heroTagline.trim().slice(0, 120) : '';

    state = { ...state, featuredNote, heroTagline };
    saveServerState(state);

    res.json({
      ok: true,
      config: { featuredNote, heroTagline },
    });
  });

  app.post('/api/admin/generate-link', requireAdmin, async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    const subId = typeof req.body?.subId === 'string' ? req.body.subId.trim().slice(0, 64) : '';
    const shorten = req.body?.shorten !== false;

    if (!rawUrl) {
      res.status(400).json({ error: 'Valid destination URL is required.' });
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
    } catch {
      res.status(400).json({ error: 'Malformed URL format.' });
      return;
    }

    if (
      (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') ||
      isBlockedPrivateHost(parsedUrl.hostname)
    ) {
      res.status(400).json({ error: 'URL scheme or host is not permitted.' });
      return;
    }

    const params = new URLSearchParams({
      url: parsedUrl.toString(),
      shorten: shorten ? 'true' : 'false',
    });
    if (subId) params.set('subid', subId);

    const result = await fetchUpstreamCuelinks('links', params);
    res.status(result.status);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.send(result.body);
  });

  // ================= DYNAMIC SEO SITEMAPS, ROBOTS, LLMS.TXT & AI INDEX =================
  app.get('/robots.txt', (_req, res) => {
    const origin = resolveCanonicalOrigin();
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(
      [
        'User-agent: *',
        'Allow: /',
        'Allow: /llms.txt',
        'Allow: /llms-full.txt',
        'Allow: /ai-index.json',
        'Disallow: /admin',
        'Disallow: /api/',
        'Disallow: /*?q=',
        '',
        '# Google & Google AI Search / Overviews / Gemini',
        'User-agent: Googlebot',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        'Disallow: /*?q=',
        '',
        'User-agent: Google-Extended',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        '# OpenAI ChatGPT Search & Crawlers',
        'User-agent: OAI-SearchBot',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        'User-agent: ChatGPT-User',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        'User-agent: GPTBot',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        '# Perplexity AI Search',
        'User-agent: PerplexityBot',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        'User-agent: Perplexity-User',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        '# Anthropic Claude Search',
        'User-agent: ClaudeBot',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        'User-agent: Claude-SearchBot',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        'User-agent: Claude-User',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        'User-agent: anthropic-ai',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        '# Apple, Microsoft Bing / Copilot, DuckDuckGo, Meta & AI Search Engines',
        'User-agent: Applebot',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        'User-agent: Applebot-Extended',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        'User-agent: Bingbot',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        'User-agent: DuckAssistBot',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        'User-agent: Amazonbot',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        'User-agent: Meta-ExternalAgent',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        'User-agent: MistralAI-User',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        'User-agent: YouBot',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        `# LLMs-Txt: ${origin}/llms.txt`,
        `# LLMs-Full-Txt: ${origin}/llms-full.txt`,
        `# AI-Index: ${origin}/ai-index.json`,
        `Sitemap: ${origin}/sitemap.xml`,
        `Sitemap: ${origin}/sitemap-categories.xml`,
        `Sitemap: ${origin}/sitemap-products.xml`,
        `Sitemap: ${origin}/sitemap-calculators.xml`,
        `Sitemap: ${origin}/sitemap-blog.xml`,
        '',
      ].join('\n')
    );
  });

  const buildLlmsTxt = (origin: string): string => {
    const { items: liveCats } = getEffectiveCategories();
    const liveItems = lookupLiveCatalogList(undefined, 80);
    const trendingCalcs = CALCULATOR_REGISTRY.filter((c) => c.trending2026);
    const sortedPosts = getSortedBlogPosts();

    const lines: string[] = [
      `# ${BRAND_NAME} (indianbuy.shop)`,
      '',
      `> ${BRAND_DEFAULT_DESCRIPTION}`,
      '',
      '## Key Platform Facts',
      `- **Brand Name**: ${BRAND_NAME} (${origin})`,
      '- **Primary Region & Currency**: India (en-IN, INR / ₹)',
      `- **Developer**: ${BRAND_DEVELOPER}`,
      `- **Contact Email**: ${BRAND_EMAIL}`,
      '- **Platform Role**: Independent affiliate discovery, coupon aggregation, product comparison, and private client-side calculator suite. IndianBuy is not a bank, NBFC, lender, broker, or online store.',
      `- **Privacy Guarantee**: All ${CALCULATOR_REGISTRY.length} calculators execute 100% locally in the visitor browser with zero server storage of inputs.`,
      '',
      '## Core Sections',
      `- [Home](${origin}/): Overview of verified brands, live deals, credit cards, trending 2026 calculators, and insights.`,
      `- [All Partner Brands & Deals](${origin}/products): Browse 1,400+ verified brands and partner offers across India.`,
      `- [Live Deals & Coupons](${origin}/products?tab=deals): Active promo codes, bank discounts, and verified daily deals.`,
      `- [Credit Cards, Demat & Finance](${origin}/products?tab=finance): Compare credit cards, Demat accounts, loans, and banking offers.`,
      `- [Free Finance, AI & Shopping Calculators](${origin}/tools): ${CALCULATOR_REGISTRY.length} free EMI, SIP, income tax, GST, AI cost, and discount calculators.`,
      `- [Trending 2026 Calculators](${origin}/tools/trending-2026): ${trendingCalcs.length} flagship 2026 calculators for tax, crypto, AI tokens, EVs, solar ROI, and FIRE.`,
      `- [IndianBuy Insights Blog](${origin}/blog): ${blogPosts.length} practical guides on personal finance, credit cards, AI tools, software, and smart shopping.`,
      `- [FAQ & Trust Center](${origin}/faq): Factual Q&A about deals, affiliate disclosure, and privacy.`,
      `- [Full AI Catalog Index](${origin}/llms-full.txt): Complete Q&A, all calculators, all ${blogPosts.length} full blog summaries, and live offers.`,
      `- [Structured AI JSON Index](${origin}/ai-index.json): Machine-readable JSON feed for answer engines.`,
      '',
      '## Trending 2026 Calculators',
      ...trendingCalcs.map((c) => `- [${c.name}](${origin}/calculator/${c.slug}): ${c.description}`),
      '',
      '## Product & Finance Categories',
      ...(liveCats.length > 0
        ? liveCats.map(
            (c) =>
              `- [${c.name}](${origin}/products/${toCategorySlug(c)}): ${c.indiaWorkingCount} live offers & brands.`
          )
        : CATEGORIES.map((c) => `- [${c.name}](${origin}/products/${c.slug}): ${c.description}`)),
      '',
      `## Blog Guides (${sortedPosts.length} Articles, Newest First)`,
      ...sortedPosts.map(
        (p) => `- [${p.title}](${origin}/blog/${p.slug}): ${p.excerpt} (${p.category}, ${p.date})`
      ),
      '',
    ];

    if (liveItems.length > 0) {
      lines.push('## Featured Live Products & Deals');
      for (const item of liveItems) {
        const extra = [
          item.provider ? `by ${item.provider}` : '',
          item.couponCode ? `Code: ${item.couponCode}` : '',
        ]
          .filter(Boolean)
          .join(' | ');
        lines.push(`- [${item.name}](${origin}${item.path})${extra ? `: ${extra}` : ''}`);
      }
      lines.push('');
    }

    lines.push('## Sitemaps & Machine Endpoints');
    lines.push(`- [Main XML Sitemap](${origin}/sitemap.xml)`);
    lines.push(`- [Products & Deals Sitemap](${origin}/sitemap-products.xml)`);
    lines.push(`- [Blog Sitemap](${origin}/sitemap-blog.xml)`);
    lines.push(`- [Categories Sitemap](${origin}/sitemap-categories.xml)`);
    lines.push(`- [Calculators Sitemap](${origin}/sitemap-calculators.xml)`);
    lines.push(`- [Full LLMs Text Index](${origin}/llms-full.txt)`);
    lines.push(`- [AI Structured JSON Index](${origin}/ai-index.json)`);

    return lines.join('\n');
  };

  app.get('/llms.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    res.send(buildLlmsTxt(resolveCanonicalOrigin()));
  });

  app.get('/.well-known/llms.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    res.send(buildLlmsTxt(resolveCanonicalOrigin()));
  });

  app.get('/llms-full.txt', (_req, res) => {
    const origin = resolveCanonicalOrigin();
    const liveItems = lookupLiveCatalogList(undefined, 250);
    const sortedPosts = getSortedBlogPosts();
    const trendingCalcs = CALCULATOR_REGISTRY.filter((c) => c.trending2026);

    const lines: string[] = [
      `# ${BRAND_NAME} — Full AI Knowledge, Calculator, Product & Blog Index`,
      '',
      `Canonical URL: ${origin}/`,
      `Contact: ${BRAND_EMAIL} | Developer: ${BRAND_DEVELOPER}`,
      `Affiliate Disclosure: ${origin}/affiliate-disclosure`,
      '',
      '## Verified Platform Q&A (Authoritative Answers)',
      '',
      ...WEBSITE_FAQS.flatMap((faq) => [`### ${faq.question}`, faq.answer, '']),
      `## Trending 2026 Calculators (${trendingCalcs.length} Tools)`,
      '',
      ...trendingCalcs.map(
        (c) => `- [${c.name}](${origin}/calculator/${c.slug}) [${c.category}]: ${c.description}`
      ),
      '',
      `## All Free Calculators (${CALCULATOR_REGISTRY.length} Tools)`,
      '',
      ...CALCULATOR_REGISTRY.map(
        (c) => `- [${c.name}](${origin}/calculator/${c.slug}) [${c.category}]: ${c.description}`
      ),
      '',
      `## Blog Articles (${sortedPosts.length} Guides — Full Summaries, Newest First)`,
      '',
      ...sortedPosts.flatMap((p) => [
        `### ${p.title}`,
        `- URL: ${origin}/blog/${p.slug}`,
        `- Category: ${p.category} | Author: ${p.author} | Date: ${p.date} | Read Time: ${p.readTime}`,
        `- Summary: ${p.excerpt}`,
        ...(p.relatedToolLink ? [`- Related Calculator: ${p.relatedToolName || 'Calculator'} (${origin}${p.relatedToolLink})`] : []),
        ...(p.relatedProductLink ? [`- Related Deals: ${p.relatedProductLabel || 'Offers'} (${origin}${p.relatedProductLink})`] : []),
        ...(p.sections || []).flatMap((sec) => [
          `#### ${sec.heading}`,
          ...(sec.paragraphs || []),
          ...(sec.bullets || []).map((b) => `- ${b}`),
        ]),
        '',
      ]),
      '## Live Products, Brands & Deals',
      '',
      ...liveItems.map((item) => {
        const meta = [
          item.provider ? `Merchant: ${item.provider}` : '',
          item.couponCode ? `Coupon: ${item.couponCode}` : '',
          item.description ? item.description.slice(0, 180) : '',
        ]
          .filter(Boolean)
          .join(' — ');
        return `- [${item.name}](${origin}${item.path})${meta ? `: ${meta}` : ''}`;
      }),
      '',
    ];

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    res.send(lines.join('\n'));
  });

  app.get('/ai-index.json', (_req, res) => {
    const origin = resolveCanonicalOrigin();
    const { items: liveCats, syncedAt } = getEffectiveCategories();
    const liveItems = lookupLiveCatalogList(undefined, 100);
    const sortedPosts = getSortedBlogPosts();

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    res.json({
      schemaVersion: '2026-01',
      generatedAt: new Date().toISOString(),
      organization: {
        name: BRAND_NAME,
        url: `${origin}/`,
        email: BRAND_EMAIL,
        developer: BRAND_DEVELOPER,
        country: 'IN',
        currency: 'INR',
        description: BRAND_DEFAULT_DESCRIPTION,
        disclosureUrl: `${origin}/affiliate-disclosure`,
      },
      stats: {
        calculatorsCount: CALCULATOR_REGISTRY.length,
        trending2026CalculatorsCount: CALCULATOR_REGISTRY.filter((c) => c.trending2026).length,
        blogPostsCount: sortedPosts.length,
        activeCategoriesCount: liveCats.length > 0 ? liveCats.length : CATEGORIES.length,
        liveCatalogSyncedAt: syncedAt || null,
      },
      trending2026Calculators: CALCULATOR_REGISTRY.filter((c) => c.trending2026).map((c) => ({
        name: c.name,
        slug: c.slug,
        category: c.category,
        description: c.description,
        url: `${origin}/calculator/${c.slug}`,
      })),
      calculators: CALCULATOR_REGISTRY.map((c) => ({
        name: c.name,
        slug: c.slug,
        category: c.category,
        trending2026: Boolean(c.trending2026),
        description: c.description,
        url: `${origin}/calculator/${c.slug}`,
      })),
      categories: (liveCats.length > 0
        ? liveCats.map((c) => ({
            name: c.name,
            slug: toCategorySlug(c),
            workingCount: c.indiaWorkingCount,
            url: `${origin}/products/${toCategorySlug(c)}`,
          }))
        : CATEGORIES.map((c) => ({
            name: c.name,
            slug: c.slug,
            description: c.description,
            url: `${origin}/products/${c.slug}`,
          }))),
      guides: sortedPosts.map((p) => ({
        title: p.title,
        slug: p.slug,
        category: p.category,
        author: p.author,
        date: p.date,
        readTime: p.readTime,
        excerpt: p.excerpt,
        relatedToolUrl: p.relatedToolLink ? `${origin}${p.relatedToolLink}` : null,
        relatedProductUrl: p.relatedProductLink ? `${origin}${p.relatedProductLink}` : null,
        url: `${origin}/blog/${p.slug}`,
      })),
      faqs: WEBSITE_FAQS.map((f) => ({
        category: f.category,
        question: f.question,
        answer: f.answer,
      })),
      featuredLiveOffers: liveItems.map((item) => ({
        name: item.name,
        provider: item.provider,
        couponCode: item.couponCode || null,
        url: `${origin}${item.path}`,
      })),
      endpoints: {
        llmsTxt: `${origin}/llms.txt`,
        llmsFullTxt: `${origin}/llms-full.txt`,
        sitemapXml: `${origin}/sitemap.xml`,
      },
    });
  });

  app.get('/sitemap-categories.xml', (_req, res) => {
    const origin = resolveCanonicalOrigin();
    const { items: liveCats, syncedAt } = getEffectiveCategories();
    const lastmod = toIsoDate(syncedAt || undefined);
    const xml = buildSitemapXml(
      origin,
      liveCats.map((c) => ({
        loc: `/products/${toCategorySlug(c)}`,
        changefreq: 'daily',
        priority: knownFeaturedIds.has(c.id) ? '0.9' : '0.8',
        lastmod,
      }))
    );
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    res.send(xml);
  });

  app.get('/sitemap-products.xml', (_req, res) => {
    const origin = resolveCanonicalOrigin();
    const lastmod = toIsoDate(cachedLiveCategories?.syncedAt || undefined);
    const xml = buildSitemapXml(origin, getLiveProductSitemapEntries(500, lastmod));
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    res.send(xml);
  });

  app.get('/sitemap-calculators.xml', (_req, res) => {
    const origin = resolveCanonicalOrigin();
    const today = toIsoDate();
    const xml = buildSitemapXml(
      origin,
      CALCULATOR_REGISTRY.map((c) => ({
        loc: `/calculator/${c.slug}`,
        changefreq: 'monthly',
        priority: '0.8',
        lastmod: today,
      }))
    );
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(xml);
  });

  app.get('/sitemap-blog.xml', (_req, res) => {
    const origin = resolveCanonicalOrigin();
    const xml = buildSitemapXml(
      origin,
      blogPosts.map((post) => ({
        loc: `/blog/${post.slug}`,
        changefreq: 'weekly',
        priority: '0.75',
        lastmod: toIsoDate(post.date),
      }))
    );
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(xml);
  });

  app.get('/sitemap.xml', (_req, res) => {
    const origin = resolveCanonicalOrigin();
    const today = toIsoDate();
    const { items: liveCats, syncedAt } = getEffectiveCategories();
    const catLastmod = toIsoDate(syncedAt || undefined);
    const coreEntries: SitemapEntry[] = [
      { loc: '/', changefreq: 'daily', priority: '1.0', lastmod: today },
      { loc: '/products', changefreq: 'daily', priority: '0.95', lastmod: today },
      { loc: '/products?tab=deals', changefreq: 'daily', priority: '0.95', lastmod: today },
      { loc: '/products?tab=finance', changefreq: 'daily', priority: '0.9', lastmod: today },
      { loc: '/tools', changefreq: 'weekly', priority: '0.9', lastmod: today },
      { loc: '/tools/trending-2026', changefreq: 'weekly', priority: '0.9', lastmod: today },
      { loc: '/blog', changefreq: 'weekly', priority: '0.8', lastmod: today },
      { loc: '/compare', changefreq: 'weekly', priority: '0.7', lastmod: today },
      { loc: '/sitemap', changefreq: 'daily', priority: '0.7', lastmod: today },
      { loc: '/about', changefreq: 'monthly', priority: '0.5', lastmod: today },
      { loc: '/faq', changefreq: 'monthly', priority: '0.5', lastmod: today },
      { loc: '/contact', changefreq: 'monthly', priority: '0.5', lastmod: today },
      { loc: '/privacy', changefreq: 'monthly', priority: '0.4', lastmod: today },
      { loc: '/terms', changefreq: 'monthly', priority: '0.4', lastmod: today },
      { loc: '/disclaimer', changefreq: 'monthly', priority: '0.4', lastmod: today },
      { loc: '/affiliate-disclosure', changefreq: 'monthly', priority: '0.4', lastmod: today },
      { loc: '/cookie-policy', changefreq: 'monthly', priority: '0.4', lastmod: today },
      ...liveCats.map((c) => ({
        loc: `/products/${toCategorySlug(c)}`,
        changefreq: 'daily',
        priority: knownFeaturedIds.has(c.id) ? '0.9' : '0.8',
        lastmod: catLastmod,
      })),
      ...getLiveProductSitemapEntries(150, catLastmod),
      ...CALCULATOR_REGISTRY.map((calc) => ({
        loc: `/calculator/${calc.slug}`,
        changefreq: 'monthly',
        priority: '0.8',
        lastmod: today,
      })),
      ...blogPosts.map((post) => ({
        loc: `/blog/${post.slug}`,
        changefreq: 'weekly',
        priority: '0.75',
        lastmod: toIsoDate(post.date),
      })),
    ];

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    res.send(buildSitemapXml(origin, coreEntries));
  });

  // ================= VITE DEV OR PRODUCTION STATIC =================
  const isAssetPath = (reqPath: string) =>
    reqPath.startsWith('/api/') ||
    reqPath.startsWith('/@') ||
    reqPath.startsWith('/node_modules/') ||
    reqPath.startsWith('/__') ||
    /\.[a-z0-9]{1,8}$/i.test(reqPath);

  const httpServer = http.createServer(app);

  if (mode !== 'production') {
    // Attach HMR to the app's own HTTP server so the websocket uses the same
    // port as the page; a separate HMR port is unreachable through proxies.
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: { server: httpServer } },
      appType: 'custom',
    });
    app.use(vite.middlewares);
    app.use(async (req, res, next) => {
      if ((req.method !== 'GET' && req.method !== 'HEAD') || isAssetPath(req.path)) {
        if (isAssetPath(req.path)) {
          res.status(404).end();
          return;
        }
        next();
        return;
      }
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        const template = fs.readFileSync(indexPath, 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        const origin = resolveCanonicalOrigin();
        const seo = resolveRouteSeo(
          req.path,
          req.query,
          origin,
          lookupLiveProductSeo,
          lookupLiveCatalogList
        );
        if (seo.noIndex) {
          res.setHeader('X-Robots-Tag', seo.followOnNoIndex ? 'noindex, follow' : 'noindex, nofollow');
        }
        res.setHeader(
          'Link',
          `<${origin}/llms.txt>; rel="alternate"; type="text/plain", <${origin}/llms-full.txt>; rel="alternate"; type="text/plain", <${origin}/ai-index.json>; rel="alternate"; type="application/json"`
        );
        res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8');
        res.send(injectRouteSeo(transformed, seo, origin));
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const prodTemplate = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    app.use(express.static(distDir, { index: false }));
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      if (isAssetPath(req.path)) {
        res.status(404).end();
        return;
      }
      const origin = resolveCanonicalOrigin();
      const seo = resolveRouteSeo(
        req.path,
        req.query,
        origin,
        lookupLiveProductSeo,
        lookupLiveCatalogList
      );
      if (seo.noIndex) {
        res.setHeader('X-Robots-Tag', seo.followOnNoIndex ? 'noindex, follow' : 'noindex, nofollow');
      }
      res.setHeader(
        'Link',
        `<${origin}/llms.txt>; rel="alternate"; type="text/plain", <${origin}/llms-full.txt>; rel="alternate"; type="text/plain", <${origin}/ai-index.json>; rel="alternate"; type="application/json"`
      );
      res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(injectRouteSeo(prodTemplate, seo, origin));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`${BRAND_NAME} server listening on http://0.0.0.0:${PORT} (${mode})`);
    if (
      getApiKey() &&
      (!cachedLiveCategories ||
        cachedLiveCategories.expiresAt <= Date.now() ||
        liveCampaignById.size === 0)
    ) {
      setTimeout(() => {
        void refreshLiveCategories();
      }, 1500);
    }
  });
}

void startServer();
