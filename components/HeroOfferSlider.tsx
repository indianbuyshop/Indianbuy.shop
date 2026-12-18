import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Copy,
  Check,
  Ticket,
  Clock,
  Tag,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { Product } from '../types';
import ProductVisual, { extractDealHighlight } from './ProductVisual';
import { getProductCtaLabel } from '../utils/cta';

interface HeroOfferSliderProps {
  deals: Product[];
  loading: boolean;
  onCopyCode: (code: string, id: string) => void;
  copiedId: string | null;
  offersTotal: number;
}

const HeroOfferSlider: React.FC<HeroOfferSliderProps> = ({
  deals,
  loading,
  onCopyCode,
  copiedId,
  offersTotal,
}) => {
  const slides = deals.slice(0, 6);
  const usingLiveDeals = slides.length > 0;
  const totalSlides = slides.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setCurrentIndex(0);
  }, [usingLiveDeals, totalSlides]);

  useEffect(() => {
    if (isPaused || totalSlides <= 1) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused, totalSlides]);

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const diff = touchStartX.current - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) goToNext();
        else goToPrev();
      }
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  if (loading && !usingLiveDeals) {
    return (
      <div className="w-full rounded-2xl bg-white/10 border border-white/15 p-3.5 sm:p-5 animate-pulse min-h-[150px] sm:min-h-[180px] flex flex-col justify-between">
        <div className="flex gap-2">
          <div className="h-4 w-24 bg-white/15 rounded-full" />
          <div className="h-4 w-16 bg-white/15 rounded-full" />
        </div>
        <div className="space-y-2 my-3">
          <div className="h-5 w-3/4 bg-white/15 rounded-lg" />
          <div className="h-3.5 w-1/2 bg-white/10 rounded-lg" />
        </div>
        <div className="flex gap-2.5">
          <div className="h-8 w-28 bg-white/20 rounded-lg" />
          <div className="h-8 w-20 bg-white/10 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!usingLiveDeals) {
    return null;
  }

  return (
    <div
      className="relative w-full select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slider Viewport */}
      <div className="overflow-hidden rounded-xl sm:rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-md shadow-[0_14px_35px_rgba(0,0,0,0.3)]">
        {(() => {
            const deal = slides[currentIndex] || slides[0];
            const highlight = extractDealHighlight(deal.name);
            return (
              <div
                key={deal.id}
                className="grid grid-cols-1 md:grid-cols-12 items-stretch transition-opacity duration-300"
              >
                {/* Visual Panel (Top on mobile, Right on desktop) */}
                <div className="md:col-span-4 md:order-2 relative">
                  <Link
                    to={`/product/${deal.slug}`}
                    state={{ product: deal }}
                    className="block h-full"
                  >
                    <ProductVisual
                      product={deal}
                      variant="compact"
                      className="h-28 sm:h-32 md:h-full md:min-h-[175px]"
                      topLeft={
                        <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider bg-slate-900/90 text-white px-2 py-0.5 rounded-full shadow-sm">
                          <Tag size={9} /> {deal.provider}
                        </span>
                      }
                      topRight={
                        deal.endDate ? (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-slate-900/85 text-white px-2 py-0.5 rounded-full shadow-sm">
                            <Clock size={9} /> {deal.endDate}
                          </span>
                        ) : null
                      }
                    />
                  </Link>
                </div>

                {/* Offer Content (Bottom on mobile, Left on desktop) */}
                <div className="md:col-span-8 md:order-1 p-3 sm:p-4 lg:p-5 flex flex-col justify-between text-left">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider bg-rose-500/20 text-rose-200 border border-rose-400/30 px-2 py-0.5 rounded-full">
                        <Sparkles size={10} /> Hot Deal #{currentIndex + 1}
                      </span>
                      {highlight && (
                        <span className="inline-flex items-center text-[9px] sm:text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full shadow-sm">
                          {highlight}
                        </span>
                      )}
                      {offersTotal > 0 && (
                        <span className="hidden sm:inline-flex items-center text-[11px] font-semibold text-slate-300">
                          • {offersTotal.toLocaleString()} live offers
                        </span>
                      )}
                    </div>

                    <Link to={`/product/${deal.slug}`} state={{ product: deal }}>
                      <h2 className="text-sm sm:text-lg lg:text-xl font-extrabold text-white leading-snug tracking-tight hover:text-emerald-300 transition-colors line-clamp-2 mb-1">
                        {deal.name}
                      </h2>
                    </Link>

                    <p className="text-[11px] sm:text-xs text-slate-300 line-clamp-1 sm:line-clamp-2 leading-relaxed mb-2.5">
                      {deal.features[0] || deal.description}
                    </p>
                  </div>

                  {/* Coupon + Actions */}
                  <div className="space-y-2">
                    {deal.couponCode && (
                      <button
                        type="button"
                        onClick={() => onCopyCode(deal.couponCode!, deal.id)}
                        className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-start gap-2.5 px-2.5 py-1.5 rounded-lg border border-dashed border-amber-300/70 bg-amber-400/15 hover:bg-amber-400/25 transition-colors text-left"
                      >
                        <span className="flex items-center gap-1.5 font-mono font-extrabold text-[11px] sm:text-xs text-amber-200">
                          <Ticket size={12} className="text-amber-300" />
                          {deal.couponCode}
                        </span>
                        <span className="text-[10px] font-bold bg-amber-300 text-slate-950 px-1.5 py-0.5 rounded flex items-center gap-1">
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

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={deal.applyLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          if (deal.couponCode) {
                            onCopyCode(deal.couponCode, deal.id);
                          }
                        }}
                        className="inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold text-xs px-3.5 py-2 rounded-lg shadow-md shadow-violet-900/40 whitespace-nowrap transition-all"
                      >
                        {getProductCtaLabel(deal)}
                        <ExternalLink size={12} />
                      </a>
                      <Link
                        to={`/product/${deal.slug}`}
                        state={{ product: deal }}
                        className="inline-flex items-center justify-center gap-1 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-xs px-3 py-2 rounded-lg transition-all"
                      >
                        Details
                      </Link>
                      <Link
                        to="/products?tab=deals"
                        className="hidden lg:inline-flex items-center gap-1 text-xs font-bold text-emerald-300 hover:text-emerald-200 ml-1"
                      >
                        All Deals <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
      </div>

      {/* Controls Bar: Dots + Prev/Next */}
      {totalSlides > 1 && (
        <div className="flex items-center justify-between mt-2 px-1">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Offer slides">
            {Array.from({ length: totalSlides }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={idx === currentIndex}
                aria-label={`Show offer slide ${idx + 1}`}
                onClick={() => setCurrentIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentIndex
                    ? 'w-6 bg-emerald-400'
                    : 'w-1.5 bg-white/30 hover:bg-white/50'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={goToPrev}
              aria-label="Previous offer"
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={goToNext}
              aria-label="Next offer"
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HeroOfferSlider;
