import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Cpu,
  CreditCard,
  Gamepad2,
  Gift,
  GraduationCap,
  Heart,
  HeartPulse,
  Home,
  Landmark,
  Laptop,
  Layers,
  LayoutGrid,
  Plane,
  Shirt,
  Smartphone,
  Sparkles,
  Star,
  Tag,
  Trophy,
  Utensils,
} from 'lucide-react';
import { CategoryMeta } from '../data/categories';

interface CategoryBadgeCarouselProps {
  categories: CategoryMeta[];
  activeSlug?: string;
  loading?: boolean;
  getCount: (cat: CategoryMeta) => number;
  onSelect: (slug: string | null) => void;
}

function renderBadgeIcon(iconKey: string) {
  switch (iconKey) {
    case 'credit-card':
      return <CreditCard size={13} />;
    case 'landmark':
      return <Landmark size={13} />;
    case 'sparkles':
      return <Sparkles size={13} />;
    case 'cpu':
      return <Cpu size={13} />;
    case 'graduation-cap':
      return <GraduationCap size={13} />;
    case 'shirt':
      return <Shirt size={13} />;
    case 'laptop':
      return <Laptop size={13} />;
    case 'smartphone':
      return <Smartphone size={13} />;
    case 'plane':
      return <Plane size={13} />;
    case 'heart-pulse':
      return <HeartPulse size={13} />;
    case 'home':
      return <Home size={13} />;
    case 'utensils':
      return <Utensils size={13} />;
    case 'layers':
      return <Layers size={13} />;
    case 'trophy':
      return <Trophy size={13} />;
    case 'heart':
      return <Heart size={13} />;
    case 'gift':
      return <Gift size={13} />;
    case 'gamepad':
      return <Gamepad2 size={13} />;
    case 'star':
      return <Star size={13} />;
    case 'book-open':
      return <BookOpen size={13} />;
    default:
      return <Tag size={13} />;
  }
}

const CategoryBadgeCarousel: React.FC<CategoryBadgeCarouselProps> = ({
  categories,
  activeSlug,
  loading = false,
  getCount,
  onSelect,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanScrollLeft(track.scrollLeft > 4);
    setCanScrollRight(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    const rafId = window.requestAnimationFrame(updateScrollState);
    const track = trackRef.current;
    if (!track) {
      return () => window.cancelAnimationFrame(rafId);
    }

    const handleScroll = () => updateScrollState();
    track.addEventListener('scroll', handleScroll, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => updateScrollState());
      observer.observe(track);
    } else {
      window.addEventListener('resize', updateScrollState);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      track.removeEventListener('scroll', handleScroll);
      if (observer) observer.disconnect();
      else window.removeEventListener('resize', updateScrollState);
    };
  }, [categories, loading, updateScrollState]);

  // Smoothly center the active category badge horizontally without shifting vertical scroll
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (!activeSlug) {
      if (track.scrollLeft > 0) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      }
      return;
    }
    const activeEl = itemRefs.current[activeSlug];
    if (!activeEl) return;

    const targetLeft = activeEl.offsetLeft - track.clientWidth / 2 + activeEl.clientWidth / 2;
    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [activeSlug, categories.length]);

  const scrollByDirection = (direction: 'left' | 'right') => {
    const track = trackRef.current;
    if (!track) return;
    const distance = Math.max(240, Math.round(track.clientWidth * 0.65));
    track.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  if (!loading && categories.length === 0) {
    return null;
  }

  return (
    <nav aria-label="Filter by category" className="relative z-10">
      <div className="relative flex items-center">
        {/* Left fade & arrow */}
        {canScrollLeft && (
          <>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-14 bg-gradient-to-r from-[#090D1A] via-[#090D1A]/85 to-transparent z-10" />
            <button
              type="button"
              onClick={() => scrollByDirection('left')}
              aria-label="Scroll categories left"
              className="hidden sm:flex absolute left-0 z-20 w-8 h-8 rounded-full bg-[#151E36] hover:bg-violet-600 text-white border border-white/20 shadow-lg items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <ChevronLeft size={16} />
            </button>
          </>
        )}

        {/* Scrollable badge track */}
        <div
          ref={trackRef}
          className="relative flex items-center gap-2 overflow-x-auto snap-x snap-mandatory scrollbar-hide py-1.5 px-0.5 w-full"
        >
          {loading && categories.length === 0 ? (
            Array.from({ length: 9 }).map((_, idx) => (
              <div
                key={idx}
                className="shrink-0 h-9 w-28 sm:w-32 rounded-full bg-white/10 border border-white/10 animate-pulse"
              />
            ))
          ) : (
            <>
              <button
                type="button"
                aria-pressed={!activeSlug}
                onClick={() => onSelect(null)}
                className={`shrink-0 snap-start inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border text-xs font-bold whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                  !activeSlug
                    ? 'bg-white text-slate-950 border-white shadow-md shadow-violet-950/30 ring-2 ring-violet-400/60'
                    : 'bg-white/[0.08] hover:bg-white/[0.16] text-slate-100 border-white/15'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    !activeSlug
                      ? 'bg-[#090D1A] text-emerald-300'
                      : 'bg-white/10 text-emerald-300'
                  }`}
                >
                  <LayoutGrid size={13} />
                </span>
                <span>All Categories</span>
                <span
                  className={`text-[10px] font-extrabold tabular-nums px-1.5 py-0.5 rounded-full ${
                    !activeSlug
                      ? 'bg-violet-100 text-violet-800'
                      : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {categories.length}
                </span>
              </button>

              {categories.map((cat) => {
                const isActive = activeSlug === cat.slug;
                const count = getCount(cat);
                return (
                  <button
                    key={cat.slug}
                    ref={(el) => {
                      itemRefs.current[cat.slug] = el;
                    }}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onSelect(isActive ? null : cat.slug)}
                    className={`shrink-0 snap-start inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border text-xs font-bold whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                      isActive
                        ? 'bg-white text-slate-950 border-white shadow-md shadow-violet-950/30 ring-2 ring-violet-400/60'
                        : 'bg-white/[0.08] hover:bg-white/[0.16] text-slate-100 border-white/15'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full bg-gradient-to-br ${cat.gradient} text-white flex items-center justify-center shrink-0 shadow-xs`}
                    >
                      {renderBadgeIcon(cat.iconKey)}
                    </span>
                    <span>{cat.name}</span>
                    {count > 0 && (
                      <span
                        className={`text-[10px] font-extrabold tabular-nums px-1.5 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-violet-100 text-violet-800'
                            : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </>
          )}
        </div>

        {/* Right fade & arrow */}
        {canScrollRight && (
          <>
            <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-14 bg-gradient-to-l from-[#090D1A] via-[#090D1A]/85 to-transparent z-10" />
            <button
              type="button"
              onClick={() => scrollByDirection('right')}
              aria-label="Scroll categories right"
              className="hidden sm:flex absolute right-0 z-20 w-8 h-8 rounded-full bg-[#151E36] hover:bg-violet-600 text-white border border-white/20 shadow-lg items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <ChevronRight size={16} />
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default CategoryBadgeCarousel;
