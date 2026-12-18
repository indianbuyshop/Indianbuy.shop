import { Product } from '../types';

export type CategoryPillar = 'finance' | 'shopping' | 'ai-digital';

export interface CategoryMeta {
  apiId: number;
  slug: string;
  name: string;
  pillar: CategoryPillar;
  productType: Product['type'];
  cuelinksCategoryIds: number[];
  description: string;
  keywords: string;
  gradient: string;
  iconKey: string;
  featured?: boolean;
  campaignsCount?: number;
  indiaCampaignsCount?: number;
  offersCount?: number;
  couponsCount?: number;
  indiaWorkingCount?: number;
  totalCount?: number;
}

/**
 * Display metadata (icons, gradients, SEO copy, slugs) for known partner API categories.
 * Active categories are NEVER rendered from this list directly — only categories verified
 * live with working items via GET /api/cuelinks/categories are shown.
 * Duplicate API category 23 ("Grocery & Food") is merged into 7 ("Food & Grocery").
 */
export const CATEGORIES: CategoryMeta[] = [
  // ================= FINANCE & BILLS =================
  {
    apiId: 20,
    slug: 'credit-cards',
    name: 'Credit Card',
    pillar: 'finance',
    productType: 'credit_card',
    cuelinksCategoryIds: [20],
    description: 'Compare credit card brands, lifetime-free options, rewards, and bank card offers.',
    keywords: 'credit cards India, cashback credit card, rewards card, bank card offers',
    gradient: 'from-violet-600 to-indigo-700',
    iconKey: 'credit-card',
    featured: true,
  },
  {
    apiId: 5,
    slug: 'finance',
    name: 'Finance',
    pillar: 'finance',
    productType: 'banking',
    cuelinksCategoryIds: [5],
    description: 'Explore live banking, loans, Demat, investing, insurance, and personal finance offers.',
    keywords: 'finance offers India, banking deals, loans, demat, mutual funds, insurance',
    gradient: 'from-emerald-600 to-teal-700',
    iconKey: 'landmark',
    featured: true,
  },

  // ================= AI, SOFTWARE & LEARNING =================
  {
    apiId: 22,
    slug: 'ai-tools',
    name: 'Artificial Intelligence',
    pillar: 'ai-digital',
    productType: 'software',
    cuelinksCategoryIds: [22],
    description: 'Verified deals on artificial intelligence tools, assistants, and creative AI apps.',
    keywords: 'AI tools deals, artificial intelligence software discounts, AI subscriptions',
    gradient: 'from-violet-600 to-fuchsia-600',
    iconKey: 'sparkles',
    featured: true,
  },
  {
    apiId: 21,
    slug: 'software',
    name: 'Software',
    pillar: 'ai-digital',
    productType: 'software',
    cuelinksCategoryIds: [21],
    description: 'Official software deals, web hosting, VPNs, design suites, and SaaS discounts.',
    keywords: 'software deals, web hosting coupons, VPN offers, SaaS discounts',
    gradient: 'from-indigo-600 to-violet-700',
    iconKey: 'cpu',
    featured: true,
  },
  {
    apiId: 16,
    slug: 'education',
    name: 'Education',
    pillar: 'ai-digital',
    productType: 'services',
    cuelinksCategoryIds: [16],
    description: 'Online courses, upskilling programs, test prep, and learning platform offers.',
    keywords: 'education deals India, online course coupons, upskilling offers',
    gradient: 'from-teal-600 to-blue-700',
    iconKey: 'graduation-cap',
  },

  // ================= SHOPPING & LIFESTYLE =================
  {
    apiId: 1,
    slug: 'fashion',
    name: 'Fashion',
    pillar: 'shopping',
    productType: 'fashion',
    cuelinksCategoryIds: [1],
    description: 'Apparel, footwear, accessories, and seasonal fashion coupons from verified brands.',
    keywords: 'fashion deals India, clothing coupons, online apparel offers',
    gradient: 'from-pink-600 to-violet-600',
    iconKey: 'shirt',
    featured: true,
  },
  {
    apiId: 4,
    slug: 'electronics',
    name: 'Electronics',
    pillar: 'shopping',
    productType: 'electronics',
    cuelinksCategoryIds: [4],
    description: 'Deals on laptops, audio, wearables, appliances, cameras, and smart electronics.',
    keywords: 'electronics deals India, gadget coupons, laptop offers',
    gradient: 'from-indigo-600 to-cyan-600',
    iconKey: 'laptop',
    featured: true,
  },
  {
    apiId: 25,
    slug: 'mobiles',
    name: 'Mobiles',
    pillar: 'shopping',
    productType: 'electronics',
    cuelinksCategoryIds: [25],
    description: 'Live smartphone offers, mobile accessories, and telecom promo deals.',
    keywords: 'mobile deals India, smartphone offers, phone coupons',
    gradient: 'from-cyan-600 to-blue-700',
    iconKey: 'smartphone',
    featured: true,
  },
  {
    apiId: 11,
    slug: 'travel',
    name: 'Travel',
    pillar: 'shopping',
    productType: 'travel',
    cuelinksCategoryIds: [11],
    description: 'Flight coupons, hotel deals, bus bookings, holiday packages, and luggage offers.',
    keywords: 'flight coupons India, hotel booking deals, travel promo codes',
    gradient: 'from-sky-500 to-indigo-600',
    iconKey: 'plane',
    featured: true,
  },
  {
    apiId: 8,
    slug: 'health-beauty',
    name: 'Health & Beauty',
    pillar: 'shopping',
    productType: 'health',
    cuelinksCategoryIds: [8],
    description: 'Skincare, beauty, personal care, pharmacy, and wellness offers from official stores.',
    keywords: 'health and beauty deals, skincare coupons, wellness offers India',
    gradient: 'from-rose-500 to-pink-600',
    iconKey: 'heart-pulse',
    featured: true,
  },
  {
    apiId: 9,
    slug: 'home-kitchen',
    name: 'Home & Kitchen',
    pillar: 'shopping',
    productType: 'shopping',
    cuelinksCategoryIds: [9],
    description: 'Cookware, furniture, home decor, bedding, and kitchen essentials coupons.',
    keywords: 'home and kitchen deals, cookware offers, home decor India',
    gradient: 'from-amber-500 to-rose-500',
    iconKey: 'home',
    featured: true,
  },
  {
    apiId: 7,
    slug: 'food-grocery',
    name: 'Food & Grocery',
    pillar: 'shopping',
    productType: 'food',
    cuelinksCategoryIds: [7, 23],
    description: 'Food delivery promo codes, restaurant deals, snacks, and daily grocery offers.',
    keywords: 'food and grocery deals, food delivery coupons, pantry offers',
    gradient: 'from-orange-500 to-emerald-600',
    iconKey: 'utensils',
    featured: true,
  },
  {
    apiId: 14,
    slug: 'services',
    name: 'Services',
    pillar: 'shopping',
    productType: 'services',
    cuelinksCategoryIds: [14],
    description: 'Online bookings, printing, logistics, home services, and everyday utility brands.',
    keywords: 'online services India, utility deals, service coupons',
    gradient: 'from-slate-700 to-blue-700',
    iconKey: 'layers',
  },
  {
    apiId: 17,
    slug: 'sports',
    name: 'Sports',
    pillar: 'shopping',
    productType: 'shopping',
    cuelinksCategoryIds: [17],
    description: 'Activewear, running shoes, gym equipment, cycles, and outdoor sports gear deals.',
    keywords: 'sports gear deals, fitness equipment coupons, activewear India',
    gradient: 'from-emerald-600 to-teal-700',
    iconKey: 'trophy',
  },
  {
    apiId: 2,
    slug: 'baby-kids',
    name: 'Baby & Kids',
    pillar: 'shopping',
    productType: 'shopping',
    cuelinksCategoryIds: [2],
    description: 'Kids clothing, baby care, diapers, toys, and nursery gear coupons.',
    keywords: 'baby care deals, kids clothing coupons, toy offers',
    gradient: 'from-pink-500 to-amber-500',
    iconKey: 'heart',
  },
  {
    apiId: 6,
    slug: 'flowers-gifts',
    name: 'Flowers & Gifts',
    pillar: 'shopping',
    productType: 'shopping',
    cuelinksCategoryIds: [6],
    description: 'Cakes, bouquets, personalized hampers, and gift delivery coupons.',
    keywords: 'flower delivery coupons, online gift offers, cake promo codes',
    gradient: 'from-rose-500 to-fuchsia-500',
    iconKey: 'gift',
  },
  {
    apiId: 13,
    slug: 'gaming',
    name: 'Gaming',
    pillar: 'shopping',
    productType: 'other',
    cuelinksCategoryIds: [13],
    description: 'PC and console games, gift cards, gaming gear, and digital top-up offers.',
    keywords: 'gaming deals India, game gift cards, gaming gear offers',
    gradient: 'from-red-600 to-violet-700',
    iconKey: 'gamepad',
  },
  {
    apiId: 18,
    slug: 'entertainment',
    name: 'Entertainment',
    pillar: 'shopping',
    productType: 'other',
    cuelinksCategoryIds: [18],
    description: 'OTT streaming subscriptions, movie tickets, music passes, and live event offers.',
    keywords: 'OTT subscription deals, movie ticket coupons, streaming offers',
    gradient: 'from-amber-500 to-rose-600',
    iconKey: 'star',
  },
  {
    apiId: 3,
    slug: 'books',
    name: 'Books',
    pillar: 'shopping',
    productType: 'shopping',
    cuelinksCategoryIds: [3],
    description: 'Books, e-books, audiobooks, magazines, and reading store offers.',
    keywords: 'book deals India, online bookstore coupons, audiobooks',
    gradient: 'from-blue-600 to-indigo-700',
    iconKey: 'book-open',
  },
  {
    apiId: 12,
    slug: 'others',
    name: 'Others',
    pillar: 'shopping',
    productType: 'other',
    cuelinksCategoryIds: [12],
    description: 'Additional verified partner brands and multi-category special offers.',
    keywords: 'special partner deals, multi-category offers',
    gradient: 'from-slate-700 to-slate-900',
    iconKey: 'tag',
  },
];

