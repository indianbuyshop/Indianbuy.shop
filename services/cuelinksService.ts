import { Product } from '../types';
import { getProductCtaLabel, inferSmartProductType } from '../utils/cta';
import { readJsonSafe } from '../utils/http';

export interface CuelinksCategoryRef {
  id: number;
  name: string;
}

export interface CuelinksCountryRef {
  id: number;
  iso: string;
  name: string;
}

export interface CuelinksPayoutCategory {
  name: string;
  payout_type: string;
  payout: number;
  payout_currency: string;
  is_header?: boolean;
}

export interface CuelinksCampaign {
  id: number;
  name: string;
  url: string;
  domain: string;
  payout_type: string;
  payout: number;
  payout_currency: string;
  image: string;
  additional_info?: string;
  additional_info_html?: string;
  important_info_html?: string;
  last_modified?: string;
  payout_categories?: CuelinksPayoutCategory[];
  categories?: CuelinksCategoryRef[];
  countries?: CuelinksCountryRef[];
  reporting_type?: string;
  deeplink_allowed?: boolean;
  sub_ids_allowed?: boolean;
  cashback_publishers_allowed?: boolean;
  social_media_publishers_allowed?: boolean;
  missing_transactions_accepted?: boolean;
  cookie_duration?: string;
  allowed_platforms?: Record<string, boolean>;
  conversion_flow?: Record<string, string>;
  affiliate_url: string;
}

export interface CuelinksOffer {
  id: number;
  camapign_id?: number;
  campaign_id?: number;
  campaign: string;
  title: string;
  description?: string;
  terms_and_condition?: string;
  coupon_code?: string;
  image_url?: string;
  type?: string;
  shipping_charge?: string;
  status?: string;
  url: string;
  affiliate_url: string;
  start_date?: string;
  end_date?: string;
  categories?: Record<string, string>;
}

export interface CuelinksLinkResponse {
  original_url?: string;
  affiliate_url?: string;
  shorten_url?: string;
  campaign_id?: number;
  error?: string;
}

export interface CuelinksCategoryMeta {
  id: number;
  name: string;
  slug: string;
  productType: Product['type'];
  cuelinksCategoryIds?: number[];
  campaignsCount?: number;
  indiaCampaignsCount?: number;
  offersCount?: number;
  couponsCount?: number;
  indiaWorkingCount?: number;
  totalCount?: number;
}

// Merge duplicate partner API category "Grocery & Food" (23) into "Food & Grocery" (7)
export const CATEGORY_ID_ALIASES: Record<number, number> = {
  23: 7,
};
const MIN_WORKING_INDIA_ITEMS = 2;

// Slug, ordering, and merged-ID metadata only — never exposed until verified live via /api/cuelinks/categories
export const CUELINKS_CATEGORIES: CuelinksCategoryMeta[] = [
  { id: 20, name: 'Credit Card', slug: 'credit-cards', productType: 'credit_card' },
  { id: 5, name: 'Finance', slug: 'finance', productType: 'banking' },
  { id: 22, name: 'Artificial Intelligence', slug: 'ai-tools', productType: 'software' },
  { id: 21, name: 'Software', slug: 'software', productType: 'software' },
  { id: 16, name: 'Education', slug: 'education', productType: 'services' },
  { id: 1, name: 'Fashion', slug: 'fashion', productType: 'fashion' },
  { id: 4, name: 'Electronics', slug: 'electronics', productType: 'electronics' },
  { id: 25, name: 'Mobiles', slug: 'mobiles', productType: 'electronics' },
  { id: 11, name: 'Travel', slug: 'travel', productType: 'travel' },
  { id: 8, name: 'Health & Beauty', slug: 'health-beauty', productType: 'health' },
  { id: 9, name: 'Home & Kitchen', slug: 'home-kitchen', productType: 'shopping' },
  { id: 7, name: 'Food & Grocery', slug: 'food-grocery', productType: 'food', cuelinksCategoryIds: [7, 23] },
  { id: 14, name: 'Services', slug: 'services', productType: 'services' },
  { id: 17, name: 'Sports', slug: 'sports', productType: 'shopping' },
  { id: 2, name: 'Baby & Kids', slug: 'baby-kids', productType: 'shopping' },
  { id: 6, name: 'Flowers & Gifts', slug: 'flowers-gifts', productType: 'shopping' },
  { id: 13, name: 'Gaming', slug: 'gaming', productType: 'other' },
  { id: 18, name: 'Entertainment', slug: 'entertainment', productType: 'other' },
  { id: 3, name: 'Books', slug: 'books', productType: 'shopping' },
  { id: 12, name: 'Others', slug: 'others', productType: 'other' },
];

