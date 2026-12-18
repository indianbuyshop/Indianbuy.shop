import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ExternalLink, Flame, Tag } from 'lucide-react';
import { Product } from '../types';
import {
  INDIA_COUNTRY_ID,
  fetchCuelinksCampaigns,
  fetchCuelinksOffers,
  matchesCategoryIds,
} from '../services/cuelinksService';
import ProductVisual from './ProductVisual';
import { getProductCtaLabel } from '../utils/cta';
import { copyTextToClipboard } from '../utils/clipboard';

interface TopOffersImageSliderProps {
  selectedCategoryId?: number | null;
  categoryIds?: number[];
  activeTab?: 'brands' | 'deals' | 'finance';
  ready?: boolean;
}

const topSliderCache = new Map<string, Product[]>();

const TopOffersImageSlider: React.FC<TopOffersImageSliderProps> = ({
  selectedCategoryId = null,
  categoryIds,
  activeTab = 'brands',
  ready = true,
}) => {
  const [topOffers, setTopOffers] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const effectiveCategories =
    categoryIds && categoryIds.length > 0
      ? categoryIds
      : selectedCategoryId
        ? [selectedCategoryId]
        : activeTab === 'finance'
          ? [5, 20]
          : undefined;

  const cacheKey = `${activeTab}-${effectiveCategories?.join(',') || 'all'}`;

  useEffect(() => {
    if (!ready) {
      setTopOffers([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const cached = topSliderCache.get(cacheKey);
    if (cached) {
      setTopOffers(cached);
      setActiveIndex(0);
      setLoading(false);
      return;
    }

    setTopOffers([]);
    setLoading(true);
    Promise.allSettled([
      fetchCuelinksOffers({
        page: 1,
        perPage: 16,
        categories: effectiveCategories,
      }),
      fetchCuelinksCampaigns({
        page: 1,
        perPage: 16,
        categories: effectiveCategories,
        countryId: INDIA_COUNTRY_ID,
      }),
    ]).then(async ([offersRes, campaignsRes]) => {
      if (cancelled) return;

      const liveOffers =
        offersRes.status === 'fulfilled' ? offersRes.value.products : [];
      let liveCampaigns =
        campaignsRes.status === 'fulfilled' ? campaignsRes.value.products : [];

      // If this specific category has fewer than 5 items with India-only filter, check global brands in the same category
      if (effectiveCategories && liveOffers.length + liveCampaigns.length < 5 && !cancelled) {
        const globalRes = await fetchCuelinksCampaigns({
          page: 1,
          perPage: 16,
          categories: effectiveCategories,
        }).catch(() => ({ products: [] as Product[] }));
        liveCampaigns = [...liveCampaigns, ...globalRes.products];
      }

      if (cancelled) return;

      const pool: Product[] = [];
      const seen = new Set<string>();
      const pushUnique = (item: Product) => {
        if (!seen.has(item.id) && matchesCategoryIds(item, effectiveCategories)) {
          seen.add(item.id);
          pool.push(item);
        }
      };

      // Prioritize items with real product/brand images first (strictly live API items)
      const combined = [...liveOffers, ...liveCampaigns];
      combined
        .filter((p) => p.image && !p.image.includes('picsum.photos'))
        .forEach(pushUnique);
      combined.forEach(pushUnique);

      const onlyFive = pool.slice(0, 5);
      topSliderCache.set(cacheKey, onlyFive);
      setTopOffers(onlyFive);
      setActiveIndex(0);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [cacheKey, ready]);

  const scrollToSlide = (idx: number) => {
    const track = trackRef.current;
    if (!track || topOffers.length === 0) return;
    const clamped = ((idx % topOffers.length) + topOffers.length) % topOffers.length;
    setActiveIndex(clamped);
    const card = track.children[clamped] as HTMLElement | undefined;
    if (card) {
      track.scrollTo({
        left: card.offsetLeft - track.offsetLeft,
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    if (isPaused || topOffers.length <= 1) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % topOffers.length;
        const track = trackRef.current;
        const card = track?.children[next] as HTMLElement | undefined;
        if (track && card) {
          track.scrollTo({
            left: card.offsetLeft - track.offsetLeft,
            behavior: 'smooth',
          });
        }
        return next;
      });
    }, 4500);

    return () => window.clearInterval(timer);
  }, [isPaused, topOffers.length]);

  if (!loading && topOffers.length === 0) {
    return null;
  }

  return (
    <div
      className="pt-2.5 border-t border-white/10"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Minimal Header Row */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 bg-violet-500/20 text-violet-200 border border-violet-400/35 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider">
            <Flame size={11} className="text-emerald-300" fill="currentColor" />
            Top {topOffers.length || 5} Offers
          </span>
        </div>

        <div className="flex items-center gap-2">
          {topOffers.length > 1 && (
            <div className="flex items-center gap-1" role="tablist" aria-label="Top 5 offers">
              {topOffers.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Offer ${idx + 1}`}
                  onClick={() => scrollToSlide(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activeIndex ? 'w-5 bg-emerald-400' : 'w-1.5 bg-white/30 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex - 1)}
              aria-label="Previous top offer"
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex + 1)}
              aria-label="Next top offer"
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Top 5 Product-Image Slider Track */}
      {loading ? (
        <div className="flex gap-3 overflow-hidden">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="w-[72vw] max-w-[260px] sm:w-[245px] shrink-0 h-40 rounded-2xl bg-white/10 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div
          ref={trackRef}
          className="flex items-stretch gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-1"
        >
          {topOffers.map((offer, idx) => (
            <div
              key={offer.id}
              className="w-[72vw] max-w-[260px] sm:w-[245px] shrink-0 snap-start group rounded-2xl overflow-hidden bg-white text-slate-900 border border-white/20 shadow-lg flex flex-col"
            >
              <Link to={`/product/${offer.slug}`} state={{ product: offer }} className="block">
                <ProductVisual
                  product={offer}
                  variant="compact"
                  className="h-28 sm:h-32"
                  topLeft={
                    <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider bg-slate-950/80 text-white px-2 py-0.5 rounded-full border border-white/20">
                      #{idx + 1} · {offer.provider}
                    </span>
                  }
                />
              </Link>

              <div className="px-3 py-2.5 flex items-center justify-between gap-2 bg-white mt-auto">
                <Link
                  to={`/product/${offer.slug}`}
                  state={{ product: offer }}
                  className="min-w-0 flex-1"
                >
                  <p className="text-xs font-extrabold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                    {offer.name}
                  </p>
                  <p className="text-[11px] text-slate-500 font-semibold truncate flex items-center gap-1">
                    <Tag size={10} className="text-rose-500 shrink-0" />
                    {offer.couponCode ? `Code: ${offer.couponCode}` : offer.stat1Value || offer.provider}
                  </p>
                </Link>

                <a
                  href={offer.applyLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (offer.couponCode) {
                      void copyTextToClipboard(offer.couponCode);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold text-[11px] inline-flex items-center gap-1 whitespace-nowrap shrink-0 shadow-xs"
                >
                  <span>{getProductCtaLabel(offer, { compact: true })}</span>
                  <ExternalLink size={11} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TopOffersImageSlider;
