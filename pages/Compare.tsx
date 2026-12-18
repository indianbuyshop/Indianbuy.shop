import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Scale, Check, Star, ExternalLink, Plus, Trash2, ArrowLeft, ShieldAlert } from 'lucide-react';
import { Product } from '../types';
import ProductVisual from '../components/ProductVisual';
import { updatePageSeo } from '../utils/seo';
import { getProductCtaLabel } from '../utils/cta';
import { getProductDisplaySubtitle } from '../data/faqs';
import { COMPARE_STORAGE_KEY, LEGACY_COMPARE_STORAGE_KEY } from '../config/brand';
import {
  INDIA_COUNTRY_ID,
  fetchCuelinksCampaigns,
  isLiveApiProduct,
} from '../services/cuelinksService';

const Compare: React.FC = () => {
  const location = useLocation();
  const stateProducts = (location.state as { products?: Product[] } | null)?.products;

  const [selected, setSelected] = useState<Product[]>(() => {
    if (stateProducts && stateProducts.length > 0) {
      return stateProducts.filter(isLiveApiProduct).slice(0, 3);
    }
    try {
      const saved =
        sessionStorage.getItem(COMPARE_STORAGE_KEY) ||
        sessionStorage.getItem(LEGACY_COMPARE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((p) => p && isLiveApiProduct(p)).slice(0, 3);
        }
      }
    } catch {
      // Ignore parse error
    }
    return [];
  });
  const [liveCatalog, setLiveCatalog] = useState<Product[]>([]);

  useEffect(() => {
    updatePageSeo({
      title: 'Compare Credit Cards, Loans & Deals | IndianBuy',
      description:
        'Compare top Indian credit cards, Demat accounts, personal loans, and partner brand offers side-by-side on IndianBuy.',
      canonicalPath: '/compare',
      keywords: 'compare credit cards India, compare demat accounts, product comparison IndianBuy',
    });
    window.scrollTo(0, 0);

    let cancelled = false;
    fetchCuelinksCampaigns({ page: 1, perPage: 12, categories: [20, 5], countryId: INDIA_COUNTRY_ID })
      .then((res) =>
        res.products.length > 0
          ? res
          : fetchCuelinksCampaigns({ page: 1, perPage: 12, countryId: INDIA_COUNTRY_ID })
      )
      .then((res) => {
        if (!cancelled) setLiveCatalog(res.products);
      })
      .catch(() => {
        // Ignore transient fetch error
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(selected));
    } catch {
      // Ignore storage error
    }
  }, [selected]);

  const removeProduct = (id: string) => {
    setSelected((prev) => prev.filter((p) => p.id !== id));
  };

  const addProduct = (product: Product) => {
    setSelected((prev) => {
      if (prev.some((p) => p.id === product.id) || prev.length >= 3) return prev;
      return [...prev, product];
    });
  };

  const availableToAdd = liveCatalog.filter((cp) => !selected.some((sp) => sp.id === cp.id));

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-slate-900 pb-20">
      {/* Dark Fintech Header */}
      <section className="bg-[#090D1A] text-white py-6 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 hover:text-emerald-200 mb-2"
            >
              <ArrowLeft size={14} /> Back to Marketplace
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
              <Scale className="text-violet-400" size={26} />
              Product &amp; Finance Comparison
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Evaluate features, fees, and partner benefits side-by-side (up to 3 items).
            </p>
          </div>
          <Link
            to="/products?tab=finance"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold self-start sm:self-auto"
          >
            Browse More Cards &amp; Loans
          </Link>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {selected.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center">
            <Scale size={36} className="text-violet-500 mx-auto mb-3" />
            <h2 className="text-xl font-extrabold text-slate-900 mb-2">No Products Selected</h2>
            <p className="text-sm text-slate-600 mb-5">
              Add up to 3 products below or select items from the marketplace to compare.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 text-white font-bold text-sm hover:bg-violet-500"
            >
              Explore Marketplace
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-x-auto p-5 sm:p-7">
            <div className="min-w-[740px]">
              <div
                className="grid gap-6"
                style={{ gridTemplateColumns: `160px repeat(${selected.length}, minmax(0, 1fr))` }}
              >
                {/* Header Row */}
                <div className="font-bold text-xs uppercase tracking-wider text-slate-400 pt-6">
                  Overview
                </div>
                {selected.map((product) => (
                  <div key={product.id} className="relative bg-slate-50 rounded-2xl p-4 border border-slate-200/70">
                    <button
                      onClick={() => removeProduct(product.id)}
                      title="Remove from comparison"
                      className="absolute top-2.5 right-2.5 z-10 p-1.5 rounded-lg bg-white text-slate-500 hover:text-rose-600 border border-slate-200 shadow-xs"
                    >
                      <Trash2 size={14} />
                    </button>
                    <Link to={`/product/${product.slug}`} state={{ product }} className="block mb-3">
                      <ProductVisual product={product} variant="compact" className="h-32 rounded-xl overflow-hidden" />
                    </Link>
                    <Link
                      to={`/product/${product.slug}`}
                      state={{ product }}
                      className="font-extrabold text-slate-950 text-sm sm:text-base hover:text-violet-600 line-clamp-2 block"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-slate-500 font-semibold mt-0.5">{getProductDisplaySubtitle(product)}</p>
                  </div>
                ))}

                {/* Rating */}
                <div className="font-bold text-sm text-slate-800 py-4 border-t border-slate-100">
                  User Rating
                </div>
                {selected.map((product) => (
                  <div key={product.id} className="py-4 border-t border-slate-100 flex items-center">
                    <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-full text-xs font-bold">
                      <Star size={13} fill="currentColor" className="text-amber-500" /> {product.rating} / 5
                    </span>
                  </div>
                ))}

                {/* Stat 1 */}
                <div className="font-bold text-sm text-slate-800 py-4 border-t border-slate-100">
                  Primary Metric
                </div>
                {selected.map((product) => (
                  <div key={product.id} className="py-4 border-t border-slate-100">
                    <p className="text-[11px] font-bold uppercase text-slate-400">
                      {product.stat1Label || 'Category'}
                    </p>
                    <p className="text-sm font-extrabold text-slate-900">
                      {product.stat1Value || product.type.replace('_', ' ')}
                    </p>
                  </div>
                ))}

                {/* Stat 2 */}
                <div className="font-bold text-sm text-slate-800 py-4 border-t border-slate-100">
                  Key Advantage
                </div>
                {selected.map((product) => (
                  <div key={product.id} className="py-4 border-t border-slate-100">
                    <p className="text-[11px] font-bold uppercase text-slate-400">
                      {product.stat2Label || 'Availability'}
                    </p>
                    <p className="text-sm font-extrabold text-emerald-700">
                      {product.stat2Value || 'Verified'}
                    </p>
                  </div>
                ))}

                {/* Features */}
                <div className="font-bold text-sm text-slate-800 py-4 border-t border-slate-100">
                  Features
                </div>
                {selected.map((product) => (
                  <div key={product.id} className="py-4 border-t border-slate-100">
                    <ul className="space-y-2">
                      {product.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                          <Check size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

                {/* Action */}
                <div className="py-4 border-t border-slate-100 font-bold text-sm text-slate-800">
                  Action
                </div>
                {selected.map((product) => (
                  <div key={product.id} className="py-4 border-t border-slate-100 flex flex-wrap gap-2">
                    <a
                      href={product.applyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold text-xs whitespace-nowrap inline-flex items-center gap-1.5 shadow-sm"
                    >
                      {getProductCtaLabel(product)} <ExternalLink size={13} />
                    </a>
                    <Link
                      to={`/product/${product.slug}`}
                      state={{ product }}
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs"
                    >
                      Full Details
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Quick Add Curated Products */}
        {selected.length < 3 && availableToAdd.length > 0 && (
          <section className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 mb-3">
              Add Another Product to Compare ({3 - selected.length} slot{3 - selected.length === 1 ? '' : 's'} left)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {availableToAdd.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  onClick={() => addProduct(item)}
                  className="text-left p-3.5 rounded-2xl border border-slate-200 hover:border-violet-300 hover:bg-violet-50/40 transition-all flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{item.name}</p>
                    <p className="text-xs text-slate-500 truncate">{getProductDisplaySubtitle(item)}</p>
                  </div>
                  <span className="p-2 rounded-xl bg-violet-100 text-violet-700 shrink-0">
                    <Plus size={15} />
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900">
          <ShieldAlert size={18} className="text-amber-700 shrink-0 mt-0.5" />
          <p>
            Product terms, card rewards, eligibility rules, and partner offers are set by the respective bank or brand and may change without prior notice. Always verify final terms directly with the provider before applying.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Compare;
