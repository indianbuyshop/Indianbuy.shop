import { BRAND_DOMAIN, BRAND_EMAIL, BRAND_NAME } from '../config/brand';
import { Product } from '../types';

export type WebsiteFaqCategory = 'website' | 'products' | 'tools';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category?: WebsiteFaqCategory;
}

/**
 * Strictly factual FAQs describing how IndianBuy (indianbuy.shop) works,
 * grounded solely in live application behavior and configuration.
 */
export const WEBSITE_FAQS: FaqItem[] = [
  {
    id: 'what-is-indianbuy',
    category: 'website',
    question: `What is ${BRAND_NAME} (${BRAND_DOMAIN})?`,
    answer: `${BRAND_NAME} is a free online discovery, deals, comparison, and calculator website at ${BRAND_DOMAIN}. It brings together active partner brands, live shopping offers, coupon codes, financial product listings (such as credit cards, loans, insurance, banking, and investing platforms), practical guides, and browser-based calculators in one place.`,
  },
  {
    id: 'does-indianbuy-sell',
    category: 'products',
    question: `Does ${BRAND_NAME} sell products, accept payments, or approve loans and credit cards?`,
    answer: `No. ${BRAND_NAME} is not an online store, bank, NBFC, insurer, stock broker, or financial advisor. We do not sell products, collect payments, ship orders, issue refunds, or process KYC, loan, or credit card applications. Clicking a product or offer button redirects you to the partner's website or app store listing, where all orders, approvals, and customer support are handled directly by that partner.`,
  },
  {
    id: 'is-it-free',
    category: 'website',
    question: `Is ${BRAND_NAME} free to use, and how does the website earn money?`,
    answer: `Yes. ${BRAND_NAME} is free to browse and does not require visitors to sign up or create an account. We participate in affiliate programs: when you click a partner link and complete a qualifying purchase, sign-up, or application, ${BRAND_NAME} may earn a referral commission at no extra charge from us.`,
  },
  {
    id: 'where-do-deals-come-from',
    category: 'products',
    question: 'Where do the categories, brands, deals, and coupon codes come from?',
    answer: `Categories, partner brands, and live deals are fetched from a live partner catalog feed, and only active categories that currently have working listings are displayed. Prices, discounts, coupon validity, and regional availability are controlled by each partner and can change or end at any time, so always verify final pricing and terms on the partner's page before proceeding.`,
  },
  {
    id: 'how-to-filter',
    category: 'products',
    question: 'How do I filter India vs. Global brands, coupons, or categories?',
    answer: `From the Home page, you can search directly or open any active category tile. On the All Products page, switch between All Brands, Live Deals & Coupons, and Finance & Cards, pick a category from the top bar or sidebar, toggle between India Only and Global, enable Coupons Only or Highlighted Discounts, and sort results by Popularity, Latest, Highest Discount, or Name (A–Z).`,
  },
  {
    id: 'how-to-compare',
    category: 'products',
    question: 'How does the side-by-side Compare feature work?',
    answer: `On the Products page, click the "+" button on up to 3 product cards (or click Compare on a product detail page) to review them side-by-side in a pop-up or on the full Compare page. Your selected comparison list stays locally inside your browser session and is not sent to our servers.`,
  },
  {
    id: 'why-no-interest-rates',
    category: 'products',
    question: 'Why are exact interest rates, fees, or product prices not shown on every card?',
    answer: `To avoid showing inaccurate or outdated figures, ${BRAND_NAME} only displays details provided in the live listing feed and does not invent APRs, annual fees, processing charges, or prices. Always check the current price, fee schedule, or official Key Fact Statement (KFS) directly on the partner's website or app before paying or applying.`,
  },
  {
    id: 'are-calculators-private',
    category: 'tools',
    question: 'Are the calculators free, and are the numbers I enter saved?',
    answer: `Yes, all calculators on ${BRAND_NAME}—covering loans and EMI, SIP and savings, income tax, GST, salary, shopping discounts, cashback, and everyday utilities—are free and run locally inside your browser. Inputs you enter are not stored on ${BRAND_NAME} servers. Outputs are mathematical estimates based on standard formulas and should not be treated as official bank quotes or tax, legal, or investment advice.`,
  },
  {
    id: 'browser-storage',
    category: 'tools',
    question: `What does ${BRAND_NAME} store in my browser?`,
    answer: `${BRAND_NAME} uses local browser storage only for convenience features: your recent searches (which you can remove individually or clear anytime under the Home search bar), dismissed promotional notices, and up to 3 items picked for side-by-side comparison. External partner websites you visit through outbound links follow their own privacy and cookie policies.`,
  },
  {
    id: 'install-app',
    category: 'website',
    question: `Can I install ${BRAND_NAME} on my phone?`,
    answer: `Yes. ${BRAND_NAME} supports Progressive Web App (PWA) installation. In Chrome on Android, tap "Get App" in the header (or open the browser menu and choose "Install app") to add ${BRAND_NAME} to your home screen. On iPhone or iPad in Safari, tap Share and select "Add to Home Screen".`,
  },
  {
    id: 'report-issue',
    category: 'website',
    question: 'How do I report a broken link, expired coupon, or issue?',
    answer: `Email us at ${BRAND_EMAIL} or visit our Contact page with the page or offer name and a short note about what went wrong. For order tracking, delivery, refunds, warranties, or bank and card application status, please contact the respective partner brand directly.`,
  },
];

