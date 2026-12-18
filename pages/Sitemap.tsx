import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toCategoryMeta, getCategoryDefaultPath, getCategoryWorkingCount } from '../data/categories';
import { CALCULATOR_REGISTRY } from '../data/calculatorRegistry';
import { blogPosts } from '../data/blogPosts';
import { Product } from '../types';
import {
  CuelinksCategoryMeta,
  INDIA_COUNTRY_ID,
  fetchCuelinksCampaigns,
  fetchCuelinksOffers,
  fetchLiveApiCategories,
  getAllCuelinksCategories,
  hasAttemptedLiveCategories,
  subscribeCuelinksCategories,
} from '../services/cuelinksService';
import { updatePageSeo } from '../utils/seo';
import { BookOpen, Calculator, ChevronRight, Map, ShieldCheck, ShoppingBag, Tag } from 'lucide-react';

const Sitemap: React.FC = () => {
  const [liveBrands, setLiveBrands] = useState<Product[]>([]);
  const [liveDeals, setLiveDeals] = useState<Product[]>([]);
  const [apiCategories, setApiCategories] = useState<CuelinksCategoryMeta[]>(() =>
    getAllCuelinksCategories()
  );
  const [categoriesLoaded, setCategoriesLoaded] = useState<boolean>(() =>
    hasAttemptedLiveCategories()
  );

  useEffect(() => {
    updatePageSeo({
      title: 'Site Directory & Sitemap | IndianBuy',
      description:
        'Browse IndianBuy’s full directory of product categories, partner brands, daily deals, calculators, guides, and trust policies.',
      canonicalPath: '/sitemap',
      keywords: 'IndianBuy sitemap, directory, all categories, calculators sitemap, deals sitemap',
    });
    window.scrollTo(0, 0);

    const unsubscribeCats = subscribeCuelinksCategories(() => {
      setApiCategories(getAllCuelinksCategories());
      if (hasAttemptedLiveCategories()) setCategoriesLoaded(true);
    });
    void fetchLiveApiCategories().finally(() => {
      setApiCategories(getAllCuelinksCategories());
      setCategoriesLoaded(true);
    });

    let cancelled = false;
    Promise.all([
      fetchCuelinksCampaigns({ page: 1, perPage: 60, countryId: INDIA_COUNTRY_ID }).catch(() => ({
        products: [] as Product[],
      })),
      fetchCuelinksOffers({ page: 1, perPage: 40 }).catch(() => ({
        products: [] as Product[],
      })),
    ]).then(([brandRes, offerRes]) => {
      if (cancelled) return;
      setLiveBrands(brandRes.products);
      setLiveDeals(offerRes.products);
    });

    return () => {
      cancelled = true;
      unsubscribeCats();
    };
  }, []);

  const liveCategoryList = apiCategories.map(toCategoryMeta);

  const calcGroups = Array.from(new Set(CALCULATOR_REGISTRY.map((c) => c.category)));

  return (
    <div className="bg-[#F6F7FB] min-h-screen pb-16 font-sans text-slate-900">
      <section className="bg-[#090D1A] text-white py-9 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-2">
            <Map size={26} className="text-emerald-400" />
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Complete Directory &amp; Sitemap
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Explore all {liveCategoryList.length} live categories, {CALCULATOR_REGISTRY.length} calculators, educational guides, verified brands, and trust policies across IndianBuy.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Live API Categories */}
        <section className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
          <h2 className="text-xl font-extrabold text-slate-950 mb-5 pb-3 border-b border-slate-100 flex items-center gap-2.5">
            <ShoppingBag className="text-violet-600" size={21} /> Active Product &amp; Finance Categories ({liveCategoryList.length})
          </h2>
          {!categoriesLoaded && liveCategoryList.length === 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-6 rounded-lg bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {liveCategoryList.map((cat) => {
                const working = getCategoryWorkingCount(cat);
                return (
                  <Link
                    key={cat.slug}
                    to={getCategoryDefaultPath(cat)}
                    className="flex items-center justify-between text-slate-700 hover:text-violet-700 transition-colors group text-xs sm:text-sm py-1 pr-2"
                  >
                    <span className="flex items-center min-w-0">
                      <ChevronRight size={14} className="text-slate-400 group-hover:text-violet-500 mr-1.5 shrink-0" />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    {working > 0 && (
                      <span className="text-[11px] text-slate-400 tabular-nums shrink-0 ml-2">
                        {working}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Featured Products & Partner Brands */}
        <section className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80 space-y-6">
          <h2 className="text-xl font-extrabold text-slate-950 pb-3 border-b border-slate-100 flex items-center gap-2.5">
            <Tag className="text-emerald-600" size={21} /> Featured Products &amp; Partner Brands
          </h2>

          {liveBrands.length > 0 && (
            <div>
              <h3 className="font-bold mb-3 uppercase text-xs tracking-widest text-emerald-700">
                Live Partner Brands ({liveBrands.length}+)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {liveBrands.map((brand) => (
                  <Link
                    key={brand.id}
                    to={`/product/${brand.slug}`}
                    state={{ product: brand }}
                    className="flex items-center text-slate-700 hover:text-violet-700 transition-colors group text-xs sm:text-sm"
                  >
                    <ChevronRight size={13} className="text-slate-400 group-hover:text-violet-500 mr-1.5 shrink-0" />
                    <span className="truncate">{brand.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {liveDeals.length > 0 && (
            <div>
              <h3 className="font-bold mb-3 uppercase text-xs tracking-widest text-rose-600">
                Live Deal &amp; Coupon Pages ({liveDeals.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {liveDeals.map((deal) => (
                  <Link
                    key={deal.id}
                    to={`/product/${deal.slug}`}
                    state={{ product: deal }}
                    className="flex items-center text-slate-700 hover:text-rose-600 transition-colors group text-xs sm:text-sm"
                  >
                    <ChevronRight size={13} className="text-slate-400 group-hover:text-rose-500 mr-1.5 shrink-0" />
                    <span className="truncate">{deal.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* All 59 Interactive Calculators */}
        <section className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80 space-y-6">
          <h2 className="text-xl font-extrabold text-slate-950 pb-3 border-b border-slate-100 flex items-center gap-2.5">
            <Calculator className="text-violet-600" size={21} /> Smart Calculators ({CALCULATOR_REGISTRY.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {calcGroups.map((group) => (
              <div key={group}>
                <h3 className="font-bold mb-3 uppercase text-xs tracking-widest text-violet-700">
                  {group}
                </h3>
                <div className="space-y-2">
                  {CALCULATOR_REGISTRY.filter((c) => c.category === group).map((tool) => (
                    <Link
                      key={tool.slug}
                      to={`/calculator/${tool.slug}`}
                      className="flex items-center text-slate-700 hover:text-violet-700 transition-colors group text-xs sm:text-sm"
                    >
                      <ChevronRight
                        size={14}
                        className="text-slate-400 group-hover:text-violet-500 mr-1.5 shrink-0"
                      />
                      <span className="truncate">{tool.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Blog & Trust Pages */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80">
            <h2 className="text-lg font-extrabold text-slate-950 mb-4 pb-2.5 border-b border-slate-100 flex items-center gap-2">
              <BookOpen className="text-emerald-600" size={19} /> Financial &amp; Shopping Guides ({blogPosts.length})
            </h2>
            <div className="space-y-2">
              {blogPosts.map((post) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="flex items-center text-slate-700 hover:text-violet-700 transition-colors group text-xs sm:text-sm"
                >
                  <ChevronRight size={14} className="text-slate-400 group-hover:text-violet-500 mr-1.5 shrink-0" />
                  <span className="truncate">{post.title}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80">
            <h2 className="text-lg font-extrabold text-slate-950 mb-4 pb-2.5 border-b border-slate-100 flex items-center gap-2">
              <ShieldCheck className="text-violet-600" size={19} /> Company, Legal &amp; XML Sitemaps
            </h2>
            <div className="grid grid-cols-2 gap-2.5 text-xs sm:text-sm">
              {[
                { label: 'Compare Products', to: '/compare' },
                { label: 'About IndianBuy', to: '/about' },
                { label: 'Contact Support', to: '/contact' },
                { label: 'Privacy Policy', to: '/privacy' },
                { label: 'Terms of Use', to: '/terms' },
                { label: 'Affiliate Disclosure', to: '/affiliate-disclosure' },
                { label: 'Disclaimer', to: '/disclaimer' },
                { label: 'Cookie Policy', to: '/cookie-policy' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center text-slate-700 hover:text-violet-700 transition-colors"
                >
                  <ChevronRight size={14} className="text-slate-400 mr-1" />
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-3 text-xs text-slate-500">
              <a href="/sitemap.xml" className="text-violet-700 font-semibold hover:underline">
                sitemap.xml
              </a>
              <a href="/sitemap-categories.xml" className="text-violet-700 font-semibold hover:underline">
                sitemap-categories.xml
              </a>
              <a href="/sitemap-products.xml" className="text-violet-700 font-semibold hover:underline">
                sitemap-products.xml
              </a>
              <a href="/sitemap-calculators.xml" className="text-violet-700 font-semibold hover:underline">
                sitemap-calculators.xml
              </a>
              <a href="/sitemap-blog.xml" className="text-violet-700 font-semibold hover:underline">
                sitemap-blog.xml
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Sitemap;
