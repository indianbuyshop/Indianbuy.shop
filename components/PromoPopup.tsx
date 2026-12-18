import React, { useState, useEffect } from 'react';
import { X, ArrowRight, CreditCard, Cpu, Sparkles, Landmark } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const PROMO_DISMISSED_KEY = 'indianbuy_promo_dismissed';

const EXCLUDED_PREFIXES = [
  '/products',
  '/tools',
  '/calculator',
  '/admin',
  '/compare',
  '/sitemap',
  '/about',
  '/faq',
  '/contact',
  '/privacy',
  '/terms',
  '/disclaimer',
  '/affiliate-disclosure',
  '/cookie-policy',
];

const PromoPopup = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsOpen(false);
    setIsVisible(false);

    try {
      if (sessionStorage.getItem(PROMO_DISMISSED_KEY) === '1') {
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    const isExcluded =
      location.pathname === '/' ||
      EXCLUDED_PREFIXES.some((prefix) => location.pathname.startsWith(prefix));
    if (isExcluded) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIsOpen(true);
      window.setTimeout(() => setIsVisible(true), 50);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  const handleClose = () => {
    try {
      sessionStorage.setItem(PROMO_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage access errors
    }
    setIsVisible(false);
    window.setTimeout(() => setIsOpen(false), 250);
  };

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-all duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/55 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />

      {/* Compact Modal Card */}
      <div
        className={`relative bg-white rounded-2xl shadow-2xl w-full max-w-xs sm:max-w-sm overflow-hidden transform transition-all duration-300 border border-slate-200/80 ${
          isVisible ? 'scale-100 translate-y-0 opacity-100' : 'scale-95 translate-y-4 opacity-0'
        }`}
      >
        {/* Compact Header */}
        <div className="bg-gradient-to-br from-[#090D1A] via-[#131B32] to-violet-950 px-5 py-4 text-white text-center relative overflow-hidden">
          <div className="absolute -top-8 -right-8 w-28 h-28 bg-violet-500/30 rounded-full blur-2xl pointer-events-none" />
          <button
            onClick={handleClose}
            aria-label="Close popup"
            className="absolute top-2.5 right-2.5 text-white/70 hover:text-white hover:bg-white/15 p-1.5 rounded-full transition-colors z-10"
          >
            <X size={16} strokeWidth={2.5} />
          </button>

          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 py-0.5 px-2.5 rounded-full bg-white/15 border border-white/20 text-[9px] font-extrabold tracking-widest uppercase mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Top Offers
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold leading-snug tracking-tight">
              Explore Smart{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-emerald-300">
                Deals &amp; Finance
              </span>
            </h2>
            <p className="text-slate-300 text-xs mt-1">
              Handpicked cards, demat, AI tools &amp; live deals.
            </p>
          </div>
        </div>

        {/* Compact Body */}
        <div className="p-4">
          <div className="grid grid-cols-2 gap-2.5 mb-3.5">
            <Link
              to="/products/credit-cards"
              onClick={handleClose}
              className="flex items-center gap-2.5 p-2.5 bg-slate-50 hover:bg-blue-50 border border-slate-100 hover:border-blue-200 rounded-xl transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <CreditCard size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">Credit Cards</p>
                <p className="text-[10px] text-slate-500">Lifetime Free</p>
              </div>
            </Link>

            <Link
              to="/products/finance"
              onClick={handleClose}
              className="flex items-center gap-2.5 p-2.5 bg-slate-50 hover:bg-violet-50 border border-slate-100 hover:border-violet-200 rounded-xl transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center text-violet-600 shrink-0 group-hover:bg-violet-600 group-hover:text-white transition-colors">
                <Landmark size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">Finance</p>
                <p className="text-[10px] text-slate-500">Loans &amp; Banking</p>
              </div>
            </Link>

            <Link
              to="/products/ai-tools"
              onClick={handleClose}
              className="flex items-center gap-2.5 p-2.5 bg-slate-50 hover:bg-emerald-50 border border-slate-100 hover:border-emerald-200 rounded-xl transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <Sparkles size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">AI Tools</p>
                <p className="text-[10px] text-slate-500">Live AI Offers</p>
              </div>
            </Link>

            <Link
              to="/products/software"
              onClick={handleClose}
              className="flex items-center gap-2.5 p-2.5 bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-200 rounded-xl transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <Cpu size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">Software</p>
                <p className="text-[10px] text-slate-500">Hosting &amp; SaaS</p>
              </div>
            </Link>
          </div>

          <Link
            to="/products?tab=deals"
            onClick={handleClose}
            className="flex w-full bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-700 hover:to-emerald-600 text-white font-bold py-2.5 rounded-xl text-xs transition-colors items-center justify-center gap-1.5 shadow-sm"
          >
            Explore All Deals <ArrowRight size={14} />
          </Link>

          <button
            onClick={handleClose}
            className="w-full mt-2 text-[11px] text-slate-400 hover:text-slate-600 font-medium transition-colors text-center"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
};

export default PromoPopup;