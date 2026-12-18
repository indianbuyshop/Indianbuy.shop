import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Landmark,
  TrendingUp,
  Shield,
  LineChart,
  ShoppingBag,
  Plane,
  Cpu,
  Shirt,
  Utensils,
  HeartPulse,
  Sparkles,
  Layers,
  Tag,
  Percent,
} from 'lucide-react';
import { Product } from '../types';

interface CategoryTheme {
  gradient: string;
  glow: string;
  badgeBg: string;
  iconBg: string;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
}

const CATEGORY_THEMES: Record<Product['type'], CategoryTheme> = {
  credit_card: {
    gradient: 'from-indigo-950 via-violet-900 to-slate-900',
    glow: 'bg-violet-400/25',
    badgeBg: 'bg-violet-500/90 text-white',
    iconBg: 'bg-violet-100 text-violet-700',
    Icon: CreditCard,
  },
  loan: {
    gradient: 'from-slate-900 via-blue-950 to-indigo-950',
    glow: 'bg-blue-400/25',
    badgeBg: 'bg-blue-500/90 text-white',
    iconBg: 'bg-blue-100 text-blue-700',
    Icon: Landmark,
  },
  banking: {
    gradient: 'from-slate-900 via-sky-950 to-indigo-950',
    glow: 'bg-sky-400/25',
    badgeBg: 'bg-sky-500/90 text-white',
    iconBg: 'bg-sky-100 text-sky-700',
    Icon: Landmark,
  },
  investment: {
    gradient: 'from-emerald-950 via-teal-900 to-slate-900',
    glow: 'bg-emerald-400/25',
    badgeBg: 'bg-emerald-500/90 text-white',
    iconBg: 'bg-emerald-100 text-emerald-700',
    Icon: TrendingUp,
  },
  insurance: {
    gradient: 'from-rose-950 via-slate-900 to-indigo-950',
    glow: 'bg-rose-400/25',
    badgeBg: 'bg-rose-500/90 text-white',
    iconBg: 'bg-rose-100 text-rose-700',
    Icon: Shield,
  },
  demat: {
    gradient: 'from-amber-950 via-slate-900 to-indigo-950',
    glow: 'bg-amber-400/25',
    badgeBg: 'bg-amber-500/90 text-slate-950',
    iconBg: 'bg-amber-100 text-amber-800',
    Icon: LineChart,
  },
  travel: {
    gradient: 'from-sky-900 via-cyan-900 to-slate-900',
    glow: 'bg-cyan-400/25',
    badgeBg: 'bg-cyan-400 text-slate-950',
    iconBg: 'bg-cyan-100 text-cyan-800',
    Icon: Plane,
  },
  electronics: {
    gradient: 'from-slate-900 via-indigo-950 to-blue-950',
    glow: 'bg-blue-400/25',
    badgeBg: 'bg-blue-500 text-white',
    iconBg: 'bg-indigo-100 text-indigo-700',
    Icon: Cpu,
  },
  fashion: {
    gradient: 'from-fuchsia-950 via-rose-900 to-slate-900',
    glow: 'bg-pink-400/25',
    badgeBg: 'bg-pink-500 text-white',
    iconBg: 'bg-pink-100 text-pink-700',
    Icon: Shirt,
  },
  food: {
    gradient: 'from-orange-950 via-amber-900 to-slate-900',
    glow: 'bg-amber-400/30',
    badgeBg: 'bg-amber-400 text-slate-950',
    iconBg: 'bg-orange-100 text-orange-700',
    Icon: Utensils,
  },
  health: {
    gradient: 'from-teal-950 via-emerald-900 to-slate-900',
    glow: 'bg-teal-400/25',
    badgeBg: 'bg-teal-400 text-slate-950',
    iconBg: 'bg-teal-100 text-teal-700',
    Icon: HeartPulse,
  },
  software: {
    gradient: 'from-violet-950 via-indigo-900 to-slate-900',
    glow: 'bg-indigo-400/30',
    badgeBg: 'bg-indigo-400 text-slate-950',
    iconBg: 'bg-indigo-100 text-indigo-700',
    Icon: Sparkles,
  },
  services: {
    gradient: 'from-slate-900 via-slate-800 to-blue-950',
    glow: 'bg-sky-400/20',
    badgeBg: 'bg-blue-500 text-white',
    iconBg: 'bg-slate-100 text-slate-700',
    Icon: Layers,
  },
  shopping: {
    gradient: 'from-rose-950 via-purple-950 to-slate-900',
    glow: 'bg-rose-400/25',
    badgeBg: 'bg-rose-500 text-white',
    iconBg: 'bg-rose-100 text-rose-700',
    Icon: ShoppingBag,
  },
  other: {
    gradient: 'from-slate-900 via-indigo-950 to-slate-900',
    glow: 'bg-indigo-400/20',
    badgeBg: 'bg-indigo-500 text-white',
    iconBg: 'bg-slate-100 text-slate-700',
    Icon: ShoppingBag,
  },
};

