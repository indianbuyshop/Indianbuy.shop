import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  CreditCard,
  ExternalLink,
  Sparkles,
  Tag,
} from 'lucide-react';
import { Product } from '../types';
import {
  CuelinksCategoryMeta,
  INDIA_COUNTRY_ID,
  fetchCuelinksCampaigns,
  fetchCuelinksOffers,
  fetchLiveApiCategories,
  getAllCuelinksCategories,
  getCategoryFilterIds,
  matchesCategoryIds,
  subscribeCuelinksCategories,
} from '../services/cuelinksService';
import { getProductCtaLabel } from '../utils/cta';
import { copyTextToClipboard } from '../utils/clipboard';

interface ScrollingDealsStripProps {
  title?: string;
  subtitle?: string;
  variant?: 'dark' | 'light';
  /** Pre-selected Cuelinks category ID (null = All Categories) */
  selectedCategoryId?: number | null;
  /** Optional fixed multi-category filter (e.g. [22, 21] for AI & Software) */
  fixedCategoryIds?: number[];
  /** Optional callback when user switches category inside strip */
  onSelectCategory?: (categoryId: number | null) => void;
  /** Show interactive category selector pills across all API categories */
  showCategorySwitch?: boolean;
  /** Optional icon mode for AI / Finance highlight */
  accent?: 'default' | 'ai';
  /** Optional view-all link */
  viewAllLink?: string;
  viewAllLabel?: string;
  onViewAllClick?: () => void;
  /** Auto-scroll speed in px/sec */
  speedPxPerSec?: number;
}

// Lightweight in-memory cache per category key so switching sections/pages is instant
const stripCache = new Map<string, Product[]>();

