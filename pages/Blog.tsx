import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, User, ArrowRight, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { blogPosts, BLOG_CATEGORIES } from '../data/blogPosts';
import ScrollingDealsStrip from '../components/ScrollingDealsStrip';
import BlogCover from '../components/BlogCover';
import { getSiteOrigin, updatePageSeo } from '../utils/seo';

const POSTS_PER_PAGE = 12;

const Blog: React.FC = () => {
  const [filter, setFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const origin = getSiteOrigin();
    updatePageSeo({
      title: 'IndianBuy Insights – Finance, AI & Shopping Guides',
      description:
        'Read practical IndianBuy guides on credit cards, home loans, mutual funds, Demat accounts, tax planning, AI tools, software, and smart shopping.',
      canonicalPath: '/blog',
      keywords:
        'IndianBuy blog, IndianBuy guides, credit card guides India, mutual fund SIP guide, AI tools guide, smart shopping tips',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'IndianBuy Insights',
          description:
            'Actionable guides on credit cards, loans, Demat accounts, mutual funds, AI tools, software & everyday savings.',
          url: `${origin}/blog`,
          inLanguage: 'en-IN',
          publisher: { '@type': 'Organization', name: 'IndianBuy', url: `${origin}/` },
          blogPost: blogPosts.map((post) => {
            const parsed = Date.parse(post.date);
            return {
              '@type': 'BlogPosting',
              headline: post.title,
              description: post.excerpt,
              url: `${origin}/blog/${post.slug}`,
              datePublished: Number.isFinite(parsed) ? new Date(parsed).toISOString() : undefined,
              articleSection: post.category,
              author: { '@type': 'Person', name: post.author },
              image: post.image || `${origin}/og-image.jpg`,
            };
          }),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${origin}/blog` },
          ],
        },
      ],
    });
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter, search]);

  const filteredPosts = [...blogPosts].reverse().filter((post) => {
    const matchesCategory = filter === 'All' || post.category === filter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      post.title.toLowerCase().includes(q) ||
      post.excerpt.toLowerCase().includes(q) ||
      post.category.toLowerCase().includes(q) ||
      (post.relatedToolName || '').toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedPosts = filteredPosts.slice(
    (safePage - 1) * POSTS_PER_PAGE,
    safePage * POSTS_PER_PAGE
  );

  return (
    <div className="bg-[#F6F7FB] min-h-screen font-sans text-slate-900 pb-16">
      {/* Dark Fintech Hero */}
      <section className="relative bg-[#090D1A] text-white py-6 sm:py-8 overflow-hidden border-b border-white/10">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(124,58,237,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(16,185,129,0.14),transparent_55%)]"
        />
        <div className="max-w-7xl mx-auto px-4 relative z-10 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-emerald-300 mb-1.5">
                <BookOpen size={13} /> {blogPosts.length} Financial, Tech &amp; Shopping Guides
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                IndianBuy <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-emerald-400">Insights</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Actionable 2026 guides linked directly to our products, verified deals &amp; free calculators.
              </p>
            </div>

            <div className="w-full md:w-80 shrink-0 relative">
              <input
                type="text"
                placeholder="Search articles & topics..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 text-xs sm:text-sm shadow-sm"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            </div>
          </div>

          <ScrollingDealsStrip
            variant="dark"
            title="Live Deals Across All Categories"
            subtitle="Explore partner offers while reading"
            showCategorySwitch={true}
            viewAllLink="/products?tab=deals"
            viewAllLabel="All Deals"
          />
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-7 sm:py-9">
        {/* Horizontal Category Filters + Result Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
            {BLOG_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
                  filter === cat
                    ? 'bg-gradient-to-r from-violet-600 to-emerald-500 text-white shadow-sm'
                    : 'bg-white text-slate-700 hover:bg-violet-50 hover:text-violet-700 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500 font-semibold shrink-0 tabular-nums">
            Showing {paginatedPosts.length} of {filteredPosts.length} guides
          </p>
        </div>

        {/* Blog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedPosts.length > 0 ? (
            paginatedPosts.map((post) => (
              <Link
                to={`/blog/${post.slug}`}
                key={post.id}
                className="group bg-white rounded-3xl overflow-hidden border border-slate-200/80 hover:border-violet-300 hover:shadow-lg transition-all duration-300 flex flex-col h-full hover:-translate-y-1"
              >
                <div className="h-44 overflow-hidden relative bg-slate-900">
                  <BlogCover
                    post={post}
                    variant="card"
                    className="group-hover:scale-105 transition-transform duration-500"
                  />
                  {post.image && (
                    <span className="absolute top-3 left-3 bg-[#090D1A]/85 backdrop-blur-sm text-emerald-300 px-3 py-1 rounded-full text-[11px] font-bold">
                      {post.category}
                    </span>
                  )}
                </div>
                <div className="p-5 sm:p-6 flex-1 flex flex-col">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                    <span className="font-bold text-violet-700">{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-1">
                      <Calendar size={12} /> {post.date}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-1 truncate">
                      <User size={12} /> {post.author}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-950 mb-2 leading-snug group-hover:text-violet-700 transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-slate-600 text-xs sm:text-sm mb-5 flex-1 line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="flex items-center text-violet-700 font-bold">
                      Read Full Guide{' '}
                      <ArrowRight size={15} className="ml-1.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                    {post.relatedToolName && (
                      <span className="text-[11px] font-semibold text-emerald-700 truncate max-w-[145px]">
                        {post.relatedToolName}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="col-span-full bg-white rounded-3xl border border-slate-200 text-center py-14 px-6">
              <p className="text-slate-600 font-semibold text-base mb-3">
                No articles found matching your search or category filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('All');
                  setSearch('');
                }}
                className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-500"
              >
                Show All Articles
              </button>
            </div>
          )}
        </div>

        {/* Clean Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2 flex-wrap">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => {
                setCurrentPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-violet-50 disabled:opacity-40 disabled:pointer-events-none"
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <span className="text-xs font-bold text-slate-600 px-3 tabular-nums">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => {
                setCurrentPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-violet-50 disabled:opacity-40 disabled:pointer-events-none"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Blog;