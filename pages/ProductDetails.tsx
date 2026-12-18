import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  Check,
  Shield,
  Zap,
  Award,
  ExternalLink,
  Copy,
  Globe,
  Clock,
  Ticket,
  Info,
  Share2,
  CheckCircle2,
  HelpCircle,
  ChevronRight,
  Sparkles,
  ListChecks,
  Scale,
  AlertTriangle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Product } from '../types';
import {
  CuelinksCategoryMeta,
  CATEGORY_ID_ALIASES,
  fetchLiveApiCategories,
  subscribeCuelinksCategories,
  getAllCuelinksCategories,
  getCategoryFilterIds,
  getCachedCuelinksProduct,
  resolveProductBySlug,
  fetchRelatedProducts,
  isLiveApiProduct,
} from '../services/cuelinksService';
import ProductVisual, { extractDealHighlight } from '../components/ProductVisual';
import FaqAccordion from '../components/FaqAccordion';
import {
  buildProductFaqs,
  buildProductHowToSteps,
  getProductDisplaySubtitle,
  getProductMerchantLabel,
} from '../data/faqs';
import { updatePageSeo, getSiteOrigin } from '../utils/seo';
import { copyTextToClipboard } from '../utils/clipboard';
import { shareLink } from '../utils/share';
import { getProductCtaLabel, isGenuineFinanceProduct } from '../utils/cta';