const baselineCategoryById = new Map<number, CuelinksCategoryMeta>(
  CUELINKS_CATEGORIES.map((c) => [c.id, c])
);
const baselineOrderById = new Map<number, number>(
  CUELINKS_CATEGORIES.map((c, idx) => [c.id, idx])
);

// Starts empty so unverified/hardcoded categories never flash or render before live API sync
const dynamicCategoryMap = new Map<number, CuelinksCategoryMeta>();
const categoryListeners = new Set<() => void>();
let liveCategoriesFetchedAt = 0;
let liveCategoriesSynced = false;
let liveCategoriesAttempted = false;
let liveCategoriesInFlight: Promise<CuelinksCategoryMeta[]> | null = null;
let liveCategoriesRetryScheduled = false;

export function getAllCuelinksCategories(): CuelinksCategoryMeta[] {
  return Array.from(dynamicCategoryMap.values());
}

export function areLiveCategoriesSynced(): boolean {
  return liveCategoriesSynced;
}

export function hasAttemptedLiveCategories(): boolean {
  return liveCategoriesAttempted;
}

export function getCategoryFilterIds(cat: Pick<CuelinksCategoryMeta, 'id' | 'cuelinksCategoryIds'>): number[] {
  if (cat.cuelinksCategoryIds && cat.cuelinksCategoryIds.length > 0) {
    return cat.cuelinksCategoryIds;
  }
  const base = baselineCategoryById.get(cat.id);
  if (base?.cuelinksCategoryIds && base.cuelinksCategoryIds.length > 0) {
    return base.cuelinksCategoryIds;
  }
  return [cat.id];
}

export function subscribeCuelinksCategories(listener: () => void): () => void {
  categoryListeners.add(listener);
  return () => {
    categoryListeners.delete(listener);
  };
}

function notifyCategoryListeners() {
  categoryListeners.forEach((cb) => cb());
}

/**
 * Fetches the verified working list of categories actually present in the live partner API
 * from the server's /api/cuelinks/categories endpoint.
 */
export function fetchLiveApiCategories(force = false): Promise<CuelinksCategoryMeta[]> {
  const now = Date.now();
  if (!force && liveCategoriesSynced && now - liveCategoriesFetchedAt < 10 * 60 * 1000) {
    return Promise.resolve(getAllCuelinksCategories());
  }
  if (liveCategoriesInFlight) {
    return liveCategoriesInFlight;
  }

  liveCategoriesInFlight = (async () => {
    try {
      const res = await fetch('/api/cuelinks/categories', { headers: getRequestHeaders() });
      if (!res.ok) {
        liveCategoriesAttempted = true;
        notifyCategoryListeners();
        return getAllCuelinksCategories();
      }
      const { data } = await readJsonSafe<{
        categories?: Array<{
          id: number;
          name: string;
          campaignsCount?: number;
          indiaCampaignsCount?: number;
          offersCount?: number;
          couponsCount?: number;
          indiaWorkingCount?: number;
          totalCount?: number;
        }>;
        synced?: boolean;
      }>(res);
      if (!data) {
        liveCategoriesAttempted = true;
        notifyCategoryListeners();
        return getAllCuelinksCategories();
      }

      const rows = Array.isArray(data.categories) ? data.categories : [];
      if (data.synced) {
        const nextEntries: CuelinksCategoryMeta[] = [];
        for (const row of rows) {
          const rawId = Number(row.id);
          if (!Number.isFinite(rawId) || CATEGORY_ID_ALIASES[rawId] !== undefined) continue;
          const cleanName = String(row.name || '').trim();
          const campaignsCount = row.campaignsCount ?? 0;
          const indiaCampaignsCount = row.indiaCampaignsCount ?? 0;
          const offersCount = row.offersCount ?? 0;
          const couponsCount = row.couponsCount ?? 0;
          const indiaWorkingCount =
            typeof row.indiaWorkingCount === 'number'
              ? row.indiaWorkingCount
              : indiaCampaignsCount + offersCount;
          const totalCount =
            typeof row.totalCount === 'number' ? row.totalCount : campaignsCount + offersCount;
          if (!cleanName || indiaWorkingCount < MIN_WORKING_INDIA_ITEMS) continue;
          const base = baselineCategoryById.get(rawId);
          nextEntries.push({
            id: rawId,
            name: cleanName,
            slug: base?.slug || slugifySeo(cleanName, 40) || `cat-${rawId}`,
            productType: base?.productType || inferProductType([cleanName], cleanName),
            cuelinksCategoryIds: base?.cuelinksCategoryIds || [rawId],
            campaignsCount,
            indiaCampaignsCount,
            offersCount,
            couponsCount,
            indiaWorkingCount,
            totalCount,
          });
        }

        nextEntries.sort((a, b) => {
          const orderA = baselineOrderById.has(a.id) ? baselineOrderById.get(a.id)! : 9999;
          const orderB = baselineOrderById.has(b.id) ? baselineOrderById.get(b.id)! : 9999;
          if (orderA !== orderB) return orderA - orderB;
          return (b.indiaWorkingCount ?? 0) - (a.indiaWorkingCount ?? 0) || a.name.localeCompare(b.name);
        });

        dynamicCategoryMap.clear();
        for (const entry of nextEntries) {
          dynamicCategoryMap.set(entry.id, entry);
        }
        liveCategoriesSynced = true;
        liveCategoriesAttempted = true;
        liveCategoriesFetchedAt = Date.now();
        notifyCategoryListeners();
      } else {
        liveCategoriesAttempted = true;
        notifyCategoryListeners();
        if (!liveCategoriesRetryScheduled && typeof window !== 'undefined') {
          liveCategoriesRetryScheduled = true;
          window.setTimeout(() => {
            liveCategoriesRetryScheduled = false;
            void fetchLiveApiCategories(true);
          }, 5000);
        }
      }

      return getAllCuelinksCategories();
    } catch {
      liveCategoriesAttempted = true;
      notifyCategoryListeners();
      return getAllCuelinksCategories();
    } finally {
      liveCategoriesInFlight = null;
    }
  })();

  return liveCategoriesInFlight;
}