export const WEBSITE_FAQ_CATEGORIES: Array<{ id: 'all' | WebsiteFaqCategory; label: string }> = [
  { id: 'all', label: 'All Questions' },
  { id: 'website', label: `About ${BRAND_NAME}` },
  { id: 'products', label: 'Products & Deals' },
  { id: 'tools', label: 'Calculators & Privacy' },
];

const GENERIC_PROVIDER_LABELS = new Set([
  '',
  'official store',
  'special offer',
  'featured brand',
  'bank.in',
  'google.com',
  'apple.com',
]);

/**
 * Returns a clean, human-readable partner/brand label for a product without leaking
 * truncated domains like "bank.in", "google.com", "apple.com", or placeholder text.
 */
export function getProductMerchantLabel(
  product: Pick<Product, 'name' | 'provider' | 'domain' | 'source'>
): string {
  const cleanName = (product.name || '').trim() || 'this partner';
  if (product.source === 'cuelinks_campaign') {
    return cleanName;
  }
  const cleanProvider = (product.provider || '').trim();
  if (!GENERIC_PROVIDER_LABELS.has(cleanProvider.toLowerCase())) {
    return cleanProvider;
  }
  return cleanName;
}

/**
 * Returns a clean subtitle for product cards and search results without displaying
 * raw website/portal domains (visitors navigate using the product's apply link CTA).
 */
export function getProductDisplaySubtitle(
  product: Pick<Product, 'provider' | 'source' | 'stat1Value' | 'categoryNames'>
): string {
  const fallback = (product.stat1Value || product.categoryNames?.[0] || '').trim();
  if (product.source === 'cuelinks_campaign') {
    return fallback;
  }
  const cleanProvider = (product.provider || '').trim();
  if (!GENERIC_PROVIDER_LABELS.has(cleanProvider.toLowerCase())) {
    return cleanProvider;
  }
  return fallback;
}

function formatListingDate(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const date = new Date(Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3])));
    if (!Number.isNaN(date.getTime())) {
      return new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(date);
    }
  }
  return trimmed;
}

function formatListedRegions(countries: string[]): string {
  const unique = Array.from(new Set(countries.map((c) => c.trim()).filter(Boolean)));
  if (unique.length === 0) return '';
  if (unique.length === 1) return unique[0];
  if (unique.length <= 5) {
    return `${unique.slice(0, -1).join(', ')} and ${unique[unique.length - 1]}`;
  }
  const prioritized = unique.includes('India')
    ? ['India', ...unique.filter((c) => c !== 'India').slice(0, 4)]
    : unique.slice(0, 5);
  return `${unique.length} countries and regions, including ${prioritized.join(', ')}`;
}

/**
 * Builds strictly factual, listing-grounded FAQs for a ProductDetails page.
 * Guides visitors through the listing's own apply/CTA button without displaying
 * separate direct website URLs or portal domains.
 */
