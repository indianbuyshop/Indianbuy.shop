import React from 'react';
import { BRAND_ICON_192_PATH, BRAND_NAME } from '../config/brand';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  tone?: 'light' | 'dark';
  showDomain?: boolean;
  showText?: boolean;
  className?: string;
}

const ICON_SIZES = {
  sm: 'w-9 h-9 rounded-xl',
  md: 'w-10 h-10 sm:w-11 sm:h-11 rounded-xl',
  lg: 'w-12 h-12 rounded-2xl',
};

const TEXT_SIZES = {
  sm: 'text-lg sm:text-xl',
  md: 'text-[21px] sm:text-2xl xl:text-[26px]',
  lg: 'text-2xl sm:text-3xl',
};

/**
 * Reusable IndianBuy emblem + wordmark.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  tone = 'light',
  showDomain: _showDomain = false,
  showText = true,
  className = '',
}) => {
  const isDarkSurface = tone === 'dark';

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 select-none ${className}`}>
      <span
        className={`${ICON_SIZES[size]} bg-[#090d1a] relative overflow-hidden inline-flex items-center justify-center shadow-md shadow-violet-600/25 ring-1 ${
          isDarkSurface ? 'ring-white/20' : 'ring-violet-600/25'
        } shrink-0`}
        aria-hidden="true"
      >
        <img
          src={BRAND_ICON_192_PATH}
          alt=""
          width={48}
          height={48}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </span>

      {showText && (
        <span className="flex flex-col leading-none">
          <span
            className={`${TEXT_SIZES[size]} font-extrabold tracking-tight whitespace-nowrap ${
              isDarkSurface ? 'text-white' : 'text-slate-950'
            }`}
          >
            Indian
            <span className={isDarkSurface ? 'text-violet-300' : 'text-violet-600'}>Buy</span>
          </span>
          <span className="sr-only">{BRAND_NAME}</span>
        </span>
      )}
    </span>
  );
};

export default BrandLogo;
