import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Calculator,
  CreditCard,
  ShoppingBag,
  Home as HomeIcon,
  Tag,
  Download,
  Smartphone,
  Search,
  Sparkles,
  Cpu,
  Ticket,
  BookOpen,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import PromoPopup from './PromoPopup';
import BrandLogo from './BrandLogo';
import { BRAND_DEVELOPER, BRAND_EMAIL, BRAND_NAME, SITE_URL } from '../config/brand';
import { addRecentSearch } from '../utils/searchHistory';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isHeaderSearchOpen, setIsHeaderSearchOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;
    if (isStandalone) {
      setIsInstalled(true);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      toast.success(`${BRAND_NAME} App installed on your device!`);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (isHeaderSearchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [isHeaderSearchOpen]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      return;
    }
    setShowInstallModal(true);
  };

  const handleHeaderSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = headerQuery.trim();
    if (!trimmed) return;
    addRecentSearch(trimmed);
    setIsHeaderSearchOpen(false);
    setIsMenuOpen(false);
    navigate(`/products?q=${encodeURIComponent(trimmed)}`);
  };

  const searchParams = new URLSearchParams(location.search);
  const currentTab = searchParams.get('tab');
  const isCouponsParam = searchParams.get('coupons') === '1';

  const isDealsActive =
    location.pathname.startsWith('/products') && currentTab === 'deals' && !isCouponsParam;
  const isCouponsActive =
    location.pathname.startsWith('/products') && currentTab === 'deals' && isCouponsParam;
  const isFinanceActive =
    location.pathname.startsWith('/products') &&
    (currentTab === 'finance' || location.pathname === '/products/credit-cards');
  const isAiActive = location.pathname === '/products/ai-tools';
  const isSoftwareActive = location.pathname === '/products/software';
  const isProductsActive =
    location.pathname.startsWith('/products') &&
    !isDealsActive &&
    !isCouponsActive &&
    !isFinanceActive &&
    !isAiActive &&
    !isSoftwareActive;
  const isToolsActive =
    location.pathname.startsWith('/tools') || location.pathname.startsWith('/calculator');

  const navLinkCls = (active: boolean) =>
    `px-2 xl:px-2.5 py-1.5 rounded-lg text-[12px] xl:text-[12.5px] font-semibold whitespace-nowrap transition-colors ${
      active
        ? 'bg-violet-50 text-violet-700 font-bold'
        : 'text-slate-600 hover:text-violet-700 hover:bg-slate-50'
    }`;

  const pwaBuilderApkUrl = `https://www.pwabuilder.com/reportcard?site=${encodeURIComponent(SITE_URL)}`;

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F6F7FB] font-sans pb-16 md:pb-0 overflow-x-hidden">
      {/* Sticky Fintech Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-5">
          <div className="flex justify-between items-center h-16 gap-2">
            {/* Logo */}
            <Link to="/" aria-label={`${BRAND_NAME} Home`} className="flex items-center shrink-0 group">
              <BrandLogo size="md" tone="light" />
            </Link>

            {/* Desktop Navigation */}
            <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1">
              <Link to="/" className={navLinkCls(location.pathname === '/')}>
                Home
              </Link>
              <Link to="/products?tab=brands" className={navLinkCls(isProductsActive)}>
                All Products
              </Link>
              <Link to="/products?tab=deals" className={navLinkCls(isDealsActive)}>
                Shopping Deals
              </Link>
              <Link to="/products?tab=deals&coupons=1" className={navLinkCls(isCouponsActive)}>
                Coupons
              </Link>
              <Link to="/products?tab=finance" className={navLinkCls(isFinanceActive)}>
                Finance &amp; Cards
              </Link>
              <Link to="/products/ai-tools" className={navLinkCls(isAiActive)}>
                AI Tools
              </Link>
              <Link to="/products/software" className={navLinkCls(isSoftwareActive)}>
                Software
              </Link>
              <Link to="/tools" className={navLinkCls(isToolsActive)}>
                Calculators
              </Link>
              <Link to="/blog" className={navLinkCls(location.pathname.startsWith('/blog'))}>
                Blog
              </Link>
            </nav>

            {/* Right Actions: Expandable Search + Get App + Mobile Menu */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsHeaderSearchOpen((prev) => !prev)}
                aria-label="Toggle quick search"
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-violet-50 text-slate-700 hover:text-violet-700 flex items-center justify-center transition-colors"
              >
                {isHeaderSearchOpen ? <X size={17} /> : <Search size={17} />}
              </button>

              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#0E1529] to-violet-700 hover:from-violet-700 hover:to-emerald-600 text-white px-3.5 py-2 rounded-xl font-bold transition-all text-xs shadow-xs"
              >
                <Download size={13} />
                <span>{isInstalled ? 'Android APK' : 'Get App'}</span>
              </button>

              {/* Mobile & Tablet Menu Button */}
              <button
                type="button"
                className="lg:hidden w-9 h-9 text-slate-700 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label="Toggle Menu"
              >
                {isMenuOpen ? <X size={19} /> : <Menu size={19} />}
              </button>
            </div>
          </div>

          {/* Expandable Quick Search Bar */}
          {isHeaderSearchOpen && (
            <div className="pb-3 pt-1 animate-fade-in-up">
              <form onSubmit={handleHeaderSearchSubmit} className="relative flex items-center gap-2">
                <div className="relative flex-1">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={headerQuery}
                    onChange={(e) => setHeaderQuery(e.target.value)}
                    placeholder="Search brands, coupons, credit cards, AI tools, or calculators..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-violet-500 focus:bg-white focus:outline-none text-xs sm:text-sm text-slate-900"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs sm:text-sm shrink-0 transition-colors"
                >
                  Search
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Mobile / Tablet Dropdown Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 shadow-xl max-h-[80vh] overflow-y-auto">
            <div className="px-4 py-3 grid grid-cols-2 gap-1.5 text-xs font-semibold">
              <Link
                to="/"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 hover:bg-violet-50 hover:text-violet-700"
                onClick={() => setIsMenuOpen(false)}
              >
                <HomeIcon size={15} className="text-violet-600" /> Home
              </Link>
              <Link
                to="/products?tab=brands"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 hover:bg-violet-50 hover:text-violet-700"
                onClick={() => setIsMenuOpen(false)}
              >
                <ShoppingBag size={15} className="text-violet-600" /> All Products
              </Link>
              <Link
                to="/products?tab=deals"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 hover:bg-emerald-50 hover:text-emerald-700"
                onClick={() => setIsMenuOpen(false)}
              >
                <Tag size={15} className="text-emerald-600" /> Shopping Deals
              </Link>
              <Link
                to="/products?tab=deals&coupons=1"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 hover:bg-amber-50 hover:text-amber-700"
                onClick={() => setIsMenuOpen(false)}
              >
                <Ticket size={15} className="text-amber-600" /> Coupons
              </Link>
              <Link
                to="/products?tab=finance"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 hover:bg-violet-50 hover:text-violet-700"
                onClick={() => setIsMenuOpen(false)}
              >
                <CreditCard size={15} className="text-violet-600" /> Finance &amp; Cards
              </Link>
              <Link
                to="/products/ai-tools"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 hover:bg-violet-50 hover:text-violet-700"
                onClick={() => setIsMenuOpen(false)}
              >
                <Sparkles size={15} className="text-fuchsia-600" /> AI Tools
              </Link>
              <Link
                to="/products/software"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 hover:bg-violet-50 hover:text-violet-700"
                onClick={() => setIsMenuOpen(false)}
              >
                <Cpu size={15} className="text-indigo-600" /> Software
              </Link>
              <Link
                to="/tools"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 hover:bg-emerald-50 hover:text-emerald-700"
                onClick={() => setIsMenuOpen(false)}
              >
                <Calculator size={15} className="text-emerald-600" /> Calculators
              </Link>
              <Link
                to="/blog"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 hover:bg-violet-50 hover:text-violet-700"
                onClick={() => setIsMenuOpen(false)}
              >
                <BookOpen size={15} className="text-violet-600" /> Blog &amp; Guides
              </Link>
              <Link
                to="/disclaimer"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-700 hover:bg-slate-100"
                onClick={() => setIsMenuOpen(false)}
              >
                Affiliate Disclosure
              </Link>
            </div>
            <div className="px-4 pb-4">
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  setShowInstallModal(true);
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-500 text-white font-bold text-xs shadow-sm"
              >
                <Smartphone size={15} /> Get Android App / APK
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow">{children}</main>

      {/* Promotional Popup */}
      <PromoPopup />

      {/* Mobile Native-App Bottom Navigation Bar */}
      <nav
        aria-label="Mobile app navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-slate-200 shadow-[0_-4px_20px_rgba(15,23,42,0.08)] px-2 py-1.5"
      >
        <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
          <Link
            to="/"
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              location.pathname === '/' ? 'text-violet-700 bg-violet-50 font-bold' : 'text-slate-500'
            }`}
          >
            <HomeIcon size={18} />
            <span className="text-[10px] mt-0.5 font-semibold">Home</span>
          </Link>

          <Link
            to="/products?tab=brands"
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              isProductsActive ? 'text-violet-700 bg-violet-50 font-bold' : 'text-slate-500'
            }`}
          >
            <ShoppingBag size={18} />
            <span className="text-[10px] mt-0.5 font-semibold">Products</span>
          </Link>

          <Link
            to="/products?tab=deals"
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              isDealsActive || isCouponsActive
                ? 'text-emerald-700 bg-emerald-50 font-bold'
                : 'text-slate-500'
            }`}
          >
            <Tag size={18} />
            <span className="text-[10px] mt-0.5 font-semibold">Deals</span>
          </Link>

          <Link
            to="/products?tab=finance"
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              isFinanceActive ? 'text-violet-700 bg-violet-50 font-bold' : 'text-slate-500'
            }`}
          >
            <CreditCard size={18} />
            <span className="text-[10px] mt-0.5 font-semibold">Finance</span>
          </Link>

          <Link
            to="/tools"
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              isToolsActive ? 'text-violet-700 bg-violet-50 font-bold' : 'text-slate-500'
            }`}
          >
            <Calculator size={18} />
            <span className="text-[10px] mt-0.5 font-semibold">Tools</span>
          </Link>
        </div>
      </nav>

      {/* Android App & APK Download Modal */}
      {showInstallModal && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowInstallModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <BrandLogo size="lg" tone="light" showText={false} />
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">
                    Get {BRAND_NAME} Android App
                  </h3>
                  <p className="text-xs text-slate-500">{BRAND_NAME} • Install PWA or package APK</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-sm text-slate-600 mb-5">
              <div className="p-3.5 rounded-2xl bg-violet-50/80 border border-violet-100">
                <p className="font-bold text-violet-900 text-xs uppercase tracking-wider mb-1">
                  1. Instant Android App (PWA)
                </p>
                <p className="text-xs leading-relaxed text-slate-700">
                  Open <strong>{BRAND_NAME}</strong> in <strong>Chrome on Android</strong>, tap the <strong>⋮ menu</strong>, and choose{' '}
                  <strong>&ldquo;Install app&rdquo;</strong> to add {BRAND_NAME} directly to your home screen.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-100">
                <p className="font-bold text-emerald-900 text-xs uppercase tracking-wider mb-1">
                  2. Package Android APK / AAB
                </p>
                <p className="text-xs leading-relaxed text-slate-700 mb-2.5">
                  Use PWABuilder to package the deployed HTTPS {BRAND_NAME} web app into a signed Android APK or AAB for Play Store distribution:
                </p>
                <a
                  href={pwaBuilderApkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-sm"
                >
                  <Download size={14} /> Open PWABuilder Packager
                </a>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                <p className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-1">
                  On iPhone / iPad (Safari)
                </p>
                <p className="text-xs leading-relaxed">
                  Tap <strong>Share</strong> in Safari and select <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowInstallModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#0E1529] text-white font-bold text-sm hover:bg-violet-600 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Compact Fintech Footer */}
      <footer className="bg-[#090D1A] text-slate-300 py-7 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between sm:justify-start gap-3">
              <Link to="/" aria-label={`${BRAND_NAME} Home`} className="flex items-center">
                <BrandLogo size="sm" tone="dark" />
              </Link>
              <button
                type="button"
                onClick={() => setShowInstallModal(true)}
                className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-violet-600 text-white text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-white/15 transition-colors"
              >
                <Smartphone size={12} /> Android App
              </button>
              <Link
                to="/faq"
                className="inline-flex items-center gap-1.5 bg-white/5 hover:bg-white/15 text-emerald-300 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-white/10 transition-colors"
              >
                <ShieldCheck size={12} /> Help &amp; FAQ
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
              <Link to="/products?tab=brands" className="hover:text-white transition-colors">Brands</Link>
              <Link to="/products?tab=deals" className="hover:text-white transition-colors">Deals</Link>
              <Link to="/products?tab=deals&coupons=1" className="hover:text-white transition-colors">Coupons</Link>
              <Link to="/products?tab=finance" className="hover:text-white transition-colors">Finance</Link>
              <Link to="/products/ai-tools" className="hover:text-white transition-colors">AI Tools</Link>
              <Link to="/tools" className="hover:text-white transition-colors">Calculators</Link>
              <Link to="/blog" className="hover:text-white transition-colors">Blog</Link>
              <Link to="/about" className="hover:text-white transition-colors">About</Link>
              <Link to="/faq" className="hover:text-white transition-colors">FAQ</Link>
              <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
              <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
              <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
              <Link to="/cookie-policy" className="hover:text-white transition-colors">Cookies</Link>
              <Link to="/affiliate-disclosure" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">Affiliate Disclosure</Link>
              <Link to="/disclaimer" className="text-violet-300 hover:text-violet-200 font-medium transition-colors">Disclaimer</Link>
              <Link to="/sitemap" className="hover:text-white transition-colors">Sitemap</Link>
            </div>
          </div>

          <div className="border-t border-slate-800/80 mt-4 pt-3.5 flex flex-col md:flex-row justify-between items-center gap-2 text-[11px] text-slate-400">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-2.5 gap-y-1 text-center md:text-left">
              <span>
                &copy; {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.
              </span>
              <span className="text-slate-600">•</span>
              <span>
                Developed by <strong className="text-white font-semibold">{BRAND_DEVELOPER}</strong>
              </span>
              <span className="text-slate-600">•</span>
              <a
                href={`mailto:${BRAND_EMAIL}`}
                className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
              >
                {BRAND_EMAIL}
              </a>
            </div>
            <p className="text-center md:text-right leading-snug">
              <strong className="text-slate-200">Affiliate Disclosure:</strong> {BRAND_NAME} may earn an affiliate commission through eligible partner links at zero additional cost to you.{' '}
              <Link to="/affiliate-disclosure" className="text-emerald-400 hover:underline font-medium">
                Read Disclosure
              </Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;