export const CATEGORY_BY_ID = new Map<number, CategoryMeta>(
  CATEGORIES.map((c) => [c.apiId, c])
);

export const CATEGORY_BY_SLUG = new Map<string, CategoryMeta>(
  CATEGORIES.map((c) => [c.slug, c])
);

export const QUICK_ACCESS_SLUGS = [
  'credit-cards',
  'finance',
  'ai-tools',
  'software',
  'fashion',
  'electronics',
  'travel',
  'health-beauty',
  'home-kitchen',
  'food-grocery',
];

/**
 * Redirects removed non-API sub-category URLs cleanly to the closest
 * real API category (with optional keyword query) so old bookmarks stay valid.
 */
export const LEGACY_CATEGORY_REDIRECTS: Record<string, string> = {
  'debit-cards': '/products/finance',
  'demat-accounts': '/products/finance',
  'stock-trading': '/products/finance',
  'mutual-funds': '/products/finance',
  'sip-investments': '/products/finance',
  'personal-loans': '/products/finance',
  'business-loans': '/products/finance',
  'home-loans': '/products/finance',
  'car-loans': '/products/finance',
  insurance: '/products/finance',
  'health-insurance': '/products/finance',
  'life-insurance': '/products/finance',
  banking: '/products/finance',
  'fixed-deposits': '/products/finance',
  'digital-banking': '/products/finance',
  'gold-investments': '/products/finance',
  'international-trading': '/products/finance',
  'tax-financial-services': '/products/finance',
  'mens-fashion': '/products/fashion',
  'womens-fashion': '/products/fashion',
  smartphones: '/products/mobiles?tab=deals',
  'laptops-computers': '/products/electronics',
  'home-appliances': '/products/electronics',
  furniture: '/products/home-kitchen',
  'health-wellness': '/products/health-beauty',
  'books-education': '/products/education',
  'jewellery-accessories': '/products/fashion',
  'food-delivery': '/products/food-grocery',
  'grocery-food': '/products/food-grocery',
  automotive: '/products/services',
  'office-products': '/products',
  office: '/products',
  pets: '/products',
  recharge: '/products',
  'ai-writing-tools': '/products/ai-tools',
  'ai-image-generators': '/products/ai-tools',
  'ai-video-generators': '/products/ai-tools',
  'ai-voice-tools': '/products/ai-tools',
  'ai-marketing-tools': '/products/ai-tools',
  'website-builders': '/products/software',
  'hosting-domains': '/products/software',
  'seo-tools': '/products/software',
  'digital-marketing': '/products/software',
  'graphic-design-software': '/products/software',
  'video-editing-software': '/products/software',
  'productivity-software': '/products/software',
  'cybersecurity-vpn': '/products/software',
  'cloud-storage': '/products/software',
  'business-software': '/products/software',
  'online-courses': '/products/education',
  'saas-subscriptions': '/products/software',
};

