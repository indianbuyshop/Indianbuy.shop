import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calculator,
  TrendingUp,
  CreditCard,
  ArrowRight,
  CheckCircle2,
  Percent,
  Wallet,
  ShoppingBag,
  Search,
  ChevronRight,
  PiggyBank,
  Tag,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  Plane,
  Cpu,
  Shirt,
  Utensils,
  Ticket,
  Clock,
  Star,
  Landmark,
  Smartphone,
  Shield,
  Server,
  LineChart,
  BookOpen,
  Calendar,
  Briefcase,
  Gamepad2,
  Gift,
  GraduationCap,
  Heart,
  HeartPulse,
  Home as HomeIcon,
  Laptop,
  Layers,
  PawPrint,
  Trophy,
  Zap,
  Share2,
  X,
  HelpCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  CategoryMeta,
  toCategoryMeta,
  getCategoryDefaultPath,
  getCategoryWorkingCount,
} from '../data/categories';
import { tools } from '../data/tools';
import { blogPosts } from '../data/blogPosts';
import BlogCover from '../components/BlogCover';
import { Product } from '../types';
import {
  CuelinksCategoryMeta,
  getAllCuelinksCategories,
  hasAttemptedLiveCategories,
  subscribeCuelinksCategories,
  fetchLiveApiCategories,
  INDIA_COUNTRY_ID,
  fetchCuelinksCampaigns,
  fetchCuelinksOffers,
  matchesCategoryIds,
} from '../services/cuelinksService';
import ProductVisual, { extractDealHighlight } from '../components/ProductVisual';
import HeroOfferSlider from '../components/HeroOfferSlider';
import ScrollingDealsStrip from '../components/ScrollingDealsStrip';
import FaqAccordion from '../components/FaqAccordion';
import { WEBSITE_FAQS, getProductDisplaySubtitle } from '../data/faqs';
import { updatePageSeo, getSiteOrigin } from '../utils/seo';
import { readJsonSafe } from '../utils/http';
import { copyTextToClipboard } from '../utils/clipboard';
import { shareLink } from '../utils/share';
import { getProductCtaLabel } from '../utils/cta';
import {
  getRecentSearches,
  addRecentSearch,
  removeRecentSearch,
  clearRecentSearches,
  subscribeRecentSearches,
} from '../utils/searchHistory';

const TRENDING_SEARCHES = [
  'HDFC',
  'Credit Card',
  'Axis',
  'IDFC',
  'Oppo',
  'Lenovo',
  'MakeMyTrip',
];