export function buildProductFaqs(
  product: Product,
  ctaLabel: string,
  isFinance: boolean,
  primaryCategoryName?: string | null
): FaqItem[] {
  const isDeal = product.source === 'cuelinks_offer';
  const couponCode = (product.couponCode || '').trim();
  const merchant = getProductMerchantLabel(product);
  const formattedEndDate = formatListingDate(product.endDate);
  const regionsText = formatListedRegions(product.countries || []);
  const categoryLabel = (primaryCategoryName || product.categoryNames?.[0] || '').trim();
  const isNonPhysical =
    isFinance ||
    product.type === 'travel' ||
    product.type === 'software' ||
    product.type === 'services';

  const faqs: FaqItem[] = [];

  // 1. How to access/use this specific listing
  if (isDeal && couponCode) {
    faqs.push({
      id: 'how-to-use',
      question: `How do I use this ${merchant} offer with code ${couponCode}?`,
      answer: `Copy the coupon code "${couponCode}" using the Copy Code button above, then click "${ctaLabel}" on this page to continue to ${merchant}. Enter "${couponCode}" at checkout and confirm the discounted total before paying.`,
    });
  } else if (isDeal) {
    faqs.push({
      id: 'how-to-use',
      question: `How do I check this ${merchant} offer from ${BRAND_NAME}?`,
      answer: `Review the offer summary${product.importantNotes?.length ? ' and terms' : ''} shown on this page, then click "${ctaLabel}" to continue to ${merchant}. Check the live price and any offer conditions directly before paying.`,
    });
  } else if (isFinance) {
    faqs.push({
      id: 'how-to-use',
      question: `How do I proceed with ${product.name} from ${BRAND_NAME}?`,
      answer: `Review the listing details on this page, then click "${ctaLabel}" to continue to ${product.name}. Any onboarding, eligibility check, or application takes place directly with the provider.`,
    });
  } else {
    faqs.push({
      id: 'how-to-use',
      question: `How do I continue to ${product.name} from ${BRAND_NAME}?`,
      answer: `Click "${ctaLabel}" on this page to continue to ${product.name}.${categoryLabel ? ` This listing is categorized under ${categoryLabel}.` : ''} Browse current items, pricing, and checkout terms directly with the brand.`,
    });
  }

  // 2. Role of IndianBuy (never claims to sell, take payments, process KYC, or ship)
  if (isFinance) {
    faqs.push({
      id: 'provider-role',
      question: `Does ${BRAND_NAME} handle applications, KYC, or approvals for ${product.name}?`,
      answer: `No. ${BRAND_NAME} (${BRAND_DOMAIN}) is an informational comparison website—not a bank, NBFC, lender, insurer, stock broker, or financial advisor. We do not collect KYC documents, credit scores, or application forms, and we do not control approvals. All verification and decisions happen directly with the provider after you click "${ctaLabel}".`,
    });
    faqs.push({
      id: 'finance-terms',
      question: `Where can I check exact fees, interest rates, or eligibility for ${product.name}?`,
      answer: `${BRAND_NAME} does not invent or guarantee APR, annual fees, processing charges, or eligibility criteria. Click "${ctaLabel}" on this page and read the provider's latest fee schedule, Key Fact Statement (KFS), or scheme document directly before proceeding.`,
    });
  } else if (product.type === 'travel') {
    faqs.push({
      id: 'provider-role',
      question: `Does ${BRAND_NAME} issue bookings or tickets for ${merchant}?`,
      answer: `No. ${BRAND_NAME} (${BRAND_DOMAIN}) does not sell tickets, book stays or rides, collect payments, or handle cancellations and refunds. All bookings, confirmations, and support are handled directly by ${merchant}.`,
    });
  } else if (product.type === 'software' || product.type === 'services') {
    faqs.push({
      id: 'provider-role',
      question: `Does ${BRAND_NAME} manage billing, subscriptions, or support for ${merchant}?`,
      answer: `No. ${BRAND_NAME} (${BRAND_DOMAIN}) only lists partner offers and does not handle payments, account activation, renewals, cancellations, or technical support. All billing and support are managed directly by ${merchant}.`,
    });
  } else {
    faqs.push({
      id: 'provider-role',
      question: `Does ${BRAND_NAME} sell ${isDeal ? 'this offer' : `${merchant} products`} or handle delivery and refunds?`,
      answer: `No. ${BRAND_NAME} (${BRAND_DOMAIN}) does not sell products directly, accept payments, ship orders, or process returns, refunds, or warranty claims. Purchases and customer support are handled directly by ${merchant}.`,
    });
  }

  // 3. Coupon code (only when relevant — skipped for finance brands with no coupon)
  if (couponCode) {
    faqs.push({
      id: 'coupon-code',
      question: `Where do I enter the coupon code ${couponCode}?`,
      answer: `During checkout with ${merchant}, paste "${couponCode}" into the promo code or coupon box and confirm the discount applies before paying. Clicking "${ctaLabel}" opens the link and also copies the code to your clipboard. Coupon rules and eligibility are set by ${merchant}.`,
    });
  } else if (isDeal) {
    faqs.push({
      id: 'coupon-code',
      question: 'Is a coupon code listed for this offer?',
      answer: `No coupon code is listed for this offer in the current feed. Click "${ctaLabel}" on this page to see whether the discount applies on eligible items and check if any minimum order, payment method, or account condition is required.`,
    });
  } else if (!isFinance) {
    faqs.push({
      id: 'coupon-code',
      question: `Is there a coupon code on this ${product.name} listing?`,
      answer: `This is a brand listing, so no single coupon code is attached to this page. Click "${ctaLabel}" to continue, or check Live Deals & Coupons on ${BRAND_NAME} with the "Coupons Only" filter turned on to see any currently listed promo codes.`,
    });
  }

  // 4. Validity date (only shown when actually present in the live listing)
  if (formattedEndDate) {
    faqs.push({
      id: 'validity',
      question: 'What is the listed end date for this offer?',
      answer: `The current listing shows an end date of ${formattedEndDate}. Because partner promotions can end earlier or change without notice based on availability and terms, confirm the offer is still active after clicking "${ctaLabel}" before paying.`,
    });
  }

  // 5. Listed regions (only shown when actually present in the live listing)
  if (regionsText) {
    faqs.push({
      id: 'regions',
      question: `Which regions is ${product.name} listed for?`,
      answer: `In the current live catalog, ${product.name} is listed for ${regionsText}. Final regional availability${isNonPhysical ? '' : ', shipping,'} or service eligibility is confirmed directly by the partner after you click "${ctaLabel}".`,
    });
  }

  // 6. Free to use & affiliate transparency
  faqs.push({
    id: 'extra-cost',
    question: `Does using ${BRAND_NAME} cost anything extra?`,
    answer: `No. Browsing ${BRAND_NAME} (${BRAND_DOMAIN}) is free and requires no account. When you click "${ctaLabel}" and complete a qualifying purchase or application, ${BRAND_NAME} may earn an affiliate commission from the partner at no extra charge from us.`,
  });

  // 7. Reporting broken/expired listings (keep total crisp at <= 6)
  if (faqs.length < 6) {
    faqs.push({
      id: 'report-issue',
      question: 'What if this link, offer, or detail is outdated?',
      answer: `Listings are pulled from a live partner catalog feed, but partners can update prices, terms, or landing pages anytime. If a link or offer does not work as expected, email ${BRAND_EMAIL} through our Contact page so we can review it.`,
    });
  }

  return faqs;
}