export const INDIA_COUNTRY_ID = 252;
const SUBID_STORAGE = 'indianbuy_cuelinks_subid';
const LEGACY_SUBID_STORAGE = 'earnwern_cuelinks_subid';
const DEFAULT_SUBID = 'indianbuy_app';

// In-memory store for fast ProductDetails lookup across navigation
const productCache = new Map<string, Product>();

export function getSavedSubId(): string {
  try {
    return (
      localStorage.getItem(SUBID_STORAGE) ||
      localStorage.getItem(LEGACY_SUBID_STORAGE) ||
      DEFAULT_SUBID
    );
  } catch {
    return DEFAULT_SUBID;
  }
}

export function setSavedSubId(subId: string): void {
  try {
    localStorage.setItem(SUBID_STORAGE, subId.trim() || DEFAULT_SUBID);
  } catch {
    // Ignore storage errors
  }
}

function getRequestHeaders(bearerToken?: string): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }
  return headers;
}

/**
 * Safely extract clean text lines from HTML returned by external APIs (XSS-safe).
 */
export function htmlToTextList(html?: string): string[] {
  if (!html) return [];
  const normalize = (s: string) =>
    s
      .replace(/\bcuelinks\b/gi, 'IndianBuy')
      .replace(/\s+/g, ' ')
      .trim();

  try {
    if (typeof DOMParser !== 'undefined') {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const listItems = Array.from(doc.querySelectorAll('li'))
        .map((li) => normalize(li.textContent || ''))
        .filter(Boolean);
      if (listItems.length > 0) return listItems;

      const text = (doc.body.textContent || '')
        .split(/\n|\r/)
        .map((line) => normalize(line))
        .filter((line) => line.length > 2);
      return text;
    }
  } catch {
    // Fallback below
  }

  return html
    .replace(/<[^>]+>/g, '\n')
    .split('\n')
    .map((s) => normalize(s.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ')))
    .filter((s) => s.length > 2);
}

export function htmlToPlainText(html?: string): string {
  return htmlToTextList(html).join(' • ');
}

export function formatPayout(
  payout?: number,
  payoutType?: string,
  currency?: string
): string {
  if (payout === undefined || payout === null || Number.isNaN(payout) || payout <= 0) {
    return 'Verified Offer';
  }
  const type = (payoutType || '').toLowerCase();
  const rounded = Number.isInteger(payout) ? payout.toString() : payout.toFixed(2).replace(/\.00$/, '');
  if (type.includes('%')) {
    return `${rounded}%`;
  }
  const symbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₹';
  return `${symbol}${Number(rounded).toLocaleString('en-IN')}`;
}

export function formatPayoutLabel(payoutType?: string): string {
  const type = (payoutType || '').toLowerCase();
  if (type.includes('lead')) return 'Per Lead';
  if (type.includes('install')) return 'Per Install';
  if (type.includes('click')) return 'Per Click';
  if (type.includes('%')) return 'Cashback / Rate';
  if (type.includes('sale')) return 'Per Sale';
  return 'Partner Reward';
}

export function inferProductType(
  categoryNames: string[],
  name: string,
  provider = '',
  domain = '',
  source?: Product['source']
): Product['type'] {
  return inferSmartProductType(categoryNames, name, provider, domain, source);
}

export function withSubId(url: string, subId?: string): string {
  if (!url) return '#';
  const cleanSubId = (subId || getSavedSubId()).trim();
  if (!cleanSubId) return url;
  try {
    const parsed = new URL(url);
    if (!parsed.searchParams.get('subid')) {
      parsed.searchParams.set('subid', cleanSubId);
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

export function getSafeAffiliateUrl(url?: string): string {
  if (!url) return '#';
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return withSubId(parsed.toString());
    }
  } catch {
    return '#';
  }
  return '#';
}

export function sanitizeImageUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  const lower = trimmed.toLowerCase();
  if (lower.includes('missing.png') || lower.includes('no-image') || lower.includes('placeholder')) {
    return '';
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`;
  }
  return '';
}

function cleanProductName(rawName: string): string {
  return (rawName || '')
    .replace(/\s*[-–|]?\s*\b(CPL|CPA|CPS|CPI|CPR|CPO)\b\s*/gi, ' ')
    .replace(/\s*\((Web|Mobile|Android|iOS|India|IN)\)\s*/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isPublisherOnlyNote(line: string): boolean {
  return /\b(payout|commission|bidding|ppc|meta ads|facebook ads|sem|publisher|affiliate|tracking\s*-\s*online|subid|cookie|reselling|incentive|cashback publisher)\b/i.test(
    line
  );
}

function buildConsumerDetails(
  type: Product['type'],
  cleanName: string,
  countries: string[]
): { features: string[]; description: string; buttonLabel: string } {
  const regionText =
    countries.length > 0
      ? `Available in ${countries.slice(0, 3).join(', ')}${countries.length > 3 ? ` +${countries.length - 3} more` : ''}`
      : 'Available online';

  switch (type) {
    case 'credit_card':
      return {
        features: [
          'Fast 100% online card application process',
          'Reward points, cashback & cardholder offers',
          'Check live fees & eligibility before applying',
          regionText,
        ],
        description: `Explore benefits, eligibility, and cardholder perks of ${cleanName}. Use the apply button on this page to continue online.`,
        buttonLabel: 'Apply Online',
      };
    case 'loan':
      return {
        features: [
          'Quick paperless online eligibility check',
          'Flexible EMI & repayment tenure options',
          'Check live interest rates & fees before applying',
          regionText,
        ],
        description: `Check eligibility and apply online for ${cleanName} with transparent terms and convenient digital verification.`,
        buttonLabel: 'Check Eligibility',
      };
    case 'insurance':
      return {
        features: [
          'Comprehensive protection plans tailored to your needs',
          'Online quote comparison & digital policy issue',
          'Check policy terms & coverage before buying',
          regionText,
        ],
        description: `Compare coverage options and check online quotes for ${cleanName} directly with the provider.`,
        buttonLabel: 'Get Quote',
      };
    case 'demat':
      return {
        features: [
          'Quick paperless Demat & trading onboarding',
          'Online platform with transparent charges',
          'Check brokerage & account charges before opening',
          regionText,
        ],
        description: `Review features and start digital onboarding for ${cleanName} using the button on this page.`,
        buttonLabel: 'Open Demat',
      };
    case 'investment':
      return {
        features: [
          'Simple paperless digital onboarding',
          'Online account access & transparent pricing',
          'Check current scheme terms before investing',
          regionText,
        ],
        description: `Explore features and start online with ${cleanName} using the button on this page.`,
        buttonLabel: 'Start Investing',
      };
    case 'banking':
      return {
        features: [
          'Fast paperless digital onboarding',
          'Online access directly with the provider',
          'Check account terms & charges before applying',
          regionText,
        ],
        description: `Discover features, eligibility, and quick online onboarding for ${cleanName} using the button on this page.`,
        buttonLabel: 'Apply Now',
      };
    case 'travel':
      return {
        features: [
          'Book flights, hotels, activities & holiday packages online',
          'Instant booking confirmation & seasonal travel deals',
          'Verify live fares & booking rules before paying',
          regionText,
        ],
        description: `Plan your next trip with ${cleanName}. Browse curated travel bookings, seasonal discounts, and instant online confirmation.`,
        buttonLabel: 'Explore & Book',
      };
    case 'electronics':
      return {
        features: [
          'Latest gadgets, accessories & brand warranty',
          'Exclusive online deals & secure checkout',
          'Verify live pricing & warranty terms before buying',
          regionText,
        ],
        description: `Shop tech and electronics from ${cleanName} with brand warranty coverage and online offers.`,
        buttonLabel: 'Shop Now',
      };
    case 'fashion':
      return {
        features: [
          'Trending styles, seasonal collections & new arrivals',
          'Easy online shopping with doorstep delivery',
          'Verify live prices, sizes & return policy',
          regionText,
        ],
        description: `Discover the latest collections and online offers from ${cleanName}. Use the button on this page to continue shopping.`,
        buttonLabel: 'Shop Collection',
      };
    case 'food':
      return {
        features: [
          'Fresh groceries, snacks & everyday essentials delivered',
          'Exclusive online combos & savings',
          'Verify live menu, prices & delivery availability',
          regionText,
        ],
        description: `Order online from ${cleanName} for convenient doorstep delivery and exclusive everyday savings.`,
        buttonLabel: 'Order Now',
      };
    case 'health':
      return {
        features: [
          'Health, wellness & personal care products',
          'Direct brand quality & online offers',
          'Verify product details & live pricing before buying',
          regionText,
        ],
        description: `Browse beauty, wellness, and personal care products from ${cleanName} using the button on this page.`,
        buttonLabel: 'Shop Now',
      };
    case 'software':
      return {
        features: [
          'Instant digital activation & cloud access',
          'Plans, tools & subscriber discounts',
          'Verify live plan pricing & terms before subscribing',
          regionText,
        ],
        description: `Explore features, plans, and digital tools from ${cleanName} using the button on this page.`,
        buttonLabel: 'Explore Product',
      };
    default:
      return {
        features: [
          'Direct online brand catalog & offers',
          'Seasonal deals, discounts & secure checkout',
          'Verify live prices & terms before checkout',
          regionText,
        ],
        description: `Explore the catalog and latest offers from ${cleanName}.`,
        buttonLabel: 'Visit Store',
      };
  }
}

export function slugifySeo(text: string, maxLen = 58): string {
  return (text || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, maxLen)
    .replace(/-+$/g, '');
}

export function campaignToProduct(campaign: CuelinksCampaign): Product {
  const categoryIds = (campaign.categories || [])
    .map((c) => Number(c.id))
    .filter((id) => Number.isFinite(id));
  const categoryNames = (campaign.categories || []).map((c) => c.name);
  const countryNames = (campaign.countries || []).map((c) => c.name);
  const cleanName = cleanProductName(campaign.name);
  const type = inferProductType(
    categoryNames,
    cleanName,
    campaign.domain || '',
    campaign.domain || '',
    'cuelinks_campaign'
  );
  const primaryCat = categoryNames[0] || 'Featured Brand';
  const regionLabel = countryNames.includes('India')
    ? 'India'
    : countryNames[0] || 'Online';

  const details = buildConsumerDetails(type, cleanName, countryNames);
  const buttonLabel = getProductCtaLabel({
    name: cleanName,
    provider: campaign.domain || primaryCat,
    domain: campaign.domain,
    originalUrl: campaign.url,
    type,
    source: 'cuelinks_campaign',
    categoryIds,
    categoryNames,
    tag: primaryCat,
  });
  const seoPart = slugifySeo(cleanName);
  const legacySlug = `brand-${campaign.id}`;
  const seoSlug = seoPart ? `${legacySlug}-${seoPart}` : legacySlug;

  const product: Product = {
    id: legacySlug,
    slug: seoSlug,
    name: cleanName,
    provider: campaign.domain || primaryCat,
    type,
    image: sanitizeImageUrl(campaign.image),
    features: details.features,
    rating: campaign.reporting_type === 'Realtime' ? 4.8 : 4.6,
    applyLink: getSafeAffiliateUrl(campaign.affiliate_url || campaign.url),
    tag: primaryCat,
    stat1Label: 'Category',
    stat1Value: primaryCat,
    stat2Label: 'Region',
    stat2Value: regionLabel,
    description: details.description,
    buttonLabel,
    source: 'cuelinks_campaign',
    cuelinksId: campaign.id,
    domain: campaign.domain,
    originalUrl: campaign.url,
    categoryIds,
    categoryNames,
    countries: countryNames,
  };

  productCache.set(seoSlug, product);
  productCache.set(legacySlug, product);
  return product;
}

export function offerToProduct(offer: CuelinksOffer): Product {
  const categoryIds = offer.categories
    ? Object.keys(offer.categories)
        .map((id) => Number(id))
        .filter((id) => Number.isFinite(id))
    : [];
  const categoryNames = offer.categories ? Object.values(offer.categories) : [];
  const cleanCoupon = (offer.coupon_code || '').trim();
  const type = inferProductType(
    categoryNames,
    offer.title,
    offer.campaign || '',
    '',
    'cuelinks_offer'
  );
  const descLines = htmlToTextList(offer.description).filter((line) => !isPublisherOnlyNote(line));
  const termsLines = htmlToTextList(offer.terms_and_condition).filter(
    (line) => !isPublisherOnlyNote(line)
  );
  const primaryCat = categoryNames[0] || 'Special Offer';
  const buttonLabel = getProductCtaLabel({
    name: offer.title,
    provider: offer.campaign || 'Official Store',
    originalUrl: offer.url,
    type,
    source: 'cuelinks_offer',
    categoryIds,
    categoryNames,
    couponCode: cleanCoupon,
    tag: cleanCoupon ? `Code: ${cleanCoupon}` : primaryCat,
  });

  const seoPart = slugifySeo(`${offer.campaign || ''} ${offer.title || ''}`);
  const legacySlug = `deal-${offer.id}`;
  const seoSlug = seoPart ? `${legacySlug}-${seoPart}` : legacySlug;

  const product: Product = {
    id: legacySlug,
    slug: seoSlug,
    name: offer.title,
    provider: offer.campaign || 'Official Store',
    type,
    image: sanitizeImageUrl(offer.image_url),
    features:
      descLines.length > 0
        ? descLines.slice(0, 4)
        : [
            `Exclusive ${offer.type || 'offer'} from ${offer.campaign}`,
            cleanCoupon
              ? `Use coupon code ${cleanCoupon} at checkout`
              : 'Instant discount — no coupon code needed',
            offer.end_date ? `Offer valid until ${offer.end_date}` : 'Limited-time online offer',
          ],
    rating: 4.7,
    applyLink: getSafeAffiliateUrl(offer.affiliate_url || offer.url),
    tag: cleanCoupon ? `Code: ${cleanCoupon}` : primaryCat,
    stat1Label: 'Category',
    stat1Value: primaryCat,
    stat2Label: offer.end_date ? 'Valid Till' : 'Offer Status',
    stat2Value: offer.end_date || 'Active Now',
    description:
      descLines.join(' ') || `${offer.title} — official online offer from ${offer.campaign}.`,
    buttonLabel,
    source: 'cuelinks_offer',
    cuelinksId: offer.id,
    originalUrl: offer.url,
    categoryIds,
    categoryNames,
    couponCode: cleanCoupon,
    endDate: offer.end_date,
    importantNotes: termsLines,
  };

  productCache.set(seoSlug, product);
  productCache.set(legacySlug, product);
  return product;
}

export function isLiveApiProduct(product: Product): boolean {
  return product.source === 'cuelinks_campaign' || product.source === 'cuelinks_offer';
}

export function matchesCategoryIds(product: Product, requiredIds?: number[]): boolean {
  if (!requiredIds || requiredIds.length === 0) return true;
  if (Array.isArray(product.categoryIds) && product.categoryIds.length > 0) {
    return product.categoryIds.some((id) => requiredIds.includes(id));
  }
  if (Array.isArray(product.categoryNames) && product.categoryNames.length > 0) {
    const allowedNames = new Set(
      requiredIds
        .map((id) => dynamicCategoryMap.get(id)?.name.toLowerCase())
        .filter((name): name is string => Boolean(name))
    );
    return product.categoryNames.some((name) => allowedNames.has(name.toLowerCase()));
  }
  return false;
}

export function getCachedCuelinksProduct(slug: string): Product | undefined {
  const direct = productCache.get(slug);
  if (direct) return direct;
  const idMatch = slug.match(/^(brand|deal)-(\d+)/);
  if (idMatch) {
    return productCache.get(`${idMatch[1]}-${idMatch[2]}`);
  }
  return undefined;
}

async function fetchExactCatalogItem(
  kind: 'brand' | 'deal',
  targetId: number
): Promise<Product | null> {
  try {
    const res = await fetch(`/api/cuelinks/item/${kind}/${targetId}`, {
      headers: getRequestHeaders(),
    });
    if (!res.ok) return null;
    const { data } = await readJsonSafe<{ campaign?: CuelinksCampaign; offer?: CuelinksOffer }>(res);
    if (!data) return null;
    if (kind === 'brand' && data.campaign && Number(data.campaign.id) === targetId) {
      return campaignToProduct(data.campaign);
    }
    if (kind === 'deal' && data.offer && Number(data.offer.id) === targetId) {
      return offerToProduct(data.offer);
    }
  } catch {
    // Fall back to search/page scan below
  }
  return null;
}

export async function resolveProductBySlug(slug: string): Promise<Product | null> {
  if (!slug) return null;
  const cached = getCachedCuelinksProduct(slug);
  if (cached) return cached;

  const brandMatch = slug.match(/^brand-(\d+)(?:-(.+))?$/);
  if (brandMatch) {
    const targetId = Number(brandMatch[1]);
    const direct = await fetchExactCatalogItem('brand', targetId);
    if (direct) return direct;

    const keywordStr = (brandMatch[2] || '').replace(/-/g, ' ').trim();
    const firstWord = keywordStr.split(/\s+/)[0] || '';

    // Try targeted keyword search for an exact ID match (never return an unrelated product)
    if (keywordStr) {
      const searchRes = await fetchCuelinksCampaigns({
        page: 1,
        perPage: 50,
        searchTerm: keywordStr,
      }).catch(() => null);
      const exact = searchRes?.products.find((p) => p.cuelinksId === targetId);
      if (exact) return exact;

      if (firstWord && firstWord !== keywordStr) {
        const broadRes = await fetchCuelinksCampaigns({
          page: 1,
          perPage: 50,
          searchTerm: firstWord,
        }).catch(() => null);
        const exactBroad = broadRes?.products.find((p) => p.cuelinksId === targetId);
        if (exactBroad) return exactBroad;
      }
    }

    // Scan catalog pages by exact ID
    for (let page = 1; page <= 5; page++) {
      const res = await fetchCuelinksCampaigns({ page, perPage: 100 }).catch(() => null);
      const found = res?.products.find((p) => p.cuelinksId === targetId);
      if (found) return found;
      if (!res?.hasMore) break;
    }
    return null;
  }

  const dealMatch = slug.match(/^deal-(\d+)(?:-(.+))?$/);
  if (dealMatch) {
    const targetId = Number(dealMatch[1]);
    const direct = await fetchExactCatalogItem('deal', targetId);
    if (direct) return direct;

    for (let page = 1; page <= 5; page++) {
      const res = await fetchCuelinksOffers({ page, perPage: 100 }).catch(() => null);
      const found = res?.products.find((p) => p.cuelinksId === targetId);
      if (found) return found;
      if (!res?.hasMore) break;
    }
    return null;
  }

  return null;
}

export async function fetchRelatedProducts(product: Product): Promise<Product[]> {
  try {
    const targetCategoryIds =
      Array.isArray(product.categoryIds) && product.categoryIds.length > 0
        ? (() => {
            const rawPrimary = product.categoryIds![0];
            const canonical = CATEGORY_ID_ALIASES[rawPrimary] ?? rawPrimary;
            return getCategoryFilterIds({ id: canonical });
          })()
        : (() => {
            const matchedCat = getAllCuelinksCategories().find((c) =>
              (product.categoryNames || []).some((cn) => cn.toLowerCase() === c.name.toLowerCase())
            );
            return matchedCat ? getCategoryFilterIds(matchedCat) : [];
          })();

    if (targetCategoryIds.length === 0) {
      return [];
    }

    if (product.source === 'cuelinks_offer') {
      const res = await fetchCuelinksOffers({
        page: 1,
        perPage: 12,
        categories: targetCategoryIds,
      });
      return res.products
        .filter((p) => p.id !== product.id && matchesCategoryIds(p, targetCategoryIds))
        .slice(0, 6);
    }

    const res = await fetchCuelinksCampaigns({
      page: 1,
      perPage: 10,
      categories: targetCategoryIds,
      countryId: INDIA_COUNTRY_ID,
    });
    let items = res.products.filter((p) => p.id !== product.id && matchesCategoryIds(p, targetCategoryIds));

    if (items.length < 3) {
      const globalRes = await fetchCuelinksCampaigns({
        page: 1,
        perPage: 12,
        categories: targetCategoryIds,
      }).catch(() => ({ products: [] as Product[] }));
      const seen = new Set(items.map((p) => p.id));
      for (const p of globalRes.products) {
        if (p.id !== product.id && !seen.has(p.id) && matchesCategoryIds(p, targetCategoryIds)) {
          seen.add(p.id);
          items.push(p);
        }
      }
    }

    return items.slice(0, 6);
  } catch {
    return [];
  }
}

export async function fetchCuelinksStatus(): Promise<{ configured: boolean; source: string }> {
  const res = await fetch('/api/cuelinks/status', { headers: getRequestHeaders() });
  if (!res.ok) {
    return { configured: false, source: 'none' };
  }
  const { data } = await readJsonSafe<{ configured: boolean; source: string }>(res);
  return data ?? { configured: false, source: 'none' };
}

export interface FetchCampaignsParams {
  page?: number;
  perPage?: number;
  searchTerm?: string;
  categories?: number[];
  countryId?: number;
}

export async function fetchCuelinksCampaigns(
  params: FetchCampaignsParams = {}
): Promise<{ campaigns: CuelinksCampaign[]; products: Product[]; hasMore: boolean }> {
  const query = new URLSearchParams();
  const page = params.page ?? 1;
  const perPage = params.perPage ?? 24;
  query.set('page', String(page));
  query.set('per_page', String(perPage));

  if (params.searchTerm?.trim()) {
    query.set('search_term', params.searchTerm.trim());
  }
  if (params.categories && params.categories.length > 0) {
    query.set('categories', params.categories.join(','));
  }
  if (params.countryId) {
    query.set('country_id', String(params.countryId));
  }

  const res = await fetch(`/api/cuelinks/campaigns?${query.toString()}`, {
    headers: getRequestHeaders(),
  });

  const { data } = await readJsonSafe<{ campaigns?: CuelinksCampaign[]; error?: string }>(res);

  if (!res.ok) {
    throw new Error(data?.error || `Failed to load products (HTTP ${res.status})`);
  }

  if (!data) {
    throw new Error('API endpoint returned an invalid response. Check Vercel API configuration.');
  }

  const campaigns: CuelinksCampaign[] = Array.isArray(data.campaigns) ? data.campaigns : [];
  const mapped = campaigns
    .map(campaignToProduct)
    .filter((p) => matchesCategoryIds(p, params.categories));

  return {
    campaigns,
    products: mapped,
    hasMore: campaigns.length >= perPage,
  };
}

export interface FetchOffersParams {
  page?: number;
  perPage?: number;
  categories?: number[];
  campaigns?: number[];
}

export async function fetchCuelinksOffers(
  params: FetchOffersParams = {}
): Promise<{ offers: CuelinksOffer[]; products: Product[]; totalCount: number; hasMore: boolean }> {
  const query = new URLSearchParams();
  const page = params.page ?? 1;
  const perPage = params.perPage ?? 24;
  query.set('page', String(page));
  query.set('per_page', String(perPage));

  if (params.categories && params.categories.length > 0) {
    query.set('categories', params.categories.join(','));
  }
  if (params.campaigns && params.campaigns.length > 0) {
    query.set('campaigns', params.campaigns.join(','));
  }

  const res = await fetch(`/api/cuelinks/offers?${query.toString()}`, {
    headers: getRequestHeaders(),
  });

  const { data } = await readJsonSafe<{
    offers?: CuelinksOffer[];
    total_count?: number;
    error?: string;
  }>(res);

  if (!res.ok) {
    throw new Error(data?.error || `Failed to load live deals (HTTP ${res.status})`);
  }

  if (!data) {
    throw new Error('API endpoint returned an invalid response. Check Vercel API configuration.');
  }

  const offers: CuelinksOffer[] = Array.isArray(data.offers) ? data.offers : [];
  const totalCount = typeof data.total_count === 'number' ? data.total_count : offers.length;
  const mapped = offers
    .map(offerToProduct)
    .filter((p) => matchesCategoryIds(p, params.categories));

  return {
    offers,
    products: mapped,
    totalCount,
    hasMore: page * perPage < totalCount && offers.length > 0,
  };
}

export async function generateCuelinksAffiliateLink(
  rawUrl: string,
  options?: { subId?: string; shorten?: boolean; adminToken?: string }
): Promise<CuelinksLinkResponse> {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('Please enter a valid product or merchant URL.');
  }
  let normalizedUrl = trimmed;
  if (!/^https?:\/\//i.test(normalizedUrl)) {
    normalizedUrl = `https://${normalizedUrl}`;
  }

  const subId = (options?.subId ?? getSavedSubId()).trim();

  const res = await fetch('/api/admin/generate-link', {
    method: 'POST',
    headers: {
      ...getRequestHeaders(options?.adminToken),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      url: normalizedUrl,
      shorten: options?.shorten !== false,
      subId: subId || undefined,
    }),
  });

  const { data: parsed } = await readJsonSafe<CuelinksLinkResponse>(res);
  const data: CuelinksLinkResponse = parsed ?? {
    error: res.ok
      ? 'Link generator API returned an invalid response.'
      : `HTTP ${res.status}`,
  };

  if (!res.ok || data.error) {
    throw new Error(data.error || 'Could not generate link for this URL.');
  }

  return data;
}