function renderCategoryIcon(iconKey: string) {
  switch (iconKey) {
    case 'credit-card':
      return <CreditCard className="w-5 h-5" />;
    case 'line-chart':
      return <LineChart className="w-5 h-5" />;
    case 'landmark':
      return <Landmark className="w-5 h-5" />;
    case 'sparkles':
      return <Sparkles className="w-5 h-5" />;
    case 'cpu':
      return <Cpu className="w-5 h-5" />;
    case 'laptop':
      return <Laptop className="w-5 h-5" />;
    case 'shirt':
      return <Shirt className="w-5 h-5" />;
    case 'server':
      return <Server className="w-5 h-5" />;
    case 'plane':
      return <Plane className="w-5 h-5" />;
    case 'shield':
      return <Shield className="w-5 h-5" />;
    case 'utensils':
      return <Utensils className="w-5 h-5" />;
    case 'smartphone':
      return <Smartphone className="w-5 h-5" />;
    case 'trending-up':
      return <TrendingUp className="w-5 h-5" />;
    case 'graduation-cap':
      return <GraduationCap className="w-5 h-5" />;
    case 'heart-pulse':
      return <HeartPulse className="w-5 h-5" />;
    case 'home':
      return <HomeIcon className="w-5 h-5" />;
    case 'layers':
      return <Layers className="w-5 h-5" />;
    case 'trophy':
      return <Trophy className="w-5 h-5" />;
    case 'heart':
      return <Heart className="w-5 h-5" />;
    case 'gift':
      return <Gift className="w-5 h-5" />;
    case 'gamepad':
      return <Gamepad2 className="w-5 h-5" />;
    case 'star':
      return <Star className="w-5 h-5" />;
    case 'paw-print':
      return <PawPrint className="w-5 h-5" />;
    case 'book-open':
      return <BookOpen className="w-5 h-5" />;
    case 'briefcase':
      return <Briefcase className="w-5 h-5" />;
    case 'zap':
      return <Zap className="w-5 h-5" />;
    default:
      return <Tag className="w-5 h-5" />;
  }
}

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>(() => getRecentSearches());
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const [liveBrands, setLiveBrands] = useState<Product[]>([]);
  const [liveDeals, setLiveDeals] = useState<Product[]>([]);
  const [offersTotal, setOffersTotal] = useState<number>(0);
  const [loadingLive, setLoadingLive] = useState<boolean>(true);
  const [featuredNote, setFeaturedNote] = useState<string>('');
  const [dynamicApiCategories, setDynamicApiCategories] = useState<CuelinksCategoryMeta[]>(() =>
    getAllCuelinksCategories()
  );
  const [categoriesLoaded, setCategoriesLoaded] = useState<boolean>(() =>
    hasAttemptedLiveCategories()
  );

  useEffect(() => {
    const unsubscribeCats = subscribeCuelinksCategories(() => {
      setDynamicApiCategories(getAllCuelinksCategories());
      if (hasAttemptedLiveCategories()) {
        setCategoriesLoaded(true);
      }
    });
    void fetchLiveApiCategories().finally(() => {
      setDynamicApiCategories(getAllCuelinksCategories());
      setCategoriesLoaded(true);
    });
    const origin = getSiteOrigin();

    updatePageSeo({
      title: 'IndianBuy – Live Deals, Coupons, Credit Cards & Tools',
      description:
        'Discover 1,400+ verified brands, daily coupons, shopping deals, credit cards & 75+ free EMI, SIP & 2026 tax calculators at IndianBuy.',
      canonicalPath: '/',
      keywords:
        'IndianBuy, live deals India, verified coupons, credit cards India, demat accounts, AI tools deals, 2026 tax calculator, EMI calculator, SIP calculator',
      ogType: 'website',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'IndianBuy – Live Deals, Coupons, Credit Cards & Tools',
          description:
            'Discover 1,400+ verified brands, daily coupons, shopping deals, credit cards & 75+ free EMI, SIP & 2026 tax calculators at IndianBuy.',
          url: `${origin}/`,
          isPartOf: { '@id': `${origin}/#website` },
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
      ],
    });
    window.scrollTo(0, 0);

    let cancelled = false;
    Promise.all([
      fetchCuelinksCampaigns({ page: 1, perPage: 9, categories: [20, 5], countryId: INDIA_COUNTRY_ID })
        .then((r) =>
          r.products.length > 0
            ? r
            : fetchCuelinksCampaigns({ page: 1, perPage: 9, categories: [20, 5] })
        )
        .catch(() => ({ products: [] as Product[] })),
      fetchCuelinksOffers({ page: 1, perPage: 6 }).catch(() => ({
        products: [] as Product[],
        totalCount: 0,
      })),
      fetch('/api/site-config')
        .then(async (r) => {
          if (!r.ok) return null;
          const { data } = await readJsonSafe<{ featuredNote?: string; heroTagline?: string }>(r);
          return data;
        })
        .catch(() => null),
    ]).then(([brandRes, offerRes, configRes]) => {
      if (cancelled) return;
      setLiveBrands(brandRes.products);
      setLiveDeals(offerRes.products);
      setOffersTotal(offerRes.totalCount || 0);
      if (configRes?.featuredNote) {
        setFeaturedNote(String(configRes.featuredNote));
      }
      setLoadingLive(false);
    });

    return () => {
      cancelled = true;
      unsubscribeCats();
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    const unsubscribeRecent = subscribeRecentSearches(setRecentSearches);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      unsubscribeRecent();
    };
  }, []);

  const getSuggestions = (query: string) => {
    if (!query.trim()) return [];
    const term = query.toLowerCase();

    const matchedCategories = dynamicApiCategories
      .map(toCategoryMeta)
      .filter((c) => c.name.toLowerCase().includes(term))
      .slice(0, 3)
      .map((c) => ({ ...c, id: `cat-${c.slug}`, searchType: 'category' as const }));

    const pool = [...liveBrands, ...liveDeals];
    const matchedProducts = pool
      .filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.provider.toLowerCase().includes(term) ||
          p.type.toLowerCase().includes(term)
      )
      .slice(0, 3)
      .map((p) => ({ ...p, searchType: 'product' as const }));

    const matchedTools = tools
      .filter(
        (t) =>
          t.name.toLowerCase().includes(term) ||
          t.description.toLowerCase().includes(term) ||
          t.category.toLowerCase().includes(term)
      )
      .slice(0, 3)
      .map((t) => ({ ...t, searchType: 'tool' as const }));

    return [...matchedCategories, ...matchedProducts, ...matchedTools];
  };

  const suggestions = getSuggestions(searchQuery);

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      setRecentSearches(addRecentSearch(trimmed));
      setShowSuggestions(false);
      navigate(`/products?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleCopyCode = async (code: string, id: string) => {
    const ok = await copyTextToClipboard(code);
    if (ok) {
      setCopiedId(id);
      toast.success(`Coupon "${code}" copied!`);
      window.setTimeout(() => setCopiedId(null), 2000);
    } else {
      toast.error('Unable to copy coupon code.');
    }
  };

  const handleShareProduct = async (product: Product) => {
    const url = `${getSiteOrigin()}/product/${product.slug}`;
    const outcome = await shareLink({
      title: `${product.name} | IndianBuy`,
      text: product.description || `Check out ${product.name} on IndianBuy`,
      url,
    });
    if (outcome === 'cancelled') return;
    if (outcome === 'shared' || outcome === 'copied') {
      const key = `share-${product.id}`;
      setCopiedId(key);
      if (outcome === 'copied') {
        toast.success('Link copied to share!');
      }
      window.setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 2000);
    } else {
      toast.error('Unable to share right now.');
    }
  };

  // Only display categories actually available in the live partner API
  const shopByCategories: CategoryMeta[] = dynamicApiCategories.map(toCategoryMeta);

  // Strictly live API financial & credit card brands (categories 20 & 5)
  const featuredFinanceItems: Product[] = (() => {
    const map = new Map<string, Product>();
    for (const item of liveBrands) {
      if (!map.has(item.id) && matchesCategoryIds(item, [20, 5])) {
        map.set(item.id, item);
      }
    }
    return Array.from(map.values()).slice(0, 6);
  })();

  const latestPosts = [...blogPosts].reverse().slice(0, 3);

  return (
    <div className="bg-[#F6F7FB] text-slate-900">
      {/* SECTION 1: INTERACTIVE HERO */}
      <section className="relative z-20 bg-[#090D1A] text-white pt-5 pb-6 sm:pt-7 sm:pb-8 border-b border-white/10">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-28 -right-24 w-[440px] h-[440px] bg-violet-600/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 -left-24 w-[380px] h-[380px] bg-emerald-500/15 rounded-full blur-[110px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 relative z-10 space-y-4">
          {featuredNote && (
            <div className="rounded-xl bg-violet-600/20 border border-violet-400/30 px-4 py-2 text-xs sm:text-sm text-violet-100 font-medium flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Sparkles size={14} className="text-emerald-300 shrink-0" />
                {featuredNote}
              </span>
              <Link to="/products?tab=deals" className="text-emerald-300 font-bold whitespace-nowrap hover:underline">
                Explore →
              </Link>
            </div>
          )}

          {/* Search + Trending */}
          <div className="max-w-3xl mx-auto text-center space-y-3">
            <h1 className="sr-only">
              IndianBuy – Live Deals, Verified Coupons, Credit Cards &amp; 75+ Free 2026 Calculators
            </h1>
            <div className="space-y-2.5">
              {/* Search Autocomplete */}
              <div className="relative pt-1 text-left" ref={searchRef}>
                <form onSubmit={handleSearch} className="relative z-20 group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search className="text-slate-400 group-focus-within:text-violet-600 transition-colors" size={18} />
                  </div>
                  <input
                    type="text"
                    placeholder="Search brands, credit cards, coupons, AI tools or calculators..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    className="w-full pl-11 pr-24 py-3 rounded-xl bg-white text-slate-900 shadow-lg border border-white/20 focus:ring-2 focus:ring-violet-500 focus:outline-none text-xs sm:text-sm transition-all"
                  />
                  <button
                    type="submit"
                    className="absolute inset-y-1.5 right-1.5 px-4 bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 text-xs shadow-sm"
                  >
                    <span className="hidden sm:inline">Search</span>
                    <Search className="sm:hidden" size={15} />
                  </button>
                </form>

                {showSuggestions && searchQuery.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50 text-left">
                    {suggestions.length > 0 ? (
                      <div className="py-2">
                        <ul>
                          {suggestions.map((item: any) => (
                            <li key={item.id}>
                              <button
                                onClick={() => {
                                  const trimmed = searchQuery.trim();
                                  if (item.searchType === 'product' && trimmed) {
                                    setRecentSearches(addRecentSearch(trimmed));
                                  }
                                  setShowSuggestions(false);
                                  if (item.searchType === 'tool') navigate(item.link);
                                  else if (item.searchType === 'category') navigate(getCategoryDefaultPath(item));
                                  else navigate(`/product/${item.slug}`, { state: { product: item } });
                                }}
                                className="w-full text-left px-4 py-2.5 hover:bg-violet-50 flex items-center gap-3 transition-colors"
                              >
                                <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                                  {item.searchType === 'tool' ? (
                                    <item.icon size={16} />
                                  ) : item.searchType === 'category' ? (
                                    <Tag size={15} />
                                  ) : (
                                    <ShoppingBag size={15} />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                                    {item.name}
                                  </p>
                                  <p className="text-[11px] text-slate-500 uppercase font-semibold truncate">
                                    {item.searchType === 'category'
                                      ? 'Category'
                                      : item.searchType === 'tool'
                                        ? `${item.category} Calculator`
                                        : getProductDisplaySubtitle(item)}
                                  </p>
                                </div>
                                <ChevronRight size={15} className="text-slate-300" />
                              </button>
                            </li>
                          ))}
                        </ul>
                        <button
                          onClick={handleSearch}
                          className="w-full py-2.5 bg-slate-50 text-violet-600 text-xs font-bold hover:bg-violet-50 border-t border-slate-100"
                        >
                          Search all offers for &ldquo;{searchQuery}&rdquo; →
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={handleSearch}
                        className="w-full p-4 text-center text-xs sm:text-sm font-bold text-violet-600 hover:bg-violet-50"
                      >
                        Search full marketplace for &ldquo;{searchQuery}&rdquo; →
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Recent Search History Pills */}
              {recentSearches.length > 0 && (
                <div
                  role="region"
                  aria-label="Recent searches"
                  className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto sm:overflow-visible sm:flex-wrap sm:justify-center scrollbar-hide pt-0.5 pb-0.5"
                >
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
                    <Clock size={11} className="text-violet-300" />
                    Recent:
                  </span>
                  {recentSearches.map((term) => (
                    <span
                      key={term}
                      className="shrink-0 inline-flex items-center rounded-full bg-violet-500/15 hover:bg-violet-500/25 text-violet-100 border border-violet-400/25 transition-colors max-w-[180px]"
                    >
                      <Link
                        to={`/products?q=${encodeURIComponent(term)}`}
                        onClick={() => setRecentSearches(addRecentSearch(term))}
                        className="pl-2.5 pr-1 py-1 text-[11px] font-semibold truncate"
                        title={`Search again for ${term}`}
                      >
                        {term}
                      </Link>
                      <button
                        type="button"
                        onClick={() => setRecentSearches(removeRecentSearch(term))}
                        aria-label={`Remove ${term} from recent searches`}
                        className="pr-2 pl-0.5 py-1 text-violet-200/70 hover:text-white transition-colors shrink-0"
                      >
                        <X size={11} />
                      </button>
                    </span>
                  ))}
                  <button
                    type="button"
                    onClick={() => setRecentSearches(clearRecentSearches())}
                    className="shrink-0 text-[11px] font-semibold text-slate-400 hover:text-emerald-300 px-1.5 py-1 transition-colors"
                  >
                    Clear
                  </button>
                </div>
              )}

              {/* Trending Searches */}
              <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto sm:overflow-visible sm:flex-wrap sm:justify-center scrollbar-hide pt-0.5 pb-0.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
                  Trending:
                </span>
                {TRENDING_SEARCHES.map((term) => (
                  <Link
                    key={term}
                    to={`/products?q=${encodeURIComponent(term)}`}
                    onClick={() => setRecentSearches(addRecentSearch(term))}
                    className="shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white/10 hover:bg-violet-600/40 text-slate-200 border border-white/10 transition-colors"
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: ALL WORKING CATEGORIES GRID VIEW (DIRECTLY BELOW SEARCH BAR) */}
      {(!categoriesLoaded || shopByCategories.length > 0) && (
        <section className="relative z-10 py-5 sm:py-7 bg-white border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-3 sm:px-4">
            <div className="flex items-end justify-between gap-3 mb-3.5 sm:mb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-950 tracking-tight">
                  Shop &amp; Compare by Category
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  {shopByCategories.length > 0
                    ? `${shopByCategories.length} verified working categories with live brands & offers.`
                    : 'Loading verified live categories...'}
                </p>
              </div>
              <Link
                to="/products"
                className="text-xs sm:text-sm font-bold text-violet-700 hover:text-violet-800 inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
              >
                Browse All <ArrowRight size={14} />
              </Link>
            </div>

            {shopByCategories.length === 0 ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-10 gap-2 sm:gap-2.5">
                {Array.from({ length: 10 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="min-h-[92px] sm:min-h-[104px] rounded-xl sm:rounded-2xl bg-slate-100 border border-slate-200/70 animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-10 gap-2 sm:gap-2.5">
                {shopByCategories.map((cat) => {
                  const indiaBrands = cat.indiaCampaignsCount ?? 0;
                  const liveOffers = cat.offersCount ?? 0;
                  const workingCount = getCategoryWorkingCount(cat);
                  const countLabel =
                    indiaBrands === 0 && liveOffers > 0
                      ? `${liveOffers.toLocaleString()} deals`
                      : liveOffers === 0 && indiaBrands > 0
                        ? `${indiaBrands.toLocaleString()} brands`
                        : `${workingCount.toLocaleString()} live`;
                  return (
                    <Link
                      key={cat.slug}
                      to={getCategoryDefaultPath(cat)}
                      className="group h-full min-h-[92px] sm:min-h-[104px] px-2 py-2.5 sm:px-2 sm:py-3 rounded-xl sm:rounded-2xl bg-[#F6F7FB] hover:bg-white border border-slate-200/80 hover:border-violet-400 hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col items-center justify-center text-center"
                    >
                      <div
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br ${cat.gradient} text-white flex items-center justify-center shrink-0 mb-1.5 sm:mb-2 shadow-xs group-hover:scale-105 transition-transform`}
                      >
                        {renderCategoryIcon(cat.iconKey)}
                      </div>
                      <h3 className="text-[11px] sm:text-xs font-bold text-slate-900 group-hover:text-violet-700 leading-tight line-clamp-2 transition-colors">
                        {cat.name}
                      </h3>
                      <span className="text-[10px] font-semibold text-slate-500 mt-1 tabular-nums leading-none">
                        {countLabel}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION 3: FEATURED SLIDER & TRENDING LIVE DEALS */}
      <section className="py-4 sm:py-6 bg-[#F6F7FB]">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 space-y-5">
          {(loadingLive || liveDeals.length > 0) && (
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#090D1A] via-[#101830] to-[#090D1A] p-2 sm:p-3 border border-slate-800/80 shadow-lg">
              <div className="absolute -top-20 -right-20 w-72 h-72 bg-violet-600/20 rounded-full blur-[90px] pointer-events-none" />
              <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-emerald-500/15 rounded-full blur-[90px] pointer-events-none" />
              <div className="relative z-10">
                <HeroOfferSlider
                  deals={liveDeals}
                  loading={loadingLive}
                  onCopyCode={handleCopyCode}
                  copiedId={copiedId}
                  offersTotal={offersTotal}
                />
              </div>
            </div>
          )}

          {(loadingLive || liveDeals.length > 0) && (
            <>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2.5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-violet-700 font-bold tracking-wider uppercase text-[10px] mb-0.5">
                    <Tag size={11} /> Verified Offers &amp; Promo Codes
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight">
                    Trending Live Deals
                  </h2>
                  <p className="text-slate-500 mt-0.5 text-xs">
                    Copy promo codes or claim instant discounts directly from official brand stores.
                  </p>
                </div>
                <Link
                  to="/products?tab=deals"
                  className="text-violet-700 font-bold hover:text-white flex items-center gap-1.5 bg-white hover:bg-violet-600 px-3.5 py-2 rounded-xl border border-violet-200 shadow-xs transition-all text-xs whitespace-nowrap shrink-0"
                >
                  View All {offersTotal > 0 ? offersTotal.toLocaleString() : ''} Deals <ArrowRight size={14} />
                </Link>
              </div>

              {loadingLive ? (
                <div className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide gap-3 -mx-3 px-3 pb-2 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-[72vw] max-w-[265px] shrink-0 snap-start sm:w-auto sm:max-w-none h-56 rounded-2xl bg-white border border-slate-200/70 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide gap-3 -mx-3 px-3 pb-2 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-4">
              {liveDeals.map((deal) => {
                const highlight = extractDealHighlight(deal.name);
                return (
                  <div
                    key={deal.id}
                    className="w-[72vw] max-w-[265px] shrink-0 snap-start sm:w-auto sm:max-w-none group bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-lg hover:border-violet-300 hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col"
                  >
                    <Link to={`/product/${deal.slug}`} state={{ product: deal }} className="block">
                      <ProductVisual
                        product={deal}
                        variant="compact"
                        className="h-28 sm:h-32"
                        topLeft={
                          <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider bg-[#090D1A]/85 backdrop-blur-md text-white px-2 py-0.5 rounded-full border border-white/20 truncate max-w-full">
                            {deal.provider}
                          </span>
                        }
                        topRight={
                          highlight ? (
                            <span className="inline-flex items-center text-[9px] font-black uppercase bg-emerald-400 text-slate-950 px-2 py-0.5 rounded-full shadow-sm">
                              {highlight}
                            </span>
                          ) : deal.endDate ? (
                            <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-[#090D1A]/80 text-white px-2 py-0.5 rounded-full">
                              <Clock size={9} /> {deal.endDate}
                            </span>
                          ) : null
                        }
                        bottomRight={
                          <span className="inline-flex items-center gap-1 text-[8.5px] font-bold bg-emerald-600 text-white px-1.5 py-0.5 rounded-full uppercase">
                            <CheckCircle2 size={9} /> Verified
                          </span>
                        }
                      />
                    </Link>

                    <div className="p-3 sm:p-3.5 flex-1 flex flex-col bg-white text-slate-900">
                      <Link to={`/product/${deal.slug}`} state={{ product: deal }}>
                        <h3 className="font-extrabold text-slate-950 text-sm leading-snug mb-1 group-hover:text-violet-600 transition-colors line-clamp-2">
                          {deal.name}
                        </h3>
                      </Link>
                      <p className="text-[11px] text-slate-600 line-clamp-2 mb-2.5 leading-snug">
                        {deal.features[0] || deal.description}
                      </p>

                      {deal.couponCode && (
                        <button
                          onClick={() => handleCopyCode(deal.couponCode!, deal.id)}
                          className="mb-2.5 w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-dashed border-amber-300 bg-amber-50/70 hover:bg-amber-100/70 transition-colors"
                        >
                          <span className="flex items-center gap-1 font-mono font-extrabold text-[11px] text-slate-900 truncate">
                            <Ticket size={12} className="text-amber-600 shrink-0" />
                            <span className="truncate">{deal.couponCode}</span>
                          </span>
                          <span className="text-[10px] font-bold text-amber-800 bg-white px-1.5 py-0.5 rounded shadow-xs flex items-center gap-1 shrink-0">
                            {copiedId === deal.id ? (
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

                      <div className="flex items-center justify-between gap-1.5 pt-2.5 border-t border-slate-100 mt-auto">
                        <div className="flex items-center gap-1">
                          <Link
                            to={`/product/${deal.slug}`}
                            state={{ product: deal }}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-[11px] inline-flex items-center justify-center"
                          >
                            Details
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleShareProduct(deal)}
                            title="Share offer"
                            aria-label={`Share ${deal.name}`}
                            className={`p-1.5 rounded-lg border transition-colors inline-flex items-center justify-center ${
                              copiedId === `share-${deal.id}`
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 text-slate-600 hover:bg-violet-50 hover:text-violet-700'
                            }`}
                          >
                            {copiedId === `share-${deal.id}` ? <Check size={13} /> : <Share2 size={13} />}
                          </button>
                        </div>
                        <a
                          href={deal.applyLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            if (deal.couponCode) {
                              void copyTextToClipboard(deal.couponCode);
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold text-[11px] whitespace-nowrap inline-flex items-center justify-center gap-1 transition-all shadow-xs shrink-0"
                        >
                          {getProductCtaLabel(deal, { compact: true })} <ExternalLink size={11} />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
            </>
          )}
        </div>
      </section>

      {/* SECTION 4: FEATURED FINANCIAL PRODUCTS */}
      {(loadingLive || featuredFinanceItems.length > 0) && (
      <section className="py-5 sm:py-7 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-3 sm:px-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-4 gap-2.5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold tracking-wider uppercase text-[10px] mb-0.5">
                <Landmark size={11} /> Demat · Cards · Loans · Insurance
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight">
                Featured Financial Products
              </h2>
              <p className="text-slate-500 mt-0.5 text-xs">
                Compare Demat accounts, credit cards, loans, mutual funds, and banking offers.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/compare"
                className="text-slate-700 font-bold bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition-all text-xs"
              >
                Compare Products
              </Link>
              <Link
                to="/products?tab=finance"
                className="text-emerald-700 font-bold hover:text-white flex items-center gap-1 bg-emerald-50 hover:bg-emerald-600 px-3.5 py-1.5 rounded-xl border border-emerald-200 transition-all text-xs whitespace-nowrap"
              >
                Finance Marketplace <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide gap-3 -mx-3 px-3 pb-2 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-4">
            {featuredFinanceItems.map((brand) => (
              <div
                key={brand.id}
                className="w-[72vw] max-w-[265px] shrink-0 snap-start sm:w-auto sm:max-w-none group bg-[#F6F7FB] hover:bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-300 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col"
              >
                <Link to={`/product/${brand.slug}`} state={{ product: brand }} className="block">
                  <ProductVisual
                    product={brand}
                    variant="compact"
                    className="h-28 sm:h-32"
                    topLeft={
                      brand.tag ? (
                        <span className="inline-block text-[9px] font-extrabold uppercase tracking-wider bg-[#090D1A]/80 text-white px-2 py-0.5 rounded-full backdrop-blur-md border border-white/20">
                          {brand.tag}
                        </span>
                      ) : null
                    }
                    topRight={
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded-full shadow-sm">
                        <Star size={9} fill="currentColor" /> {brand.rating}
                      </span>
                    }
                  />
                </Link>

                <div className="p-3 sm:p-3.5 flex-1 flex flex-col">
                  <Link to={`/product/${brand.slug}`} state={{ product: brand }} className="mb-2 block">
                    <h3 className="font-extrabold text-slate-950 text-sm sm:text-[15px] group-hover:text-violet-600 transition-colors line-clamp-1">
                      {brand.name}
                    </h3>
                  </Link>

                  <div className="grid grid-cols-2 gap-1.5 bg-white rounded-xl p-2 mb-2.5 border border-slate-200/80">
                    <div className="text-center border-r border-slate-200 pr-1.5">
                      <span className="text-slate-500 font-bold uppercase block text-[9px] tracking-wider truncate">
                        {brand.stat1Label}
                      </span>
                      <span className="font-extrabold text-slate-950 text-xs truncate block">
                        {brand.stat1Value}
                      </span>
                    </div>
                    <div className="text-center pl-1.5">
                      <span className="text-slate-500 font-bold uppercase block text-[9px] tracking-wider truncate">
                        {brand.stat2Label}
                      </span>
                      <span className="font-extrabold text-emerald-700 text-xs truncate block">
                        {brand.stat2Value}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-1.5 pt-2.5 border-t border-slate-200/70 mt-auto">
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/product/${brand.slug}`}
                        state={{ product: brand }}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 font-bold text-[11px] inline-flex items-center justify-center"
                      >
                        Details
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleShareProduct(brand)}
                        title="Share product"
                        aria-label={`Share ${brand.name}`}
                        className={`p-1.5 rounded-lg border transition-colors inline-flex items-center justify-center ${
                          copiedId === `share-${brand.id}`
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-violet-50 hover:text-violet-700'
                        }`}
                      >
                        {copiedId === `share-${brand.id}` ? <Check size={13} /> : <Share2 size={13} />}
                      </button>
                    </div>
                    <a
                      href={brand.applyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold text-[11px] whitespace-nowrap inline-flex items-center justify-center gap-1 transition-all shadow-xs shrink-0"
                    >
                      {getProductCtaLabel(brand, { compact: true })} <ExternalLink size={11} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* SECTION 5: AI TOOLS & SOFTWARE SHOWCASE */}
      <section className="py-8 sm:py-10 bg-[#0E1529] text-white">
        <div className="max-w-7xl mx-auto px-4 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-emerald-300 font-bold uppercase tracking-wider text-[11px] mb-1">
                <Sparkles size={12} /> Creator &amp; Business SaaS
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                AI Tools &amp; Software Showcase
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Auto-scrolling deals across AI writing, image/video tools, hosting, SEO &amp; VPN software.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {['ai-tools', 'software', 'education', 'electronics']
                .map((slug) => shopByCategories.find((c) => c.slug === slug))
                .filter((cat): cat is CategoryMeta => Boolean(cat))
                .map((cat) => (
                  <Link
                    key={cat.slug}
                    to={getCategoryDefaultPath(cat)}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-violet-600 text-xs font-bold text-slate-100 border border-white/15 transition-colors"
                  >
                    {cat.name}
                  </Link>
                ))}
            </div>
          </div>

          <ScrollingDealsStrip
            variant="dark"
            accent="ai"
            fixedCategoryIds={[22, 21]}
            title="Live AI & Software Offers"
            subtitle="Auto-scrolling verified software deals"
            showCategorySwitch={false}
            viewAllLink="/products/ai-tools"
            viewAllLabel="Explore AI & SaaS"
          />
        </div>
      </section>

      {/* SECTION 6: POPULAR CALCULATORS */}
      <section className="py-8 sm:py-10 bg-[#F6F7FB]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-4 gap-3">
            <div>
              <span className="text-violet-600 font-bold tracking-wider uppercase text-[11px] mb-1 block">
                75+ Interactive Calculators &amp; 2026 Tools
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                Popular Financial &amp; 2026 Trending Calculators
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm mt-1">
                Instant, privacy-safe tools for 2026 New Tax Regime, AI Token Cost, Crypto Tax, EV vs Petrol, EMIs, SIPs, and Savings.
              </p>
            </div>
            <Link
              to="/tools"
              className="text-violet-700 font-bold hover:text-white flex items-center gap-1.5 bg-white hover:bg-violet-600 px-4 py-2 rounded-xl border border-violet-200 shadow-xs transition-all text-xs sm:text-sm whitespace-nowrap shrink-0"
            >
              All 75+ Calculators <ArrowRight size={15} />
            </Link>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-4 sm:mx-0 sm:px-0">
            {[
              { label: '2026 Tax Regime', path: '/calculator/new-tax-regime-2026-calculator' },
              { label: 'AI Token Cost', path: '/calculator/ai-token-cost-calculator' },
              { label: 'Crypto Tax India', path: '/calculator/crypto-tax-india-calculator' },
              { label: 'Freelancer 44ADA', path: '/calculator/freelancer-44ada-tax-calculator' },
              { label: 'EV vs Petrol', path: '/calculator/ev-vs-petrol-calculator' },
              { label: 'Solar ROI', path: '/calculator/solar-rooftop-roi-calculator' },
              { label: 'FIRE Number', path: '/calculator/fire-number-calculator' },
              { label: 'No-Cost EMI', path: '/calculator/no-cost-emi-calculator' },
              { label: 'EMI Calculator', path: '/calculator/emi-calculator' },
              { label: 'SIP Planner', path: '/calculator/sip-calculator' },
              { label: 'Salary Hike', path: '/calculator/salary-hike-calculator' },
              { label: 'YouTube Earnings', path: '/calculator/youtube-earnings-calculator' },
            ].map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="shrink-0 snap-start inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-violet-600 text-slate-800 hover:text-white border border-slate-200/80 hover:border-violet-600 font-bold text-xs shadow-xs transition-all"
              >
                <Calculator size={13} className="opacity-80" />
                {item.label}
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {[
              {
                title: 'Loan Calculators',
                desc: 'EMI, Home/Car Loan & prepayment',
                to: '/tools/loans',
                icon: Calculator,
                color: 'bg-violet-50 text-violet-600 group-hover:bg-violet-600',
              },
              {
                title: 'Investment Tools',
                desc: 'SIP, Lumpsum, CAGR & NPS',
                to: '/tools/investment',
                icon: TrendingUp,
                color: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600',
              },
              {
                title: 'Tax & Salary',
                desc: 'Income Tax, CTC, TDS & HRA',
                to: '/tools/tax',
                icon: Wallet,
                color: 'bg-amber-50 text-amber-700 group-hover:bg-amber-600',
              },
              {
                title: 'Banking & Savings',
                desc: 'FD, RD, PPF, SSY & EPF',
                to: '/tools/banking',
                icon: Percent,
                color: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600',
              },
              {
                title: 'Personal Finance',
                desc: 'Retirement, Rent vs Buy & Net Worth',
                to: '/tools/personal',
                icon: PiggyBank,
                color: 'bg-rose-50 text-rose-600 group-hover:bg-rose-600',
              },
              {
                title: 'Shopping & Business',
                desc: 'Discount, Cashback & Brokerage',
                to: '/tools/shopping',
                icon: ShoppingBag,
                color: 'bg-cyan-50 text-cyan-700 group-hover:bg-cyan-600',
              },
            ].map((card) => (
              <Link
                key={card.title}
                to={card.to}
                className="group p-3 bg-white rounded-xl border border-slate-200/80 hover:border-violet-300 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center group-hover:text-white transition-colors shrink-0 ${card.color}`}
                    >
                      <card.icon size={15} />
                    </div>
                    <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 group-hover:text-violet-700 leading-tight">
                      {card.title}
                    </h3>
                  </div>
                  <p className="text-slate-500 text-[11px] line-clamp-1 mb-2">{card.desc}</p>
                </div>
                <div className="flex items-center text-violet-600 font-bold text-[11px]">
                  Open <ArrowRight size={12} className="ml-1 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: LATEST FINANCIAL GUIDES */}
      <section className="py-8 sm:py-10 bg-white border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-5 gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-violet-600 font-bold tracking-wider uppercase text-[11px] mb-1">
                <BookOpen size={12} /> Practical Guides &amp; Playbooks
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                Latest Financial &amp; Shopping Guides
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm mt-1">
                In-depth tutorials on Demat accounts, credit cards, mutual funds, AI tools, and smart saving.
              </p>
            </div>
            <Link
              to="/blog"
              className="text-violet-700 font-bold hover:text-white flex items-center gap-1.5 bg-violet-50 hover:bg-violet-600 px-4 py-2 rounded-xl border border-violet-200 transition-all text-xs sm:text-sm whitespace-nowrap shrink-0"
            >
              All {blogPosts.length} Guides <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestPosts.map((post) => (
              <Link
                key={post.id}
                to={`/blog/${post.slug}`}
                className="group bg-[#F6F7FB] hover:bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:border-violet-300 hover:shadow-lg transition-all flex flex-col"
              >
                <div className="h-40 overflow-hidden bg-slate-900">
                  <BlogCover
                    post={post}
                    variant="card"
                    className="group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                    <span className="font-bold text-violet-600">{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} /> {post.date}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mb-2 leading-snug group-hover:text-violet-700 line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 mb-4 flex-1">
                    {post.excerpt}
                  </p>
                  <span className="text-xs font-bold text-violet-600 inline-flex items-center gap-1">
                    Read Guide <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 9: Frequently Asked Questions */}
      <section className="py-12 sm:py-16 bg-[#F6F7FB] border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-4 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-violet-700">
                <HelpCircle size={15} /> FAQ
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight leading-tight">
                Frequently Asked Questions
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Straight answers about how IndianBuy works, where live brands and deals come from, and what happens when you visit a partner site.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/faq"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-violet-600 text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  View All {WEBSITE_FAQS.length} FAQs <ArrowRight size={15} />
                </Link>
                <Link
                  to="/contact"
                  className="text-xs sm:text-sm font-bold text-slate-700 hover:text-violet-700 transition-colors"
                >
                  Contact Us
                </Link>
              </div>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion
                items={WEBSITE_FAQS.slice(0, 6)}
                defaultOpenCount={1}
                surface="white"
                idPrefix="home-faq"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;