export interface LiveApiCategoryInput {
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

export function inferCategoryPillar(productType: Product['type'], name: string): CategoryPillar {
  const lower = name.toLowerCase();
  if (
    productType === 'credit_card' ||
    productType === 'loan' ||
    productType === 'investment' ||
    productType === 'insurance' ||
    productType === 'demat' ||
    productType === 'banking' ||
    lower.includes('finance') ||
    lower.includes('credit') ||
    lower.includes('bank')
  ) {
    return 'finance';
  }
  if (
    productType === 'software' ||
    lower.includes('artificial intelligence') ||
    lower.includes('software') ||
    lower.includes('education') ||
    lower.includes('saas')
  ) {
    return 'ai-digital';
  }
  return 'shopping';
}

export function toCategoryMeta(apiCat: LiveApiCategoryInput): CategoryMeta {
  const known = CATEGORY_BY_ID.get(apiCat.id) || CATEGORY_BY_SLUG.get(apiCat.slug);
  const mergedIds =
    apiCat.cuelinksCategoryIds && apiCat.cuelinksCategoryIds.length > 0
      ? apiCat.cuelinksCategoryIds
      : known?.cuelinksCategoryIds && known.cuelinksCategoryIds.length > 0
        ? known.cuelinksCategoryIds
        : [apiCat.id];
  const indiaWorkingCount =
    typeof apiCat.indiaWorkingCount === 'number'
      ? apiCat.indiaWorkingCount
      : (apiCat.indiaCampaignsCount ?? 0) + (apiCat.offersCount ?? 0);

  if (known) {
    return {
      ...known,
      name: apiCat.name || known.name,
      cuelinksCategoryIds: mergedIds,
      campaignsCount: apiCat.campaignsCount,
      indiaCampaignsCount: apiCat.indiaCampaignsCount,
      offersCount: apiCat.offersCount,
      couponsCount: apiCat.couponsCount,
      indiaWorkingCount,
      totalCount: apiCat.totalCount,
    };
  }
  return {
    apiId: apiCat.id,
    slug: apiCat.slug,
    name: apiCat.name,
    pillar: inferCategoryPillar(apiCat.productType, apiCat.name),
    productType: apiCat.productType,
    cuelinksCategoryIds: mergedIds,
    description: `Explore verified ${apiCat.name} brands, deals, and official partner offers.`,
    keywords: `${apiCat.name}, ${apiCat.name} offers, ${apiCat.name} deals`,
    gradient: 'from-violet-600 to-indigo-700',
    iconKey: 'tag',
    campaignsCount: apiCat.campaignsCount,
    indiaCampaignsCount: apiCat.indiaCampaignsCount,
    offersCount: apiCat.offersCount,
    couponsCount: apiCat.couponsCount,
    indiaWorkingCount,
    totalCount: apiCat.totalCount,
  };
}

export function getCategoryWorkingCount(cat: CategoryMeta): number {
  if (typeof cat.indiaWorkingCount === 'number') return cat.indiaWorkingCount;
  return (cat.indiaCampaignsCount ?? 0) + (cat.offersCount ?? 0);
}

export function getCategoryDefaultPath(cat: CategoryMeta): string {
  const indiaBrands = cat.indiaCampaignsCount ?? cat.campaignsCount ?? 0;
  if (indiaBrands === 0 && (cat.offersCount ?? 0) > 0) {
    return `/products/${cat.slug}?tab=deals`;
  }
  return `/products/${cat.slug}`;
}