/**
 * Builds accurate, merchant-aware steps for ProductDetails using the listing's
 * apply/CTA button without displaying separate direct domain URLs.
 */
export function buildProductHowToSteps(
  product: Product,
  ctaLabel: string,
  isFinance: boolean
): string[] {
  const merchant = getProductMerchantLabel(product);
  const couponCode = (product.couponCode || '').trim();

  if (product.source === 'cuelinks_offer') {
    return [
      couponCode
        ? `Tap "Copy Code" above to copy coupon ${couponCode} to your clipboard.`
        : `Review the offer summary and any listed conditions on this page.`,
      `Click "${ctaLabel}" to continue to ${merchant}.`,
      couponCode
        ? `Apply ${couponCode} at checkout and verify the updated total before paying.`
        : `Check the live price, eligible items, and partner terms directly before paying.`,
    ];
  }
  if (isFinance) {
    return [
      `Review the listed details and category for ${product.name} on this page.`,
      `Click "${ctaLabel}" to continue to ${product.name}.`,
      `Verify current fees, interest rates, and eligibility directly before applying.`,
    ];
  }
  return [
    `Review the listing overview for ${product.name} on this page.`,
    `Click "${ctaLabel}" to continue to ${merchant}.`,
    `Verify live pricing, applicable promos, and partner terms directly before checking out.`,
  ];
}