const ProductDetails: React.FC = () => {
  const { productSlug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const stateProduct = (location.state as { product?: Product } | null)?.product;

  const validStateProduct = stateProduct && isLiveApiProduct(stateProduct) ? stateProduct : undefined;
  const initialProduct: Product | undefined =
    validStateProduct || (productSlug ? getCachedCuelinksProduct(productSlug) : undefined);

  const [resolvedProduct, setResolvedProduct] = useState<Product | null>(initialProduct || null);
  const [loadingProduct, setLoadingProduct] = useState<boolean>(!initialProduct && Boolean(productSlug));
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [sharedUrl, setSharedUrl] = useState<boolean>(false);
  const [allApiCategories, setAllApiCategories] = useState<CuelinksCategoryMeta[]>(() =>
    getAllCuelinksCategories()
  );

  useEffect(() => {
    const unsub = subscribeCuelinksCategories(() => {
      setAllApiCategories(getAllCuelinksCategories());
    });
    void fetchLiveApiCategories().then((cats) => setAllApiCategories(cats));
    return unsub;
  }, []);

  useEffect(() => {
    let cancelled = false;

    const immediate =
      validStateProduct || (productSlug ? getCachedCuelinksProduct(productSlug) : undefined);

    if (immediate) {
      setResolvedProduct(immediate);
      setLoadingProduct(false);
      return;
    }

    if (!productSlug) {
      setResolvedProduct(null);
      setLoadingProduct(false);
      return;
    }

    setLoadingProduct(true);
    resolveProductBySlug(productSlug)
      .then((found) => {
        if (!cancelled) {
          setResolvedProduct(found);
          setLoadingProduct(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResolvedProduct(null);
          setLoadingProduct(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [productSlug, stateProduct]);

  const product = resolvedProduct;

  useEffect(() => {
    let cancelled = false;
    if (!product) {
      setRelatedProducts([]);
      return;
    }
    fetchRelatedProducts(product).then((items) => {
      if (!cancelled) {
        setRelatedProducts(items);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const origin = getSiteOrigin();
    const categoryName = product.categoryNames?.[0] || product.stat1Value || 'Marketplace';
    const merchantLabel = getProductMerchantLabel(product);
    const hasDistinctMerchant = merchantLabel.toLowerCase() !== product.name.trim().toLowerCase();
    const description =
      product.description ||
      (hasDistinctMerchant
        ? `Explore ${product.name} from ${merchantLabel} on IndianBuy. View live listing details, highlights, FAQs, and partner links.`
        : `Explore ${product.name} on IndianBuy. View live listing details, highlights, FAQs, and partner links.`);
    const faqs = buildProductFaqs(
      product,
      getProductCtaLabel(product),
      isGenuineFinanceProduct(product)
    );

    updatePageSeo({
      title: hasDistinctMerchant
        ? `${product.name} – ${merchantLabel} Offers | IndianBuy`
        : `${product.name} – Offers & Details | IndianBuy`,
      description,
      canonicalPath: `/product/${product.slug}`,
      keywords: `${product.name}, ${hasDistinctMerchant ? `${merchantLabel}, ` : ''}${categoryName}, ${product.couponCode ? `${product.couponCode} coupon, ` : ''}IndianBuy offers`,
      ogType: 'product',
      ogImage: product.image || '/og-image.jpg',
      ogImageAlt: `${product.name} on IndianBuy`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          description,
          category: categoryName,
          image: product.image || `${origin}/og-image.jpg`,
          brand: {
            '@type': 'Brand',
            name: merchantLabel,
          },
          offers: {
            '@type': 'Offer',
            url: `${origin}/product/${product.slug}`,
            availability: 'https://schema.org/InStock',
            priceCurrency: 'INR',
            ...(product.endDate ? { priceValidUntil: product.endDate } : {}),
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Marketplace', item: `${origin}/products` },
            { '@type': 'ListItem', position: 3, name: product.name, item: `${origin}/product/${product.slug}` },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer,
            },
          })),
        },
      ],
    });
    window.scrollTo(0, 0);
  }, [product]);

  const productUrl = product ? `${getSiteOrigin()}/product/${product.slug}` : '';

  const handleShareProduct = async () => {
    if (!product) return;
    const shareUrl = productUrl || window.location.href;
    const outcome = await shareLink({
      title: `${product.name} | IndianBuy`,
      text: product.description || `Check out ${product.name} on IndianBuy`,
      url: shareUrl,
    });
    if (outcome === 'cancelled') return;
    if (outcome === 'shared' || outcome === 'copied') {
      setSharedUrl(true);
      if (outcome === 'copied') {
        toast.success('Link copied to share!');
      }
      window.setTimeout(() => setSharedUrl(false), 2000);
    } else {
      toast.error('Unable to share right now.');
    }
  };

  const handleAddToCompare = () => {
    if (!product) return;
    try {
      const savedRaw =
        sessionStorage.getItem('indianbuy_compare_products') ||
        sessionStorage.getItem('earnwern_compare_products');
      const existing: Product[] = savedRaw ? JSON.parse(savedRaw) : [];
      const filtered = existing.filter((p) => p.id !== product.id);
      const next = [product, ...filtered].slice(0, 3);
      sessionStorage.setItem('indianbuy_compare_products', JSON.stringify(next));
      navigate('/compare', { state: { products: next } });
    } catch {
      navigate('/compare', { state: { products: [product] } });
    }
  };

  if (loadingProduct) {
    return (
      <div className="min-h-screen bg-[#F6F7FB] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
          <div className="h-4 w-48 bg-slate-200 rounded-full" />
          <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm">
            <div className="h-52 bg-slate-900/80" />
            <div className="p-6 sm:p-8 space-y-4">
              <div className="h-6 w-2/3 bg-slate-200 rounded-xl" />
              <div className="h-4 w-full bg-slate-100 rounded-lg" />
              <div className="h-4 w-5/6 bg-slate-100 rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center bg-[#F6F7FB]">
        <h1 className="text-2xl font-bold text-slate-900 mb-3">Product Not Found</h1>
        <p className="text-slate-600 text-sm mb-6 max-w-md">
          This listing may have expired or been updated. Explore all 1,400+ active brands and live deals below.
        </p>
        <Link
          to="/products"
          className="px-6 py-3 rounded-xl bg-violet-600 text-white font-bold flex items-center gap-2 hover:bg-violet-500"
        >
          <ArrowLeft size={18} /> Browse Marketplace
        </Link>
      </div>
    );
  }

  const isPartnerOrDeal =
    product.source === 'cuelinks_campaign' || product.source === 'cuelinks_offer';
  const isFinanceProduct = isGenuineFinanceProduct(product);
  const ctaLabel = getProductCtaLabel(product);
  const handleCtaClick = () => {
    if (product.couponCode) {
      void copyTextToClipboard(product.couponCode);
    }
  };
  const merchantLabel = getProductMerchantLabel(product);
  const hasDistinctMerchant = merchantLabel.toLowerCase() !== product.name.trim().toLowerCase();
  const dealHighlight =
    product.source === 'cuelinks_offer' ? extractDealHighlight(product.name) : null;
  const faqs = buildProductFaqs(product, ctaLabel, isFinanceProduct);
  const howToSteps = buildProductHowToSteps(product, ctaLabel, isFinanceProduct);
  const findCategoryForName = (name: string) => {
    const lower = name.toLowerCase();
    const normalized = lower === 'grocery & food' ? 'food & grocery' : lower;
    return allApiCategories.find((c) => c.name.toLowerCase() === normalized);
  };
  const primaryCategory =
    (product.categoryIds && product.categoryIds.length > 0
      ? allApiCategories.find((c) => {
          const ids = getCategoryFilterIds(c);
          return product.categoryIds!.some((rawId) => {
            const canonical = CATEGORY_ID_ALIASES[rawId] ?? rawId;
            return ids.includes(rawId) || ids.includes(canonical) || c.id === canonical;
          });
        })
      : undefined) ||
    (product.categoryNames && product.categoryNames.length > 0
      ? product.categoryNames.map(findCategoryForName).find(Boolean)
      : undefined) ||
    null;

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-slate-900 py-6 sm:py-8 px-4 sm:px-6 lg:px-8 pb-24">
      <article className="max-w-5xl mx-auto">
        {/* SEO Breadcrumbs + Quick Share */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center text-xs sm:text-sm text-slate-600 font-medium gap-1 min-w-0">
            <Link to="/" className="hover:text-violet-600">
              Home
            </Link>
            <ChevronRight size={14} className="text-slate-400" />
            <Link
              to={
                primaryCategory
                  ? `/products/${primaryCategory.slug}${product.source === 'cuelinks_offer' ? '?tab=deals' : ''}`
                  : product.source === 'cuelinks_offer'
                    ? '/products?tab=deals'
                    : '/products?tab=brands'
              }
              className="hover:text-violet-600"
            >
              {primaryCategory ? primaryCategory.name : product.source === 'cuelinks_offer' ? 'Live Deals' : 'Marketplace'}
            </Link>
            <ChevronRight size={14} className="text-slate-400" />
            <span className="text-slate-900 font-semibold truncate max-w-[200px] sm:max-w-md">
              {product.name}
            </span>
          </nav>

          <button
            type="button"
            onClick={handleShareProduct}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors shrink-0 ${
              sharedUrl
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-white hover:bg-violet-50 border-slate-200 text-slate-700 hover:text-violet-700'
            }`}
          >
            {sharedUrl ? (
              <>
                <Check size={13} /> Shared
              </>
            ) : (
              <>
                <Share2 size={13} /> Share
              </>
            )}
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-[0_12px_40px_-15px_rgba(15,23,42,0.1)] border border-slate-200/80">
          {/* Header Section */}
          {isPartnerOrDeal ? (
            <header className="relative rounded-t-3xl bg-[#090D1A] text-white border-b border-white/10 p-5 sm:p-7 overflow-hidden">
              <div className="absolute -top-20 -right-16 w-64 h-64 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5 flex-1 min-w-0 w-full">
                  <div className="w-full sm:w-48 flex-shrink-0 rounded-2xl overflow-hidden shadow-md border border-white/15 bg-white">
                    <ProductVisual product={product} variant="compact" className="h-32 sm:h-36" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      {product.tag && (
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-violet-600 text-white text-[11px] font-bold uppercase tracking-wider">
                          {product.tag}
                        </span>
                      )}
                      {dealHighlight && (
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[11px] font-black uppercase tracking-wider">
                          {dealHighlight}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-bold uppercase tracking-wider">
                        <CheckCircle2 size={12} /> Verified Offer
                      </span>
                    </div>
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white mb-1 leading-snug">
                      {product.name}
                    </h1>
                    {hasDistinctMerchant && (
                      <p className="text-slate-300 text-sm sm:text-base font-semibold">{merchantLabel}</p>
                    )}
                  </div>
                </div>

                {/* Desktop Instant Apply CTA */}
                <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto">
                  <a
                    href={product.applyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleCtaClick}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold text-sm shadow-md whitespace-nowrap transition-all shrink-0"
                  >
                    {ctaLabel} <ExternalLink size={15} />
                  </a>
                  <button
                    type="button"
                    onClick={handleShareProduct}
                    title="Share with Friends"
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-colors shrink-0 ${
                      sharedUrl
                        ? 'bg-emerald-400 border-emerald-300 text-slate-950'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/15'
                    }`}
                  >
                    {sharedUrl ? <Check size={15} /> : <Share2 size={15} />}
                    <span>{sharedUrl ? 'Shared' : 'Share'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAddToCompare}
                    title="Compare Side-by-Side"
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors shrink-0"
                  >
                    <Scale size={16} />
                  </button>
                </div>
              </div>
            </header>
          ) : (
            <header className="relative rounded-t-3xl h-60 sm:h-72 bg-[#090D1A] overflow-hidden">
              <ProductVisual
                product={product}
                variant="hero"
                className="h-60 sm:h-72"
                bottomLeft={
                  <div className="p-2">
                    {product.tag && (
                      <span className="inline-block px-3 py-1 rounded-full bg-violet-600 text-white text-xs font-bold uppercase tracking-wider mb-2.5 shadow">
                        {product.tag}
                      </span>
                    )}
                    <h1 className="text-2xl sm:text-4xl font-extrabold text-white mb-1 drop-shadow-sm">
                      {product.name}
                    </h1>
                    {hasDistinctMerchant && (
                      <p className="text-slate-100 text-base sm:text-lg font-semibold drop-shadow-sm">
                        {merchantLabel}
                      </p>
                    )}
                  </div>
                }
                bottomRight={
                  <div className="hidden sm:flex items-center gap-2">
                    <button
                      onClick={handleAddToCompare}
                      className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs backdrop-blur-md border border-white/20 inline-flex items-center gap-1.5"
                    >
                      <Scale size={14} /> Compare
                    </button>
                    <a
                      href={product.applyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleCtaClick}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold text-sm shadow-lg whitespace-nowrap transition-all"
                    >
                      {ctaLabel} <ExternalLink size={15} />
                    </a>
                  </div>
                }
              />
            </header>
          )}

          <div className="p-5 sm:p-7">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
              {/* Left Column: Detailed SEO Content */}
              <div className="lg:col-span-2 space-y-7">
                {product.couponCode && (
                  <div className="bg-amber-50 border-2 border-dashed border-amber-300 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center flex-shrink-0">
                        <Ticket size={22} />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                          Verified Coupon Code
                        </p>
                        <p className="text-2xl font-mono font-black text-slate-950">
                          {product.couponCode}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        const ok = await copyTextToClipboard(product.couponCode || '');
                        if (ok) toast.success(`Coupon copied: ${product.couponCode}`);
                        else toast.error('Unable to copy coupon code.');
                      }}
                      className="px-5 py-2.5 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-violet-600 transition-colors flex items-center gap-2"
                    >
                      <Copy size={15} /> Copy Code
                    </button>
                  </div>
                )}

                <section>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-950 mb-2.5 flex items-center gap-2">
                    <Shield className="text-violet-600" size={20} />
                    About {product.name}
                  </h2>
                  <p className="text-slate-700 leading-relaxed text-sm sm:text-base">
                    {product.description ||
                      (hasDistinctMerchant
                        ? `Explore ${product.name} from ${merchantLabel}. Review live listing details and use the "${ctaLabel}" button to continue.`
                        : `Explore ${product.name}. Review live listing details and use the "${ctaLabel}" button to continue.`)}
                  </p>

                  {(product.countries?.length || product.endDate || product.categoryNames?.length) && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {product.categoryNames &&
                        product.categoryNames.slice(0, 3).map((cat) => {
                          const matched = findCategoryForName(cat);
                          return matched ? (
                            <Link
                              key={cat}
                              to={`/products/${matched.slug}`}
                              className="inline-flex items-center gap-1.5 text-xs font-bold bg-violet-50 hover:bg-violet-100 text-violet-800 border border-violet-200 px-3 py-1.5 rounded-xl transition-colors"
                            >
                              {cat}
                            </Link>
                          ) : (
                            <span
                              key={cat}
                              className="inline-flex items-center gap-1.5 text-xs font-bold bg-violet-50 text-violet-800 border border-violet-200 px-3 py-1.5 rounded-xl"
                            >
                              {cat}
                            </span>
                          );
                        })}
                      {product.endDate && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-rose-50 text-rose-800 border border-rose-200 px-3 py-1.5 rounded-xl">
                          <Clock size={14} />
                          Valid till {product.endDate}
                        </span>
                      )}
                      {product.countries && product.countries.length > 0 && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-xl">
                          <Globe size={14} />
                          {product.countries.slice(0, 3).join(', ')}
                          {product.countries.length > 3 ? ` +${product.countries.length - 3}` : ''}
                        </span>
                      )}
                    </div>
                  )}
                </section>

                <section>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-950 mb-3.5 flex items-center gap-2">
                    <Zap className="text-amber-500" size={20} />
                    Key Highlights &amp; Benefits
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {product.features.map((feature, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70"
                      >
                        <div className="mt-0.5 bg-emerald-100 p-1 rounded-full flex-shrink-0">
                          <Check size={14} className="text-emerald-700" />
                        </div>
                        <span className="text-slate-800 font-medium text-xs sm:text-sm leading-snug">
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* How to Claim / Steps */}
                <section>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-950 mb-3.5 flex items-center gap-2">
                    <ListChecks className="text-violet-600" size={20} />
                    How to Get Started
                  </h2>
                  <ol className="space-y-2.5">
                    {howToSteps.map((step, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 bg-white border border-slate-200/80 rounded-2xl p-3.5"
                      >
                        <span className="w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                </section>

                {/* Offer Terms (filtered for shoppers) */}
                {product.importantNotes && product.importantNotes.length > 0 && (
                  <section>
                    <h2 className="text-base sm:text-lg font-bold text-slate-950 mb-3 flex items-center gap-2">
                      <Info size={18} className="text-slate-600" />
                      Provider Terms &amp; Offer Conditions
                    </h2>
                    <ul className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-200/70 text-xs sm:text-sm text-slate-700">
                      {product.importantNotes.slice(0, 6).map((note, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-violet-600 font-bold">•</span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Regulated Financial Product Notice */}
                {isFinanceProduct && (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900">
                    <AlertTriangle size={18} className="text-amber-700 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold">Eligibility, Charges &amp; Risk Notice</p>
                      <p className="leading-relaxed">
                        Eligibility, APR, processing fees, annual charges, and scheme disclosures are determined solely by{' '}
                        <strong>{merchantLabel}</strong> based on your profile and applicable regulatory guidelines. Always read the official Key Fact Statement (KFS), fee schedule, or scheme document before proceeding.
                      </p>
                    </div>
                  </div>
                )}

                {/* FAQ Section */}
                <section>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                      <HelpCircle className="text-violet-600" size={20} />
                      Frequently Asked Questions
                    </h2>
                    <Link
                      to="/faq"
                      className="text-xs font-bold text-violet-600 hover:underline inline-flex items-center gap-0.5"
                    >
                      All website FAQs <ChevronRight size={14} />
                    </Link>
                  </div>
                  <FaqAccordion
                    key={product.id}
                    items={faqs}
                    defaultOpenCount={2}
                    surface="subtle"
                    idPrefix="product-faq"
                  />
                </section>

                {/* Affiliate Disclosure */}
                <div className="bg-slate-100 rounded-2xl p-4 border border-slate-200 text-xs text-slate-600 leading-relaxed">
                  <strong className="text-slate-800">Affiliate Disclosure:</strong> IndianBuy may earn an affiliate commission when you click partner links and complete a purchase or application, at zero extra cost to you.{' '}
                  <Link to="/affiliate-disclosure" className="text-violet-600 font-bold hover:underline">
                    Read full disclosure
                  </Link>
                  .
                </div>
              </div>

              {/* Right Column: Bright Sticky Consumer Action Card */}
              <aside className="space-y-5">
                <div className="bg-slate-50/90 rounded-2xl p-5 text-slate-900 border border-violet-200/80 shadow-md lg:sticky lg:top-20">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
                    <div className="flex items-center gap-1.5">
                      <Star className="text-amber-500 fill-amber-400" size={18} />
                      <span className="text-lg font-extrabold text-slate-950">{product.rating}</span>
                      <span className="text-xs text-slate-500 font-semibold">/ 5.0</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-violet-700 bg-violet-50 px-2.5 py-1 rounded-full border border-violet-200">
                      <Award size={13} /> Verified Offer
                    </span>
                  </div>

                  <div className="space-y-3 mb-5">
                    {product.stat1Label && (
                      <div className="flex justify-between items-center border-b border-slate-200/70 pb-2.5 gap-2">
                        <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">
                          {product.stat1Label}
                        </span>
                        <span className="text-sm font-bold text-slate-950 text-right">
                          {product.stat1Value}
                        </span>
                      </div>
                    )}
                    {product.stat2Label && (
                      <div className="flex justify-between items-center border-b border-slate-200/70 pb-2.5 gap-2">
                        <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">
                          {product.stat2Label}
                        </span>
                        <span className="text-sm font-bold text-emerald-700 text-right">
                          {product.stat2Value}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={product.applyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleCtaClick}
                      className="flex-1 min-w-[150px] px-5 py-2.5 bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold rounded-xl transition-all whitespace-nowrap inline-flex items-center justify-center gap-2 shadow-md text-sm"
                    >
                      {ctaLabel} <ExternalLink size={15} />
                    </a>

                    <button
                      onClick={handleAddToCompare}
                      className="px-3.5 py-2.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl transition-all inline-flex items-center justify-center gap-1.5 border border-slate-200"
                    >
                      <Scale size={14} /> Compare
                    </button>

                    <button
                      type="button"
                      onClick={handleShareProduct}
                      className={`px-3.5 py-2.5 text-xs font-bold rounded-xl transition-all inline-flex items-center justify-center gap-1.5 border ${
                        sharedUrl
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {sharedUrl ? (
                        <>
                          <Check size={14} /> Shared
                        </>
                      ) : (
                        <>
                          <Share2 size={14} /> Share
                        </>
                      )}
                    </button>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-200 text-left">
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {isFinanceProduct
                        ? 'Need EMI or SIP math before applying?'
                        : 'Need discount or budget math before buying?'}{' '}
                      <Link to="/tools" className="text-violet-600 font-bold hover:underline">
                        Open 60+ calculators →
                      </Link>
                    </p>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </div>

        {/* Related Products & Similar Offers */}
        {relatedProducts.length > 0 && (
          <section className="mt-10">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg sm:text-2xl font-extrabold text-slate-950 flex items-center gap-2">
                <Sparkles size={19} className="text-violet-600" />
                Related Offers &amp; Similar Products
              </h2>
              <Link
                to={
                  primaryCategory
                    ? `/products/${primaryCategory.slug}${product.source === 'cuelinks_offer' ? '?tab=deals' : ''}`
                    : product.source === 'cuelinks_offer'
                      ? '/products?tab=deals'
                      : '/products?tab=brands'
                }
                className="text-xs sm:text-sm font-bold text-violet-600 hover:underline"
              >
                View All {primaryCategory ? primaryCategory.name : ''} →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedProducts.slice(0, 6).map((rel) => (
                <Link
                  key={rel.id}
                  to={`/product/${rel.slug}`}
                  state={{ product: rel }}
                  className="group bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg hover:border-violet-300 overflow-hidden transition-all flex flex-col"
                >
                  <ProductVisual
                    product={rel}
                    variant="compact"
                    className="h-32"
                    topLeft={
                      <span className="text-[10px] font-bold bg-slate-900/85 text-white px-2.5 py-0.5 rounded-full">
                        {getProductDisplaySubtitle(rel) || rel.tag}
                      </span>
                    }
                  />
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="font-extrabold text-slate-950 text-sm sm:text-base line-clamp-2 group-hover:text-violet-600 transition-colors mb-1.5">
                      {rel.name}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 mb-3 flex-1">
                      {rel.features[0] || rel.description}
                    </p>
                    <span className="text-xs font-bold text-violet-600 inline-flex items-center gap-1">
                      View Details <ChevronRight size={14} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-8 text-center">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-slate-600 hover:text-violet-600 font-bold transition-colors text-sm"
          >
            <ArrowLeft size={16} /> Back to Marketplace
          </button>
        </div>
      </article>
    </div>
  );
};

export default ProductDetails;
