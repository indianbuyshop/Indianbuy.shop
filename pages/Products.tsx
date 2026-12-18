import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Star,
  Filter,
  Plus,
  Check,
  Scale,
  ArrowRight,
  Trophy,
  Flame,
  ThumbsUp,
  Zap,
  CreditCard,
  Search,
  ChevronRight,
  ShoppingBag,
  Tag,
  Copy,
  ExternalLink,
  Globe,
  RefreshCw,
  Ticket,
  AlertCircle,
  SlidersHorizontal,
  X,
  ArrowUpDown,
  Share2,
} from 'lucide-react';
import { toast } from 'sonner';
import ComparisonModal from '../components/ComparisonModal';
import ProductVisual, { extractDealHighlight } from '../components/ProductVisual';
import TopOffersImageSlider from '../components/TopOffersImageSlider';
import CategoryBadgeCarousel from '../components/CategoryBadgeCarousel';
import {
  CATEGORY_BY_SLUG,
  LEGACY_CATEGORY_REDIRECTS,
  CategoryMeta,
  CategoryPillar,
  toCategoryMeta,
} from '../data/categories';
import { tools } from '../data/tools';
import { Product } from '../types';
import { updatePageSeo, getSiteOrigin } from '../utils/seo';
import { copyTextToClipboard } from '../utils/clipboard';
import { shareLink } from '../utils/share';
import { getProductCtaLabel } from '../utils/cta';
import { addRecentSearch } from '../utils/searchHistory';
import {
  CuelinksCategoryMeta,
  areLiveCategoriesSynced,
  getAllCuelinksCategories,
  subscribeCuelinksCategories,
  fetchLiveApiCategories,
  INDIA_COUNTRY_ID,
  fetchCuelinksCampaigns,
  fetchCuelinksOffers,
  matchesCategoryIds,
} from '../services/cuelinksService';
import { getProductDisplaySubtitle } from '../data/faqs';

type MarketplaceTab = 'brands' | 'deals' | 'finance';
type SortOption = 'popularity' | 'latest' | 'discount' | 'alpha';

function parseDiscountScore(product: Product): number {
  const combined = `${product.name} ${product.tag || ''} ${product.description || ''}`;
  const pctMatch = combined.match(/(\d+(?:\.\d+)?)\s*%/i);
  if (pctMatch) return Number(pctMatch[1]);
  const flatMatch = combined.match(/(?:flat|save|off|rs\.?|₹)\s*(\d[\d,]*)/i);
  if (flatMatch) return Math.min(99, Math.round(Number(flatMatch[1].replace(/,/g, '')) / 100));
  return 0;
}