export function extractDealHighlight(title: string): string | null {
  if (!title) return null;
  const patterns = [
    /(?:up\s*to|flat|save|extra|get|enjoy)?\s*\d{1,2}%\s*off/i,
    /(?:flat|save|up\s*to|extra)?\s*(?:₹|rs\.?|inr)\s*[\d,]+\s*off/i,
    /buy\s*\d+\s*get\s*\d+/i,
    /free\s+(?:shipping|delivery|gift|trial)/i,
    /starting\s+at\s+(?:₹|rs\.?)\s*[\d,]+/i,
  ];
  for (const regex of patterns) {
    const match = title.match(regex);
    if (match && match[0]) {
      return match[0].replace(/\s+/g, ' ').trim().toUpperCase();
    }
  }
  return null;
}

function getInitials(label: string): string {
  const words = (label || 'IB')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'IB';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

interface ProductVisualProps {
  product: Product;
  variant?: 'card' | 'compact' | 'hero';
  className?: string;
  topLeft?: React.ReactNode;
  topRight?: React.ReactNode;
  bottomLeft?: React.ReactNode;
  bottomRight?: React.ReactNode;
}

const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  variant = 'card',
  className = '',
  topLeft,
  topRight,
  bottomLeft,
  bottomRight,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [product.image]);

  const theme = CATEGORY_THEMES[product.type] || CATEGORY_THEMES.shopping;
  const Icon = theme.Icon;

  const isBrandLogo = product.source === 'cuelinks_campaign';
  const isDealLogo = product.source === 'cuelinks_offer';
  const useLogoStage = isBrandLogo || isDealLogo;
  const hasValidImage = Boolean(product.image && product.image.trim().length > 0 && !imgError);
  const dealHighlight = isDealLogo ? extractDealHighlight(product.name) : null;

  const heightClass =
    variant === 'hero'
      ? 'min-h-[160px] sm:min-h-[190px]'
      : variant === 'compact'
        ? 'h-28 sm:h-32'
        : 'h-32 sm:h-36';

  const hasTopOverlay = Boolean(topLeft || topRight);
  const autoDealHighlight =
    dealHighlight && variant !== 'hero' && !bottomLeft && !bottomRight && !topRight
      ? dealHighlight
      : null;
  const hasBottomOverlay = Boolean(bottomLeft || bottomRight || autoDealHighlight);

  // Full-bleed curated editorial photo
  if (!useLogoStage && hasValidImage) {
    return (
      <div className={`relative w-full ${className || heightClass} overflow-hidden bg-slate-900`}>
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-slate-950/20" />

        {hasTopOverlay && (
          <div className="absolute top-1.5 left-2 right-2 flex justify-between items-start gap-2 z-10">
            <div className="min-w-0 max-w-[75%]">{topLeft}</div>
            <div className="flex-shrink-0">{topRight}</div>
          </div>
        )}

        {(bottomLeft || bottomRight) && (
          <div className="absolute bottom-1.5 left-2 right-2 flex items-end justify-between gap-2 z-10">
            <div className={`min-w-0 ${bottomRight ? 'max-w-[70%]' : 'max-w-full'}`}>{bottomLeft}</div>
            {bottomRight && <div className="flex-shrink-0">{bottomRight}</div>}
          </div>
        )}
      </div>
    );
  }

  // Fit-to-Column Brand / Deal Image Stage (prominent, crisp, and well-proportioned)
  if (hasValidImage) {
    const imgPadClass =
      hasTopOverlay && hasBottomOverlay
        ? 'px-4 pt-6 pb-5 sm:px-5'
        : hasTopOverlay
          ? 'px-4 pt-6 pb-2 sm:px-5'
          : hasBottomOverlay
            ? 'px-4 pt-2 pb-5 sm:px-5'
            : 'p-3 sm:p-4';

    const imgSizingClass =
      hasTopOverlay || hasBottomOverlay
        ? 'w-full h-full max-w-[180px] sm:max-w-[205px] max-h-[68px] sm:max-h-[78px] object-contain transition-transform duration-500 group-hover:scale-105'
        : 'w-full h-full max-w-[85%] max-h-[85%] object-contain transition-transform duration-500 group-hover:scale-105';

    return (
      <div
        className={`relative w-full ${className || heightClass} overflow-hidden bg-gradient-to-b from-white via-white to-slate-50 border-b border-slate-100 flex items-center justify-center select-none`}
      >
        {/* Top Overlay Slot */}
        {hasTopOverlay && (
          <div className="absolute top-1.5 left-2 right-2 flex justify-between items-start gap-2 z-20">
            <div className="min-w-0 max-w-[75%]">{topLeft}</div>
            <div className="flex-shrink-0">{topRight}</div>
          </div>
        )}

        {/* Crisp Brand / Product Logo */}
        <div className={`w-full h-full flex items-center justify-center ${imgPadClass}`}>
          <img
            src={product.image}
            alt={product.source === 'cuelinks_campaign' ? product.name : product.provider || product.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={imgSizingClass}
          />
        </div>

        {/* Bottom Overlay Slot */}
        {hasBottomOverlay && (
          <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between gap-2 z-20">
            <div className="min-w-0 max-w-[68%]">
              {bottomLeft ||
                (autoDealHighlight ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 font-black text-[9px] tracking-wide shadow-sm">
                    <Percent size={9} strokeWidth={3} />
                    {autoDealHighlight}
                  </span>
                ) : null)}
            </div>
            <div className="flex-shrink-0 flex items-center gap-1.5">
              {bottomRight}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Branded Full-Column Fallback when no external image is available
  const fallbackPadClass =
    hasTopOverlay && (bottomLeft || bottomRight)
      ? 'px-3 pt-6 pb-5'
      : hasTopOverlay
        ? 'px-3 pt-6 pb-2'
        : bottomLeft || bottomRight
          ? 'px-3 pt-2 pb-5'
          : 'p-3';

  return (
    <div
      className={`relative w-full ${className || heightClass} overflow-hidden bg-gradient-to-br ${theme.gradient} flex flex-col items-center justify-center ${fallbackPadClass} select-none`}
    >
      <div
        className={`absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl ${theme.glow} pointer-events-none`}
      />
      <div
        className="absolute -bottom-10 -left-10 w-28 h-28 rounded-full blur-3xl bg-white/10 pointer-events-none"
      />

      {hasTopOverlay && (
        <div className="absolute top-1.5 left-2 right-2 flex justify-between items-start gap-2 z-20">
          <div className="min-w-0 max-w-[75%]">{topLeft}</div>
          <div className="flex-shrink-0">{topRight}</div>
        </div>
      )}

      <div className="relative z-10 flex flex-col items-center justify-center gap-1.5 w-full px-2">
        <div className="w-full max-w-[215px] bg-white/95 rounded-xl shadow-md ring-1 ring-white/80 flex items-center justify-center gap-2.5 px-3 py-2.5 transition-transform duration-500 group-hover:scale-105">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-black text-sm shrink-0 ${theme.iconBg}`}>
            {getInitials(product.source === 'cuelinks_campaign' ? product.name : product.provider || product.name)}
          </div>
          <div className="text-left min-w-0">
            <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate leading-tight">
              {product.source === 'cuelinks_campaign' ? product.name : product.provider || product.name}
            </p>
            <p className="text-[9px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1 truncate">
              <Icon size={9} />
              {product.categoryNames?.[0] || product.type.replace('_', ' ')}
            </p>
          </div>
        </div>

        {autoDealHighlight && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-300 text-slate-950 font-black text-[10px] tracking-wide shadow-sm">
            <Percent size={10} strokeWidth={3} />
            {autoDealHighlight}
          </span>
        )}
      </div>

      {(bottomLeft || bottomRight) && (
        <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between gap-2 z-20">
          <div className="min-w-0 max-w-[70%]">{bottomLeft}</div>
          <div className="flex-shrink-0">{bottomRight}</div>
        </div>
      )}
    </div>
  );
};

export default ProductVisual;