const ScrollingDealsStrip: React.FC<ScrollingDealsStripProps> = ({
  title = 'Live Deals & Offers',
  subtitle = 'All categories updated daily',
  variant = 'dark',
  selectedCategoryId,
  fixedCategoryIds,
  onSelectCategory,
  showCategorySwitch = true,
  accent = 'default',
  viewAllLink,
  viewAllLabel = 'View All',
  onViewAllClick,
  speedPxPerSec = 34,
}) => {
  const [internalCatId, setInternalCatId] = useState<number | null>(
    selectedCategoryId ?? null
  );
  const activeCatId =
    selectedCategoryId !== undefined ? selectedCategoryId : internalCatId;

  const [allCategories, setAllCategories] = useState<CuelinksCategoryMeta[]>(() =>
    getAllCuelinksCategories()
  );
  const [deals, setDeals] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAllCategories(getAllCuelinksCategories());
    void fetchLiveApiCategories();
    return subscribeCuelinksCategories(() => {
      setAllCategories(getAllCuelinksCategories());
    });
  }, []);

  useEffect(() => {
    if (selectedCategoryId !== undefined) {
      setInternalCatId(selectedCategoryId);
    }
  }, [selectedCategoryId]);

  const fixedKey = fixedCategoryIds?.join(',') || '';

  useEffect(() => {
    let cancelled = false;
    const cacheKey = fixedKey
      ? `fixed-${fixedKey}`
      : activeCatId
        ? `cat-${activeCatId}`
        : 'all';

    const cached = stripCache.get(cacheKey);
    if (cached) {
      setDeals(cached);
      setLoading(false);
      return;
    }

    setDeals([]);
    setLoading(true);
    const categoriesParam =
      fixedCategoryIds && fixedCategoryIds.length > 0
        ? fixedCategoryIds
        : activeCatId
          ? getCategoryFilterIds({ id: activeCatId })
          : undefined;

    Promise.allSettled([
      fetchCuelinksOffers({ page: 1, perPage: 16, categories: categoriesParam }),
      fetchCuelinksCampaigns({
        page: 1,
        perPage: 16,
        categories: categoriesParam,
        countryId: INDIA_COUNTRY_ID,
      }),
    ]).then(async ([offersRes, campaignsRes]) => {
      if (cancelled) return;
      const liveOffers =
        offersRes.status === 'fulfilled' ? offersRes.value.products : [];
      let liveCampaigns =
        campaignsRes.status === 'fulfilled' ? campaignsRes.value.products : [];

      // If an API category (e.g. Pets) has global brands but 0 India-only brands, fetch global matches
      if (liveOffers.length === 0 && liveCampaigns.length === 0 && categoriesParam && !cancelled) {
        const globalRes = await fetchCuelinksCampaigns({
          page: 1,
          perPage: 16,
          categories: categoriesParam,
        }).catch(() => ({ products: [] as Product[] }));
        liveCampaigns = globalRes.products;
      }

      if (cancelled) return;

      const merged = new Map<string, Product>();
      const maxLen = Math.max(liveOffers.length, liveCampaigns.length);
      for (let i = 0; i < maxLen; i++) {
        if (
          liveOffers[i] &&
          !merged.has(liveOffers[i].id) &&
          matchesCategoryIds(liveOffers[i], categoriesParam)
        ) {
          merged.set(liveOffers[i].id, liveOffers[i]);
        }
        if (
          liveCampaigns[i] &&
          !merged.has(liveCampaigns[i].id) &&
          matchesCategoryIds(liveCampaigns[i], categoriesParam)
        ) {
          merged.set(liveCampaigns[i].id, liveCampaigns[i]);
        }
      }

      const finalList = Array.from(merged.values()).slice(0, 20);
      stripCache.set(cacheKey, finalList);
      setDeals(finalList);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [activeCatId, fixedKey]);

  useEffect(() => {
    if (stripRef.current) {
      stripRef.current.scrollLeft = 0;
    }
  }, [activeCatId, fixedKey]);

  useEffect(() => {
    const el = stripRef.current;
    if (!el || deals.length === 0) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(now - lastTime, 64);
      lastTime = now;

      if (!isPaused && el.scrollWidth > el.clientWidth + 16) {
        el.scrollLeft += (dt * speedPxPerSec) / 1000;
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0 && el.scrollLeft >= halfWidth) {
          el.scrollLeft -= halfWidth;
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [deals.length, isPaused, speedPxPerSec]);

  const handleCatClick = (catId: number | null) => {
    if (onSelectCategory) {
      onSelectCategory(catId);
    } else {
      setInternalCatId(catId);
    }
  };

  const isDark = variant === 'dark';
  const activeCategory = activeCatId
    ? allCategories.find((c) => c.id === activeCatId) || null
    : null;
  const activeCategoryName = activeCategory?.name || null;
  const resolvedViewAllLink =
    activeCategory && !fixedKey
      ? `/products/${activeCategory.slug}${(activeCategory.indiaCampaignsCount ?? activeCategory.campaignsCount ?? 0) === 0 && (activeCategory.offersCount ?? 0) > 0 ? '?tab=deals' : ''}`
      : viewAllLink;
  const resolvedViewAllLabel =
    activeCategory && !fixedKey ? `All ${activeCategory.name}` : viewAllLabel;

  if (!loading && deals.length === 0 && (!showCategorySwitch || allCategories.length === 0)) {
    return null;
  }

  return (
    <div
      className={
        isDark
          ? 'pt-2.5 border-t border-white/10'
          : accent === 'ai'
            ? 'bg-gradient-to-br from-indigo-50/90 via-white to-sky-50/80 rounded-2xl border border-indigo-200/80 p-3 sm:p-4 shadow-sm'
            : 'bg-white rounded-2xl border border-slate-200/80 p-3 sm:p-4 shadow-sm'
      }
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          {accent === 'ai' ? (
            <Cpu
              size={15}
              className={isDark ? 'text-cyan-300 shrink-0' : 'text-indigo-600 shrink-0'}
            />
          ) : activeCatId ? (
            <Sparkles
              size={14}
              className={isDark ? 'text-amber-300 shrink-0' : 'text-blue-600 shrink-0'}
            />
          ) : (
            <Tag
              size={14}
              className={isDark ? 'text-amber-300 shrink-0' : 'text-blue-600 shrink-0'}
            />
          )}
          <span
            className={`text-xs sm:text-sm font-extrabold truncate ${
              isDark ? 'text-sky-100' : 'text-slate-900'
            }`}
          >
            {activeCategoryName && !fixedKey ? `${activeCategoryName} Deals` : title}
          </span>
          {subtitle && (
            <>
              <span
                aria-hidden="true"
                className={`hidden sm:inline ${isDark ? 'text-white/35' : 'text-slate-300'}`}
              >
                ·
              </span>
              <span
                className={`text-[11px] font-medium hidden sm:inline truncate ${
                  isDark ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {subtitle}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                stripRef.current?.scrollBy({ left: -260, behavior: 'smooth' })
              }
              aria-label="Scroll deals left"
              className={`p-1.5 rounded-lg transition-colors ${
                isDark
                  ? 'bg-white/10 hover:bg-white/20 text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={() =>
                stripRef.current?.scrollBy({ left: 260, behavior: 'smooth' })
              }
              aria-label="Scroll deals right"
              className={`p-1.5 rounded-lg transition-colors ${
                isDark
                  ? 'bg-white/10 hover:bg-white/20 text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <ChevronRight size={14} />
            </button>
          </div>

          {onViewAllClick ? (
            <button
              type="button"
              onClick={onViewAllClick}
              className={`text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                isDark
                  ? 'text-amber-300 hover:text-amber-200'
                  : 'text-blue-600 hover:text-blue-700'
              }`}
            >
              {viewAllLabel} <ChevronRight size={13} />
            </button>
          ) : resolvedViewAllLink ? (
            <Link
              to={resolvedViewAllLink}
              className={`text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                isDark
                  ? 'text-amber-300 hover:text-amber-200'
                  : accent === 'ai'
                    ? 'text-indigo-600 hover:text-indigo-700'
                    : 'text-blue-600 hover:text-blue-700'
              }`}
            >
              {resolvedViewAllLabel} <ChevronRight size={13} />
            </Link>
          ) : null}
        </div>
      </div>

      {/* Interactive Category Selector Bar (Verified Live Working Categories) */}
      {showCategorySwitch && !fixedKey && allCategories.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide mb-2.5 pb-0.5">
          <button
            type="button"
            onClick={() => handleCatClick(null)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors ${
              activeCatId === null
                ? isDark
                  ? 'bg-white text-slate-950'
                  : 'bg-slate-900 text-white'
                : isDark
                  ? 'bg-white/10 text-slate-200 hover:bg-white/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Categories ({allCategories.length})
          </button>
          {allCategories.map((cat) => {
            const isSelected = activeCatId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCatClick(isSelected ? null : cat.id)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors ${
                  isSelected
                    ? isDark
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-violet-600 text-white'
                    : isDark
                      ? 'bg-white/10 text-slate-200 hover:bg-white/20'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Scrolling Cards Track */}
      {loading && deals.length === 0 ? (
        <div className="flex gap-2.5 overflow-hidden">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`w-64 sm:w-72 h-14 shrink-0 rounded-xl animate-pulse ${
                isDark ? 'bg-white/10' : 'bg-slate-100'
              }`}
            />
          ))}
        </div>
      ) : deals.length === 0 ? (
        <p
          className={`text-xs py-2 ${isDark ? 'text-slate-300' : 'text-slate-500'}`}
        >
          No live offers available in {activeCategoryName || 'this category'} right now.
        </p>
      ) : (
        <div
          ref={stripRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          className="flex items-stretch gap-2.5 overflow-x-auto scrollbar-hide snap-x sm:snap-none pb-0.5"
        >
          {(deals.length > 3 ? [...deals, ...deals] : deals).map((deal, idx) => {
            const hasSafeImg =
              Boolean(deal.image) &&
              !deal.image.includes('picsum.photos') &&
              !brokenImages[deal.id];

            return (
              <div
                key={`${deal.id}-${idx}`}
                className={`w-64 sm:w-72 shrink-0 snap-start rounded-xl p-2 flex items-center gap-2.5 border transition-colors ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/15 border-white/15'
                    : accent === 'ai'
                      ? 'bg-white hover:bg-indigo-50/70 border-indigo-200/80 shadow-xs'
                      : 'bg-slate-50/90 hover:bg-blue-50/60 border-slate-200/80'
                }`}
              >
                <Link
                  to={`/product/${deal.slug}`}
                  state={{ product: deal }}
                  className="w-10 h-10 rounded-lg bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden border border-slate-200/60"
                >
                  {hasSafeImg ? (
                    <img
                      src={deal.image}
                      alt={deal.provider}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [deal.id]: true }))
                      }
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : accent === 'ai' ? (
                    <Cpu size={18} className="text-indigo-600" />
                  ) : (
                    <CreditCard size={18} className="text-blue-600" />
                  )}
                </Link>

                <Link
                  to={`/product/${deal.slug}`}
                  state={{ product: deal }}
                  className="flex-1 min-w-0"
                >
                  <p
                    className={`text-xs font-bold truncate transition-colors ${
                      isDark
                        ? 'text-white hover:text-sky-200'
                        : 'text-slate-950 hover:text-blue-600'
                    }`}
                  >
                    {deal.name}
                  </p>
                  <p
                    className={`text-[11px] truncate tabular-nums ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {deal.provider}
                    {deal.couponCode
                      ? ` · Code: ${deal.couponCode}`
                      : deal.stat1Value
                        ? ` · ${deal.stat1Value}`
                        : ''}
                  </p>
                </Link>

                {deal.applyLink && deal.applyLink !== '#' ? (
                  <a
                    href={deal.applyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (deal.couponCode) {
                        void copyTextToClipboard(deal.couponCode);
                      }
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-white text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1 ${
                      accent === 'ai'
                        ? 'bg-violet-600 hover:bg-violet-500'
                        : 'bg-emerald-600 hover:bg-emerald-500'
                    }`}
                  >
                    <span>{getProductCtaLabel(deal, { compact: true })}</span>
                    <ExternalLink size={11} />
                  </a>
                ) : (
                  <Link
                    to={`/product/${deal.slug}`}
                    state={{ product: deal }}
                    className={`px-2.5 py-1.5 rounded-lg text-white text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1 ${
                      accent === 'ai'
                        ? 'bg-violet-600 hover:bg-violet-500'
                        : 'bg-emerald-600 hover:bg-emerald-500'
                    }`}
                  >
                    <span>View</span>
                    <ChevronRight size={11} />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ScrollingDealsStrip;