const Products: React.FC = () => {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialTab = (searchParams.get('tab') as MarketplaceTab) || 'brands';
  const [activeTab, setActiveTab] = useState<MarketplaceTab>(
    ['brands', 'deals', 'finance'].includes(initialTab) ? initialTab : 'brands'
  );
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(searchParams.get('q') || '');
  const [selectedPillar, setSelectedPillar] = useState<'all' | CategoryPillar>('all');
  const [indiaOnly, setIndiaOnly] = useState<boolean>(true);
  const [showingGlobalFallback, setShowingGlobalFallback] = useState<boolean>(false);
  const [couponsOnly, setCouponsOnly] = useState<boolean>(searchParams.get('coupons') === '1');
  const [discountsOnly, setDiscountsOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('popularity');
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);

  const [dynamicCategories, setDynamicCategories] = useState<CuelinksCategoryMeta[]>(() =>
    getAllCuelinksCategories()
  );
  const [categoriesReady, setCategoriesReady] = useState<boolean>(() => areLiveCategoriesSynced());

  // Live API Campaigns State
  const [campaigns, setCampaigns] = useState<Product[]>([]);
  const [campaignsPage, setCampaignsPage] = useState(1);
  const [campaignsHasMore, setCampaignsHasMore] = useState(true);
  const [loadingCampaigns, setLoadingCampaigns] = useState(false);
  const [loadingMoreCampaigns, setLoadingMoreCampaigns] = useState(false);
  const [campaignsError, setCampaignsError] = useState<string | null>(null);

  // Live API Offers State
  const [offers, setOffers] = useState<Product[]>([]);
  const [offersPage, setOffersPage] = useState(1);
  const [offersTotalCount, setOffersTotalCount] = useState<number>(0);
  const [offersHasMore, setOffersHasMore] = useState(true);
  const [loadingOffers, setLoadingOffers] = useState(false);
  const [loadingMoreOffers, setLoadingMoreOffers] = useState(false);
  const [offersError, setOffersError] = useState<string | null>(null);

  // Compare, Share & Suggestions
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [sharedPageUrl, setSharedPageUrl] = useState<boolean>(false);
  const [sharedProductId, setSharedProductId] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const campaignsReqIdRef = useRef<number>(0);
  const offersReqIdRef = useRef<number>(0);
  const manualRegionRef = useRef<boolean>(false);
  const skipNextIndiaEffectRef = useRef<boolean>(false);
  const explicitTabRef = useRef<boolean>(Boolean(searchParams.get('tab')));

  useEffect(() => {
    let active = true;
    void fetchLiveApiCategories().finally(() => {
      if (active) {
        setDynamicCategories(getAllCuelinksCategories());
        setCategoriesReady(true);
      }
    });
    const unsub = subscribeCuelinksCategories(() => {
      setDynamicCategories(getAllCuelinksCategories());
      if (areLiveCategoriesSynced()) {
        setCategoriesReady(true);
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  // Only include verified working categories returned by the live partner API
  const fullTaxonomy: CategoryMeta[] = useMemo(() => {
    return dynamicCategories.map(toCategoryMeta);
  }, [dynamicCategories]);

  const liveMatchedCategory = useMemo(() => {
    if (!categorySlug) return null;
    return fullTaxonomy.find((c) => c.slug === categorySlug) || null;
  }, [categorySlug, fullTaxonomy]);

  // Wait for live sync before redirecting so a newly activated API category is never redirected away
  const isLegacyRedirect = Boolean(
    categorySlug &&
      LEGACY_CATEGORY_REDIRECTS[categorySlug] &&
      !liveMatchedCategory &&
      (categoriesReady || !CATEGORY_BY_SLUG.has(categorySlug))
  );

  // Redirect old removed non-API or inactive sub-category URLs cleanly to a working live category
  useEffect(() => {
    if (!categorySlug || !isLegacyRedirect || !categoriesReady) return;
    const redirectTarget = LEGACY_CATEGORY_REDIRECTS[categorySlug];
    if (redirectTarget) {
      navigate(redirectTarget, { replace: true });
    }
  }, [categorySlug, isLegacyRedirect, categoriesReady, navigate]);

  const activeCategoryMeta = useMemo(() => {
    if (!categorySlug || isLegacyRedirect) return null;
    if (liveMatchedCategory) return liveMatchedCategory;
    // Before initial live sync finishes, allow known metadata only to avoid blocking initial prefetch
    return categoriesReady ? null : CATEGORY_BY_SLUG.get(categorySlug) || null;
  }, [categorySlug, isLegacyRedirect, liveMatchedCategory, categoriesReady]);

  // Derive category IDs synchronously so initial fetch & slider never run unfiltered
  const activeCategoryIds = useMemo<number[]>(() => {
    if (!activeCategoryMeta) return [];
    return activeCategoryMeta.cuelinksCategoryIds.length > 0
      ? activeCategoryMeta.cuelinksCategoryIds
      : [activeCategoryMeta.apiId];
  }, [activeCategoryMeta]);

  const activeCategoryIdsKey = activeCategoryIds.join(',');
  const selectedCategoryId = activeCategoryIds[0] ?? null;
  const isWaitingForCategory = Boolean(
    categorySlug &&
      !categoriesReady &&
      ((isLegacyRedirect && Boolean(LEGACY_CATEGORY_REDIRECTS[categorySlug])) || (!isLegacyRedirect && !activeCategoryMeta))
  );
  const isUnknownCategory = Boolean(categorySlug && !isLegacyRedirect && !activeCategoryMeta && categoriesReady);

  // Sync URL params -> state
  useEffect(() => {
    const tabParam = searchParams.get('tab') as MarketplaceTab | null;
    if (tabParam && ['brands', 'deals', 'finance'].includes(tabParam)) {
      explicitTabRef.current = true;
      setActiveTab(tabParam);
    } else if (!tabParam) {
      explicitTabRef.current = false;
      setActiveTab('brands');
    }
    const query = searchParams.get('q');
    setSearchQuery(query || '');
    setDebouncedQuery((query || '').trim());
    setCouponsOnly(searchParams.get('coupons') === '1');
  }, [searchParams]);

  // Reset per-category state & align sidebar pillar when switching categories
  useEffect(() => {
    manualRegionRef.current = false;
    skipNextIndiaEffectRef.current = false;
    setShowingGlobalFallback(false);
    setIndiaOnly(true);
    if (!explicitTabRef.current) {
      setActiveTab('brands');
    }
    setCampaigns([]);
    setOffers([]);
    setCampaignsError(null);
    setOffersError(null);
    if (activeCategoryMeta) {
      setSelectedPillar(activeCategoryMeta.pillar);
    }
  }, [categorySlug, activeCategoryMeta?.slug]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  // Dynamic SEO Meta & CollectionPage Schema
  useEffect(() => {
    const origin = getSiteOrigin();
    const catName =
      activeCategoryMeta?.name ||
      (selectedCategoryId ? dynamicCategories.find((c) => c.id === selectedCategoryId)?.name : null);

    const title =
      activeTab === 'deals'
        ? `${catName ? `${catName} ` : ''}Deals & Coupons | IndianBuy`
        : activeTab === 'finance'
          ? 'Credit Cards, Demat & Finance Offers | IndianBuy'
          : `${catName ? `${catName} Offers & Brands` : 'All Partner Brands & Deals'} | IndianBuy`;

    const description =
      activeCategoryMeta?.description ||
      (activeTab === 'deals'
        ? 'Claim verified daily promo codes, discounts, and live deals across India’s top online stores on IndianBuy.'
        : activeTab === 'finance'
          ? 'Compare credit cards, Demat accounts, personal loans, savings accounts, and mutual fund apps on IndianBuy.'
          : 'Browse 1,400+ verified partner brands, AI tools, software discounts, and financial offers on IndianBuy.');

    const canonicalPath = categorySlug ? `/products/${categorySlug}` : '/products';
    const breadcrumbs: Array<Record<string, unknown>> = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${origin}/products` },
    ];
    if (catName && categorySlug) {
      breadcrumbs.push({
        '@type': 'ListItem',
        position: 3,
        name: catName,
        item: `${origin}/products/${categorySlug}`,
      });
    }

    const listedProducts = (activeTab === 'deals' ? offers : campaigns).slice(0, 20);
    const jsonLdItems: Array<Record<string, unknown>> = [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: title,
        description,
        url: `${origin}${canonicalPath}`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs,
      },
    ];
    if (listedProducts.length > 0 && !debouncedQuery) {
      jsonLdItems.push({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: title,
        numberOfItems: listedProducts.length,
        itemListElement: listedProducts.map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: p.name,
          url: `${origin}/product/${p.slug}`,
        })),
      });
    }

    updatePageSeo({
      title,
      description,
      canonicalPath,
      keywords:
        activeCategoryMeta?.keywords
          ? `${activeCategoryMeta.keywords}, IndianBuy`
          : `${catName || 'top brands'}, IndianBuy marketplace, verified coupons`,
      ogType: 'website',
      noIndex: Boolean(debouncedQuery),
      followOnNoIndex: true,
      jsonLd: jsonLdItems,
    });
  }, [categorySlug, activeTab, selectedCategoryId, activeCategoryMeta, dynamicCategories, debouncedQuery, campaigns, offers]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [categorySlug, activeTab]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadCampaigns = useCallback(
    async (pageNum: number, append: boolean, overrideIndiaOnly?: boolean) => {
      if (isLegacyRedirect || isWaitingForCategory || isUnknownCategory) {
        if (!append) {
          setCampaigns([]);
          setLoadingCampaigns(false);
        }
        return;
      }

      const reqId = ++campaignsReqIdRef.current;
      const useIndia = overrideIndiaOnly ?? indiaOnly;

      if (append) {
        setLoadingMoreCampaigns(true);
      } else {
        setCampaigns([]);
        setLoadingCampaigns(true);
      }
      setCampaignsError(null);

      try {
        const categoriesParam =
          activeCategoryIds.length > 0
            ? activeCategoryIds
            : activeTab === 'finance'
              ? [5, 20]
              : undefined;

        let res = await fetchCuelinksCampaigns({
          page: pageNum,
          perPage: 36,
          searchTerm: debouncedQuery || undefined,
          categories: categoriesParam,
          countryId: useIndia ? INDIA_COUNTRY_ID : undefined,
        });

        if (reqId !== campaignsReqIdRef.current) return;

        // If a category has 0 India-only brands (e.g. Pets), check global brands in the EXACT same category
        if (
          !append &&
          pageNum === 1 &&
          res.products.length === 0 &&
          useIndia &&
          categoriesParam &&
          categoriesParam.length > 0 &&
          !debouncedQuery &&
          !manualRegionRef.current
        ) {
          const globalRes = await fetchCuelinksCampaigns({
            page: 1,
            perPage: 36,
            categories: categoriesParam,
          });
          if (reqId !== campaignsReqIdRef.current) return;

          if (globalRes.products.length > 0) {
            res = globalRes;
            setShowingGlobalFallback(true);
            skipNextIndiaEffectRef.current = true;
            setIndiaOnly(false);
          } else if (
            activeTab === 'brands' &&
            activeCategoryMeta &&
            !explicitTabRef.current
          ) {
            // If this category only has Live Deals (e.g. Mobiles), automatically open its Deals tab
            const offersCheck = await fetchCuelinksOffers({
              page: 1,
              perPage: 1,
              categories: categoriesParam,
            }).catch(() => ({ products: [], totalCount: 0 }));
            if (reqId !== campaignsReqIdRef.current) return;
            if (offersCheck.totalCount > 0 || offersCheck.products.length > 0) {
              setLoadingCampaigns(false);
              setActiveTab('deals');
              return;
            }
          }
        }

        setCampaigns((prev) => {
          const strictItems = res.products.filter((p) => matchesCategoryIds(p, categoriesParam));
          if (!append) return strictItems;
          const seen = new Set(prev.map((p) => p.id));
          const unique = strictItems.filter((p) => !seen.has(p.id));
          return [...prev, ...unique];
        });
        setCampaignsPage(pageNum);
        setCampaignsHasMore(res.hasMore);
      } catch (err) {
        if (reqId !== campaignsReqIdRef.current) return;
        setCampaignsError(err instanceof Error ? err.message : 'Unable to load products right now');
      } finally {
        if (reqId === campaignsReqIdRef.current) {
          setLoadingCampaigns(false);
          setLoadingMoreCampaigns(false);
        }
      }
    },
    [
      activeTab,
      activeCategoryIdsKey,
      activeCategoryMeta?.slug,
      debouncedQuery,
      indiaOnly,
      isLegacyRedirect,
      isWaitingForCategory,
      isUnknownCategory,
    ]
  );

  const loadOffers = useCallback(
    async (pageNum: number, append: boolean) => {
      if (isLegacyRedirect || isWaitingForCategory || isUnknownCategory) {
        if (!append) {
          setOffers([]);
          setLoadingOffers(false);
        }
        return;
      }

      const reqId = ++offersReqIdRef.current;

      if (append) {
        setLoadingMoreOffers(true);
      } else {
        setOffers([]);
        setLoadingOffers(true);
      }
      setOffersError(null);

      try {
        const categoriesParam = activeCategoryIds.length > 0 ? activeCategoryIds : undefined;

        const res = await fetchCuelinksOffers({
          page: pageNum,
          perPage: 36,
          categories: categoriesParam,
        });

        if (reqId !== offersReqIdRef.current) return;

        setOffers((prev) => {
          const strictItems = res.products.filter((p) => matchesCategoryIds(p, categoriesParam));
          if (!append) return strictItems;
          const seen = new Set(prev.map((p) => p.id));
          const unique = strictItems.filter((p) => !seen.has(p.id));
          return [...prev, ...unique];
        });
        setOffersPage(pageNum);
        setOffersTotalCount(res.totalCount);
        setOffersHasMore(res.hasMore);
      } catch (err) {
        if (reqId !== offersReqIdRef.current) return;
        setOffersError(err instanceof Error ? err.message : 'Unable to load live offers right now');
      } finally {
        if (reqId === offersReqIdRef.current) {
          setLoadingOffers(false);
          setLoadingMoreOffers(false);
        }
      }
    },
    [activeCategoryIdsKey, isLegacyRedirect, isWaitingForCategory, isUnknownCategory]
  );

  useEffect(() => {
    if (skipNextIndiaEffectRef.current) {
      skipNextIndiaEffectRef.current = false;
      return;
    }
    if (activeTab === 'brands' || activeTab === 'finance') {
      void loadCampaigns(1, false);
    }
  }, [activeTab, loadCampaigns]);

  useEffect(() => {
    if (activeTab === 'deals') {
      void loadOffers(1, false);
    }
  }, [activeTab, loadOffers]);

  // Fetch only the overall offers total_count for the all-products header without mutating offers[]
  useEffect(() => {
    if (categorySlug || offersTotalCount > 0) return;
    let cancelled = false;
    fetchCuelinksOffers({ page: 1, perPage: 1 })
      .then((res) => {
        if (!cancelled && res.totalCount > 0) {
          setOffersTotalCount(res.totalCount);
        }
      })
      .catch(() => {
        // Silent count prefetch
      });
    return () => {
      cancelled = true;
    };
  }, [categorySlug, offersTotalCount]);

  const effectiveFilterCategoryIds = useMemo<number[] | undefined>(() => {
    if (activeCategoryIds.length > 0) return activeCategoryIds;
    if (activeTab === 'finance') return [5, 20];
    return undefined;
  }, [activeCategoryIds, activeTab]);

  const filteredOffers = useMemo(() => {
    return offers.filter((offer) => {
      if (!matchesCategoryIds(offer, effectiveFilterCategoryIds)) return false;
      if (couponsOnly && !offer.couponCode) return false;
      if (discountsOnly && parseDiscountScore(offer) <= 0) return false;
      if (!debouncedQuery) return true;
      const text = `${offer.name} ${offer.provider} ${offer.tag || ''} ${offer.couponCode || ''} ${offer.features.join(' ')}`.toLowerCase();
      return debouncedQuery
        .toLowerCase()
        .split(' ')
        .filter(Boolean)
        .every((t) => text.includes(t));
    });
  }, [offers, effectiveFilterCategoryIds, couponsOnly, discountsOnly, debouncedQuery]);

  const displayedProducts: Product[] = useMemo(() => {
    if (isUnknownCategory) return [];
    const base =
      activeTab === 'deals'
        ? filteredOffers
        : campaigns.filter((c) => matchesCategoryIds(c, effectiveFilterCategoryIds));

    const filteredByDiscount = discountsOnly
      ? base.filter((p) => parseDiscountScore(p) > 0)
      : base;

    const arr = [...filteredByDiscount];
    if (sortBy === 'discount') {
      arr.sort((a, b) => parseDiscountScore(b) - parseDiscountScore(a));
    } else if (sortBy === 'alpha') {
      arr.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'latest') {
      arr.sort((a, b) => (b.cuelinksId || 0) - (a.cuelinksId || 0));
    } else {
      arr.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    return arr;
  }, [isUnknownCategory, activeTab, filteredOffers, campaigns, effectiveFilterCategoryIds, discountsOnly, sortBy]);

  const allLoadedProducts = [...campaigns, ...offers];

  const handleTabSwitch = (tab: MarketplaceTab) => {
    explicitTabRef.current = true;
    // Switching to Finance & Cards from a non-finance category opens the main Finance marketplace
    if (tab === 'finance' && activeCategoryMeta && activeCategoryMeta.pillar !== 'finance') {
      setActiveTab('finance');
      setSelectedPillar('finance');
      navigate('/products?tab=finance');
      return;
    }
    // Switching to Live Deals from a category with 0 offers (e.g. Credit Card) opens all live deals
    if (tab === 'deals' && activeCategoryMeta && (activeCategoryMeta.offersCount ?? 0) === 0 && categoriesReady) {
      setActiveTab('deals');
      setSelectedPillar('all');
      navigate('/products?tab=deals');
      return;
    }
    // Switching to All Brands from a category with 0 brands (e.g. Mobiles) opens all live brands
    if (tab === 'brands' && activeCategoryMeta && categoriesReady) {
      const brandCount = indiaOnly
        ? (activeCategoryMeta.indiaCampaignsCount ?? activeCategoryMeta.campaignsCount ?? 0)
        : (activeCategoryMeta.campaignsCount ?? 0);
      if (brandCount === 0) {
        setActiveTab('brands');
        setSelectedPillar('all');
        setCouponsOnly(false);
        navigate('/products?tab=brands');
        return;
      }
    }
    if (tab === 'finance') {
      setSelectedPillar('finance');
    } else if (selectedPillar === 'finance' && !activeCategoryMeta) {
      setSelectedPillar('all');
    }
    setActiveTab(tab);
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    if (tab !== 'deals') {
      next.delete('coupons');
      setCouponsOnly(false);
    }
    setSearchParams(next, { replace: true });
  };

  const handleSelectCategorySlug = (slug: string | null) => {
    setMobileFilterOpen(false);
    if (!slug) {
      const suffix = activeTab === 'deals' && couponsOnly ? '?tab=deals&coupons=1' : `?tab=${activeTab}`;
      navigate(`/products${suffix}`);
      return;
    }

    const chosen = fullTaxonomy.find((c) => c.slug === slug);
    let nextTab: MarketplaceTab = activeTab;
    if (chosen) {
      const indiaBrands = chosen.indiaCampaignsCount ?? chosen.campaignsCount ?? 0;
      const allBrands = chosen.campaignsCount ?? 0;
      const offersCnt = chosen.offersCount ?? 0;
      if (chosen.pillar !== 'finance' && nextTab === 'finance') {
        nextTab = indiaBrands > 0 || allBrands > 0 ? 'brands' : 'deals';
      }
      if (nextTab === 'brands' && indiaBrands === 0 && allBrands === 0 && offersCnt > 0) {
        nextTab = 'deals';
      } else if (nextTab === 'deals' && offersCnt === 0 && (indiaBrands > 0 || allBrands > 0)) {
        nextTab = 'brands';
      }
    }
    if (nextTab !== activeTab) {
      setActiveTab(nextTab);
    }
    const couponSuffix = nextTab === 'deals' && couponsOnly ? '&coupons=1' : '';
    navigate(`/products/${slug}?tab=${nextTab}${couponSuffix}`);
  };

  const toggleCompare = (id: string) => {
    if (selectedForCompare.includes(id)) {
      setSelectedForCompare((prev) => prev.filter((item) => item !== id));
    } else {
      if (selectedForCompare.length >= 3) {
        toast.error('You can compare up to 3 products at a time.');
        return;
      }
      setSelectedForCompare((prev) => [...prev, id]);
    }
  };

  const getSelectedProducts = () => {
    const unique = new Map<string, Product>();
    for (const p of allLoadedProducts) {
      if (selectedForCompare.includes(p.id) && !unique.has(p.id)) {
        unique.set(p.id, p);
      }
    }
    return Array.from(unique.values());
  };

  const handleOpenComparePage = () => {
    const chosen = getSelectedProducts();
    try {
      sessionStorage.setItem('indianbuy_compare_products', JSON.stringify(chosen));
    } catch {
      // Ignore storage error
    }
    navigate('/compare', { state: { products: chosen } });
  };

  const currentShareUrl = useMemo(() => {
    const origin = getSiteOrigin();
    if (categorySlug && !isLegacyRedirect) {
      return `${origin}/products/${categorySlug}${activeTab === 'deals' ? '?tab=deals' : ''}`;
    }
    if (activeTab === 'deals') {
      return `${origin}/products?tab=deals${couponsOnly ? '&coupons=1' : ''}`;
    }
    if (activeTab === 'finance') {
      return `${origin}/products?tab=finance`;
    }
    return `${origin}/products`;
  }, [categorySlug, isLegacyRedirect, activeTab, couponsOnly]);

  const handleSharePage = async () => {
    const title = activeCategoryMeta
      ? `${activeCategoryMeta.name} Deals & Brands | IndianBuy`
      : 'All Brands, Deals & Financial Products | IndianBuy';
    const text = activeCategoryMeta
      ? activeCategoryMeta.description
      : 'Explore verified brands, daily coupons, and live deals on IndianBuy.';
    const outcome = await shareLink({ title, text, url: currentShareUrl });
    if (outcome === 'cancelled') return;
    if (outcome === 'shared' || outcome === 'copied') {
      setSharedPageUrl(true);
      if (outcome === 'copied') {
        toast.success('Link copied to share!');
      }
      window.setTimeout(() => setSharedPageUrl(false), 2000);
    } else {
      toast.error('Unable to share this page right now.');
    }
  };

  const handleShareProduct = async (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${getSiteOrigin()}/product/${product.slug}`;
    const outcome = await shareLink({
      title: `${product.name} | IndianBuy`,
      text: product.description || `Check out ${product.name} on IndianBuy`,
      url,
    });
    if (outcome === 'cancelled') return;
    if (outcome === 'shared' || outcome === 'copied') {
      setSharedProductId(product.id);
      if (outcome === 'copied') {
        toast.success('Link copied to share!');
      }
      window.setTimeout(() => setSharedProductId((prev) => (prev === product.id ? null : prev)), 2000);
    } else {
      toast.error('Unable to share right now.');
    }
  };

  const handleCopyCoupon = async (e: React.MouseEvent, code: string, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = await copyTextToClipboard(code);
    if (ok) {
      setCopiedCodeId(id);
      toast.success(`Coupon code "${code}" copied!`);
      window.setTimeout(() => setCopiedCodeId(null), 2000);
    } else {
      toast.error('Could not copy coupon code.');
    }
  };

  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const term = searchQuery.toLowerCase();
    const matchedProducts = displayedProducts.slice(0, 4).map((p) => ({
      ...p,
      searchType: 'product' as const,
    }));
    const matchedTools = tools
      .filter((t) => t.name.toLowerCase().includes(term) || t.category.toLowerCase().includes(term))
      .slice(0, 2)
      .map((t) => ({ ...t, searchType: 'tool' as const }));

    return [...matchedProducts, ...matchedTools];
  }, [searchQuery, displayedProducts]);

  const getTagStyle = (tag: string) => {
    const lowerTag = tag.toLowerCase();
    if (lowerTag.includes('code:'))
      return {
        bg: 'bg-gradient-to-r from-amber-300 to-orange-400',
        text: 'text-slate-950',
        icon: <Ticket size={12} className="text-slate-950" />,
      };
    if (lowerTag.includes('best') || lowerTag.includes('credit'))
      return {
        bg: 'bg-gradient-to-r from-amber-200 to-yellow-400',
        text: 'text-amber-950',
        icon: <Trophy size={12} className="text-amber-900" fill="currentColor" />,
      };
    if (lowerTag.includes('popular') || lowerTag.includes('fashion') || lowerTag.includes('deal'))
      return {
        bg: 'bg-gradient-to-r from-rose-200 to-pink-400',
        text: 'text-rose-950',
        icon: <Flame size={12} className="text-rose-900" fill="currentColor" />,
      };
    if (lowerTag.includes('free') || lowerTag.includes('finance'))
      return {
        bg: 'bg-gradient-to-r from-emerald-200 to-teal-400',
        text: 'text-emerald-950',
        icon: <Zap size={12} className="text-emerald-900" fill="currentColor" />,
      };
    return {
      bg: 'bg-gradient-to-r from-violet-200 to-indigo-300',
      text: 'text-violet-950',
      icon: <ThumbsUp size={12} className="text-violet-900" fill="currentColor" />,
    };
  };

  const getModeCategoryCount = useCallback(
    (cat: CategoryMeta): number => {
      if (activeTab === 'deals') {
        return couponsOnly ? (cat.couponsCount ?? 0) : (cat.offersCount ?? 0);
      }
      if (activeTab === 'finance') {
        if (cat.pillar !== 'finance') return 0;
        return indiaOnly ? (cat.indiaCampaignsCount ?? 0) : (cat.campaignsCount ?? 0);
      }
      return indiaOnly ? (cat.indiaCampaignsCount ?? 0) : (cat.campaignsCount ?? 0);
    },
    [activeTab, couponsOnly, indiaOnly]
  );

  // Only list categories that actually have live working items in the active tab & filter
  const modeCategories = useMemo(() => {
    const filtered = fullTaxonomy.filter((cat) => getModeCategoryCount(cat) > 0);
    return filtered;
  }, [fullTaxonomy, getModeCategoryCount]);

  const availablePillars = useMemo(() => {
    const allPillars: Array<{ id: 'all' | CategoryPillar; label: string }> = [
      { id: 'all', label: 'All' },
      { id: 'finance', label: 'Finance' },
      { id: 'shopping', label: 'Shopping' },
      { id: 'ai-digital', label: 'AI & SaaS' },
    ];
    return allPillars.filter(
      (p) => p.id === 'all' || modeCategories.some((c) => c.pillar === p.id)
    );
  }, [modeCategories]);

  const effectivePillar: 'all' | CategoryPillar = availablePillars.some((p) => p.id === selectedPillar)
    ? selectedPillar
    : 'all';

  const sidebarCategories = modeCategories.filter(
    (c) => effectivePillar === 'all' || c.pillar === effectivePillar
  );

  const isLoading = isWaitingForCategory || (activeTab === 'deals' ? loadingOffers : loadingCampaigns);
  const activeError = activeTab === 'deals' ? offersError : campaignsError;

  const FilterPanelContent = () => (
    <div className="space-y-5">
      {/* Quick Toggles */}
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2.5">
          Catalog Filters
        </p>
        <div className="space-y-2">
          <button
            onClick={() => {
              manualRegionRef.current = true;
              setShowingGlobalFallback(false);
              setIndiaOnly((p) => !p);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
              indiaOnly
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <span className="flex items-center gap-2">
              <Globe size={14} /> Region
            </span>
            <span>{indiaOnly ? 'India Only' : 'Global'}</span>
          </button>

          <button
            onClick={() => {
              const nextVal = !couponsOnly;
              setCouponsOnly(nextVal);
              if (nextVal) {
                if (activeCategoryMeta && (activeCategoryMeta.couponsCount ?? 0) === 0 && categoriesReady) {
                  setActiveTab('deals');
                  setSelectedPillar('all');
                  navigate('/products?tab=deals&coupons=1');
                  return;
                }
                const next = new URLSearchParams(searchParams);
                next.set('tab', 'deals');
                next.set('coupons', '1');
                setActiveTab('deals');
                setSearchParams(next, { replace: true });
              } else {
                const next = new URLSearchParams(searchParams);
                next.delete('coupons');
                setSearchParams(next, { replace: true });
              }
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
              couponsOnly
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <span className="flex items-center gap-2">
              <Ticket size={14} /> Coupons Only
            </span>
            <span>{couponsOnly ? 'ON' : 'OFF'}</span>
          </button>

          <button
            onClick={() => setDiscountsOnly((p) => !p)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
              discountsOnly
                ? 'bg-violet-50 border-violet-300 text-violet-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <span className="flex items-center gap-2">
              <Tag size={14} /> Highlighted Discounts
            </span>
            <span>{discountsOnly ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Category Pillar Tabs */}
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
          Department ({modeCategories.length})
        </p>
        {availablePillars.length > 2 && (
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            {availablePillars.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPillar(p.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                  effectivePillar === p.id
                    ? 'bg-[#090D1A] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        )}

        <div className="max-h-72 overflow-y-auto pr-1 space-y-1">
          <button
            onClick={() => handleSelectCategorySlug(null)}
            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
              !categorySlug
                ? 'bg-violet-600 text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            All Categories
          </button>
          {sidebarCategories.map((cat) => {
            const active = categorySlug === cat.slug;
            const badgeCount = getModeCategoryCount(cat);
            return (
              <button
                key={cat.slug}
                onClick={() => handleSelectCategorySlug(active ? null : cat.slug)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-violet-600 text-white font-bold'
                    : 'text-slate-700 hover:bg-violet-50 hover:text-violet-700'
                }`}
              >
                <span className="truncate">{cat.name}</span>
                <span className="flex items-center gap-1.5 shrink-0">
                  {badgeCount > 0 && (
                    <span
                      className={`text-[10px] font-bold tabular-nums px-1.5 py-0.5 rounded-md ${
                        active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {badgeCount}
                    </span>
                  )}
                  {active && <Check size={13} className="shrink-0" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-slate-900 font-sans">
      {/* Dark Fintech Hero + Search + Top 5 Offers Product-Image Slider */}
      <section className="relative z-20 bg-[#090D1A] text-white py-5 border-b border-white/10">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -right-16 w-72 h-72 bg-violet-600/20 rounded-full blur-[90px]" />
        </div>
        <div className="max-w-7xl mx-auto px-4 relative z-10 space-y-4">
          <div className="relative z-30 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-snug">
                  {activeCategoryMeta
                    ? activeCategoryMeta.name
                    : isUnknownCategory
                      ? 'Category Not Found'
                      : 'All Brands, Deals & Financial Products'}
                </h1>
              </div>
              <p className="text-slate-300 text-xs sm:text-sm line-clamp-1">
                {activeCategoryMeta
                  ? activeCategoryMeta.description
                  : `Live verified partner brands · ${offersTotalCount > 0 ? `${offersTotalCount.toLocaleString()} live deals · ` : ''}${fullTaxonomy.length > 0 ? `${fullTaxonomy.length} working categories` : 'verified live categories'}`}
              </p>
              {!isUnknownCategory && (
                <button
                  type="button"
                  onClick={handleSharePage}
                  title={activeCategoryMeta ? `Share ${activeCategoryMeta.name}` : 'Share this page'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold text-xs transition-colors ${
                    sharedPageUrl
                      ? 'bg-emerald-400 border-emerald-300 text-slate-950'
                      : 'bg-white/10 hover:bg-violet-600 text-white border-white/15'
                  }`}
                >
                  {sharedPageUrl ? (
                    <>
                      <Check size={13} /> Shared
                    </>
                  ) : (
                    <>
                      <Share2 size={13} /> Share
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Search Bar */}
            <div className="w-full lg:w-[440px] shrink-0 relative" ref={searchRef}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = searchQuery.trim();
                  if (trimmed) {
                    addRecentSearch(trimmed);
                  }
                  setShowSuggestions(false);
                  setDebouncedQuery(trimmed);
                  const next = new URLSearchParams(searchParams);
                  if (trimmed) next.set('q', trimmed);
                  else next.delete('q');
                  setSearchParams(next, { replace: true });
                }}
                className="relative z-20"
              >
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Search className="text-slate-400" size={16} />
                </div>
                <input
                  type="text"
                  placeholder="Search brands, offers, AI tools, or cards..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  className="w-full pl-9 pr-20 py-2.5 rounded-xl bg-white shadow-lg border-0 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 text-xs sm:text-sm"
                />
                <div className="absolute inset-y-1 right-1">
                  <button
                    type="submit"
                    className="h-full px-3.5 bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white rounded-lg font-bold transition-colors flex items-center justify-center text-xs whitespace-nowrap"
                  >
                    <span className="hidden sm:inline">Search</span>
                    <Search className="sm:hidden" size={15} />
                  </button>
                </div>
              </form>

              {showSuggestions && searchQuery.length > 0 && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50">
                  <div className="py-1.5">
                    <ul>
                      {suggestions.map((item: any) => (
                        <li key={item.id}>
                          <button
                            onClick={() => {
                              setShowSuggestions(false);
                              if (item.searchType === 'tool') {
                                navigate(item.link);
                              } else {
                                if (typeof item.name === 'string' && item.name.trim()) {
                                  addRecentSearch(item.name);
                                }
                                setSearchQuery(item.name);
                                setDebouncedQuery(item.name);
                              }
                            }}
                            className="w-full text-left px-4 py-2.5 hover:bg-violet-50 flex items-center gap-3 transition-colors"
                          >
                            <ShoppingBag size={14} className="text-violet-600 shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {item.searchType === 'product' ? getProductDisplaySubtitle(item) : item.description}
                              </p>
                            </div>
                            <ChevronRight size={15} className="text-slate-300" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Top Horizontal Scrolling Category Badge Carousel (strictly working categories for active tab/filter) */}
          <div className="border-t border-white/10 pt-3">
            <CategoryBadgeCarousel
              categories={modeCategories}
              activeSlug={categorySlug}
              loading={!categoriesReady && dynamicCategories.length === 0}
              getCount={getModeCategoryCount}
              onSelect={handleSelectCategorySlug}
            />
          </div>

          {/* Dedicated Top 5 Offers Product-Image Slider (strictly scoped to current category) */}
          <TopOffersImageSlider
            selectedCategoryId={selectedCategoryId}
            categoryIds={activeCategoryIds}
            activeTab={activeTab}
            ready={!categorySlug || Boolean(activeCategoryMeta)}
          />
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 pt-5 pb-20">
        {/* Primary 3 Mode Tabs + Mobile Filter Button + Sort Dropdown */}
        <div className="bg-white rounded-3xl p-2 sm:p-3 shadow-sm border border-slate-200/80 mb-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="grid grid-cols-3 gap-2 flex-1">
            <button
              onClick={() => handleTabSwitch('brands')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 sm:px-5 rounded-2xl font-bold text-xs sm:text-sm transition-all ${
                activeTab === 'brands'
                  ? 'bg-[#090D1A] text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <ShoppingBag size={15} />
              <span>All Brands</span>
            </button>

            <button
              onClick={() => handleTabSwitch('deals')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 sm:px-5 rounded-2xl font-bold text-xs sm:text-sm transition-all ${
                activeTab === 'deals'
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Tag size={15} />
              <span>Live Deals &amp; Coupons</span>
            </button>

            <button
              onClick={() => handleTabSwitch('finance')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 sm:px-5 rounded-2xl font-bold text-xs sm:text-sm transition-all ${
                activeTab === 'finance'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <CreditCard size={15} />
              <span>Finance &amp; Cards</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 justify-between lg:justify-end px-1">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-50 text-violet-700 border border-violet-200 text-xs font-bold"
            >
              <SlidersHorizontal size={14} /> Filters
            </button>

            <div className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700">
              <ArrowUpDown size={13} className="text-violet-600" />
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="popularity">Sort: Popularity</option>
                <option value="latest">Sort: Latest</option>
                <option value="discount">Sort: Highest Discount</option>
                <option value="alpha">Sort: Name (A–Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main 2-Column Layout: Desktop Sidebar + Marketplace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Filtering Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-3xl border border-slate-200/80 p-5 sticky top-24 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <h2 className="text-sm font-extrabold text-slate-950 flex items-center gap-2">
                <Filter size={15} className="text-violet-600" /> Smart Filters
              </h2>
              {(categorySlug || couponsOnly || discountsOnly || debouncedQuery) && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setDebouncedQuery('');
                    setCouponsOnly(false);
                    setDiscountsOnly(false);
                    setSelectedPillar('all');
                    handleSelectCategorySlug(null);
                  }}
                  className="text-[11px] font-bold text-violet-600 hover:underline"
                >
                  Reset
                </button>
              )}
            </div>
            <FilterPanelContent />
          </aside>

          {/* Main Grid Column */}
          <div className="lg:col-span-9 space-y-5">
            {/* Summary & Sync Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200/70 shadow-xs">
              <div>
                <p className="text-slate-900 font-extrabold text-sm sm:text-base">
                  {activeCategoryMeta
                    ? activeCategoryMeta.name
                    : activeTab === 'deals'
                      ? 'Live Deals & Coupons'
                      : activeTab === 'finance'
                        ? 'Credit Cards, Demat & Loans'
                        : 'All Partner Brands'}
                </p>
                <p className="text-xs text-slate-500">
                  {isLoading
                    ? `Loading offers${activeCategoryMeta ? ` in ${activeCategoryMeta.name}` : ''}...`
                    : `${displayedProducts.length} ${displayedProducts.length === 1 ? 'offer' : 'offers'}${activeCategoryMeta ? ` in ${activeCategoryMeta.name}` : ''}${showingGlobalFallback && activeTab !== 'deals' ? ' (global)' : ''}${debouncedQuery ? ` matching "${debouncedQuery}"` : ''}`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!isUnknownCategory && (
                  <button
                    type="button"
                    onClick={handleSharePage}
                    className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors ${
                      sharedPageUrl
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-white hover:bg-violet-50 border-slate-200 text-slate-700 hover:text-violet-700'
                    }`}
                  >
                    {sharedPageUrl ? (
                      <>
                        <Check size={13} /> Shared
                      </>
                    ) : (
                      <>
                        <Share2 size={13} /> Share
                      </>
                    )}
                  </button>
                )}
                <button
                  onClick={() => (activeTab === 'deals' ? loadOffers(1, false) : loadCampaigns(1, false))}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5"
                >
                  <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} /> Refresh
                </button>
                {selectedForCompare.length > 0 && (
                  <button
                    onClick={() => setIsCompareModalOpen(true)}
                    className="bg-violet-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-violet-500 flex items-center gap-1.5 shadow-sm"
                  >
                    <Scale size={14} /> Compare ({selectedForCompare.length})
                  </button>
                )}
              </div>
            </div>

            {activeError && (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className="text-rose-600 shrink-0" size={18} />
                  <p className="text-xs sm:text-sm font-medium text-rose-900">{activeError}</p>
                </div>
                <button
                  onClick={() => (activeTab === 'deals' ? loadOffers(1, false) : loadCampaigns(1, false))}
                  className="px-3.5 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold"
                >
                  Retry
                </button>
              </div>
            )}

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs animate-pulse h-60"
                  />
                ))}
              </div>
            ) : displayedProducts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                  {displayedProducts.map((product) => {
                    const isSelected = selectedForCompare.includes(product.id);
                    const tagStyle = product.tag ? getTagStyle(product.tag) : null;
                    const discountText = extractDealHighlight(product.name);

                    return (
                      <div
                        key={product.id}
                        className={`group bg-white rounded-2xl border transition-all duration-300 flex flex-col relative overflow-hidden hover:-translate-y-0.5 ${
                          isSelected
                            ? 'border-violet-600 ring-2 ring-violet-500/20 shadow-md'
                            : 'border-slate-200/80 shadow-xs hover:shadow-lg hover:border-violet-300'
                        }`}
                      >
                        <Link to={`/product/${product.slug}`} state={{ product }} className="block">
                          <ProductVisual
                            product={product}
                            variant="compact"
                            className="h-28 sm:h-32"
                            topLeft={
                              product.tag && tagStyle ? (
                                <span
                                  className={`${tagStyle.bg} ${tagStyle.text} text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shadow-sm inline-flex items-center gap-1 max-w-full truncate`}
                                >
                                  {tagStyle.icon}
                                  <span className="truncate">{product.tag}</span>
                                </span>
                              ) : null
                            }
                            topRight={
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  toggleCompare(product.id);
                                }}
                                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all shadow-sm border border-slate-200/40 shrink-0 ${
                                  isSelected
                                    ? 'bg-violet-600 text-white scale-105'
                                    : 'bg-[#090D1A]/85 text-white hover:bg-violet-600'
                                }`}
                                title="Compare"
                              >
                                {isSelected ? <Check size={12} strokeWidth={3} /> : <Plus size={14} />}
                              </button>
                            }
                            bottomLeft={
                              product.source === 'cuelinks_offer' ? (
                                <span className="inline-block text-[9px] font-black bg-[#090D1A]/80 backdrop-blur-md px-2 py-0.5 rounded-full text-white border border-white/20 uppercase tracking-wider truncate max-w-full">
                                  {getProductDisplaySubtitle(product)}
                                </span>
                              ) : null
                            }
                            bottomRight={
                              discountText ? (
                                <span className="inline-block text-[8.5px] font-black bg-emerald-400 text-slate-950 px-1.5 py-0.5 rounded-full uppercase">
                                  {discountText}
                                </span>
                              ) : (
                                <span className="inline-block text-[8.5px] font-bold bg-emerald-600 text-white px-1.5 py-0.5 rounded-full uppercase">
                                  Verified
                                </span>
                              )
                            }
                          />
                        </Link>

                        <div className="p-3 sm:p-3.5 flex-1 flex flex-col bg-white text-slate-900">
                          <div className="mb-1.5">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="flex items-center gap-1 text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded text-[10px] font-bold border border-amber-200">
                                <Star size={10} fill="currentColor" className="text-amber-500" />{' '}
                                {product.rating}
                              </div>
                              {product.endDate && (
                                <span className="text-[9px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded-full border border-rose-200">
                                  Ends {product.endDate}
                                </span>
                              )}
                            </div>
                            <Link to={`/product/${product.slug}`} state={{ product }}>
                              <h3 className="text-sm font-extrabold leading-snug text-slate-950 group-hover:text-violet-600 transition-colors line-clamp-2">
                                {product.name}
                              </h3>
                            </Link>
                          </div>

                          {product.couponCode && (
                            <button
                              onClick={(e) => handleCopyCoupon(e, product.couponCode!, product.id)}
                              className="mb-2 w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-dashed border-amber-300 bg-amber-50 hover:bg-amber-100/80 transition-colors text-left"
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <Ticket size={12} className="text-amber-700 shrink-0" />
                                <span className="font-mono font-black text-[11px] text-slate-950 tracking-wider truncate">
                                  {product.couponCode}
                                </span>
                              </div>
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-900 bg-white px-1.5 py-0.5 rounded border border-amber-200 shrink-0">
                                {copiedCodeId === product.id ? (
                                  <>
                                    <Check size={10} /> Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy size={10} /> Copy
                                  </>
                                )}
                              </span>
                            </button>
                          )}

                          <div className="space-y-1 mb-2.5">
                            {product.features.slice(0, 2).map((feature, idx) => (
                              <div key={idx} className="flex items-start gap-1.5">
                                <div className="w-3.5 h-3.5 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                  <Check size={8} className="text-emerald-700" strokeWidth={3} />
                                </div>
                                <span className="text-[11px] text-slate-700 font-medium leading-snug line-clamp-1">
                                  {feature}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="flex items-center justify-between gap-1.5 pt-2.5 border-t border-slate-100 mt-auto">
                            <div className="flex items-center gap-1">
                              <Link
                                to={`/product/${product.slug}`}
                                state={{ product }}
                                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-[11px] inline-flex items-center justify-center"
                              >
                                Details
                              </Link>
                              <button
                                type="button"
                                onClick={(e) => handleShareProduct(e, product)}
                                title="Share product"
                                aria-label={`Share ${product.name}`}
                                className={`p-1.5 rounded-lg border transition-colors inline-flex items-center justify-center ${
                                  sharedProductId === product.id
                                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                                    : 'border-slate-200 text-slate-600 hover:bg-violet-50 hover:text-violet-700 hover:border-violet-200'
                                }`}
                              >
                                {sharedProductId === product.id ? <Check size={13} /> : <Share2 size={13} />}
                              </button>
                            </div>
                            <a
                              href={product.applyLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => {
                                if (product.couponCode) {
                                  void copyTextToClipboard(product.couponCode);
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold text-[11px] transition-all shadow-xs whitespace-nowrap inline-flex items-center justify-center gap-1 shrink-0"
                            >
                              <span>{getProductCtaLabel(product, { compact: true })}</span>
                              <ExternalLink size={11} />
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {((activeTab !== 'deals' && campaignsHasMore) || (activeTab === 'deals' && offersHasMore)) && (
                  <div className="mt-10 text-center">
                    <button
                      onClick={() =>
                        activeTab === 'deals'
                          ? loadOffers(offersPage + 1, true)
                          : loadCampaigns(campaignsPage + 1, true)
                      }
                      disabled={loadingMoreCampaigns || loadingMoreOffers}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold text-sm shadow-md transition-all disabled:opacity-60"
                    >
                      {loadingMoreCampaigns || loadingMoreOffers ? (
                        <>
                          <RefreshCw size={16} className="animate-spin" /> Loading more...
                        </>
                      ) : (
                        <>
                          Load More Offers <ArrowRight size={16} />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16 px-4 bg-white rounded-3xl border border-dashed border-slate-200">
                <Search className="text-violet-400 mx-auto mb-3" size={32} />
                <h3 className="text-lg font-extrabold text-slate-900 mb-1">
                  {isUnknownCategory ? 'Category not found' : 'No matching live offers found'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mb-5">
                  {isUnknownCategory
                    ? 'This category is not active in our catalog. Browse all available categories below.'
                    : 'No matching offers found for the current filters. Try switching to Global brands, checking Live Deals, or clearing filters.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {!isUnknownCategory && activeTab !== 'deals' && indiaOnly && (
                    <button
                      onClick={() => {
                        manualRegionRef.current = true;
                        setShowingGlobalFallback(false);
                        setIndiaOnly(false);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-500 inline-flex items-center gap-1.5"
                    >
                      <Globe size={13} /> Show Global Brands
                    </button>
                  )}
                  {activeTab !== 'deals' && (
                    <button
                      onClick={() => handleTabSwitch('deals')}
                      className="px-4 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 inline-flex items-center gap-1.5"
                    >
                      <Tag size={13} /> Check Live Deals
                    </button>
                  )}
                  {activeTab === 'deals' && (
                    <button
                      onClick={() => handleTabSwitch('brands')}
                      className="px-4 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 inline-flex items-center gap-1.5"
                    >
                      <ShoppingBag size={13} /> Check Partner Brands
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setDebouncedQuery('');
                      setCouponsOnly(false);
                      setDiscountsOnly(false);
                      handleSelectCategorySlug(null);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-violet-600 text-white font-bold text-xs hover:bg-violet-500"
                  >
                    Reset All Filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#090D1A]/65 backdrop-blur-xs"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative ml-auto w-80 max-w-[88vw] bg-white h-full overflow-y-auto p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <h2 className="text-base font-extrabold text-slate-950">Marketplace Filters</h2>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-700"
              >
                <X size={18} />
              </button>
            </div>
            <FilterPanelContent />
          </div>
        </div>
      )}

      {/* Floating Comparison Bar */}
      {selectedForCompare.length > 0 && (
        <div className="fixed bottom-20 md:bottom-6 left-0 right-0 px-4 z-40">
          <div className="container mx-auto max-w-3xl">
            <div className="bg-[#090D1A]/95 backdrop-blur-xl text-white rounded-2xl shadow-2xl p-3 sm:p-4 flex items-center justify-between border border-white/15">
              <div className="flex items-center gap-3">
                <div className="hidden sm:block bg-violet-600 p-2.5 rounded-xl">
                  <Scale size={18} className="text-white" />
                </div>
                <div>
                  <p className="font-bold text-sm leading-none mb-1">
                    {selectedForCompare.length} Selected
                  </p>
                  <p className="hidden sm:block text-xs text-slate-400">
                    Side-by-side comparison ready
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedForCompare([])}
                  className="px-3 py-2 text-slate-400 hover:text-white rounded-lg text-xs font-bold uppercase"
                >
                  Clear
                </button>
                <button
                  onClick={handleOpenComparePage}
                  className="hidden sm:inline-flex px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
                >
                  Full Page
                </button>
                <button
                  onClick={() => setIsCompareModalOpen(true)}
                  className="bg-emerald-400 text-slate-950 hover:bg-emerald-300 px-4 py-2 rounded-xl font-extrabold flex items-center gap-1.5 text-xs sm:text-sm"
                >
                  Compare <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ComparisonModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        products={getSelectedProducts()}
      />
    </div>
  );
};

export default Products;