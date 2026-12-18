import React, { useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import {
  Calendar,
  User,
  Clock,
  ChevronLeft,
  Share2,
  ListOrdered,
  Calculator,
  ShoppingBag,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { blogPosts } from '../data/blogPosts';
import BlogCover from '../components/BlogCover';
import { getSiteOrigin, updatePageSeo } from '../utils/seo';

const BlogPost: React.FC = () => {
  const { slug } = useParams();
  const post = blogPosts.find((p) => p.slug === slug);

  useEffect(() => {
    if (post) {
      const origin = getSiteOrigin();
      const parsedDate = Date.parse(post.date);
      const isoDate = Number.isFinite(parsedDate) ? new Date(parsedDate).toISOString() : undefined;
      const articleUrl = `${origin}/blog/${post.slug}`;

      updatePageSeo({
        title: `${post.title} | IndianBuy Insights`,
        description: post.excerpt,
        canonicalPath: `/blog/${post.slug}`,
        keywords: `${post.category}, ${post.title}, IndianBuy guide`,
        ogType: 'article',
        ogImage: post.image || '/og-image.jpg',
        ogImageAlt: post.title,
        publishedTime: isoDate,
        section: post.category,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.excerpt,
            image: post.image || `${origin}/og-image.jpg`,
            datePublished: isoDate,
            dateModified: isoDate,
            isAccessibleForFree: true,
            keywords: `${post.category}, ${post.title}, IndianBuy`,
            author: { '@type': 'Person', name: post.author },
            publisher: {
              '@type': 'Organization',
              name: 'IndianBuy',
              logo: { '@type': 'ImageObject', url: `${origin}/icon-512.png` },
            },
            mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl },
            articleSection: post.category,
            inLanguage: 'en-IN',
            speakable: {
              '@type': 'SpeakableSpecification',
              cssSelector: ['article h1', 'article p'],
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
              { '@type': 'ListItem', position: 2, name: 'Blog', item: `${origin}/blog` },
              { '@type': 'ListItem', position: 3, name: post.title, item: articleUrl },
            ],
          },
        ],
      });
    }
    window.scrollTo(0, 0);
  }, [post]);

  if (!post) {
    return <Navigate to="/blog" replace />;
  }

  const relatedPosts = blogPosts
    .filter((p) => p.id !== post.id && (p.category === post.category || p.relatedToolLink))
    .slice(0, 3);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt,
          url,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Article link copied to clipboard!');
    } catch {
      toast.info('Copy this page URL from your browser bar to share.');
    }
  };

  return (
    <div className="bg-[#F6F7FB] min-h-screen py-8 sm:py-12 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto px-4">
        <Link
          to="/blog"
          className="inline-flex items-center text-slate-600 hover:text-violet-700 mb-6 font-bold text-sm transition-colors"
        >
          <ChevronLeft size={18} className="mr-1" /> Back to IndianBuy Insights
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
          {/* Main Article */}
          <article className="lg:col-span-2">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
              <div className="h-64 md:h-96 relative bg-[#090D1A]">
                <BlogCover post={post} variant="hero" className="opacity-85" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090D1A] via-[#090D1A]/55 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 md:bottom-9 md:left-9 md:right-9 text-white">
                  <span className="bg-gradient-to-r from-violet-600 to-emerald-500 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-3 inline-block">
                    {post.category}
                  </span>
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold leading-tight mb-3">
                    {post.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <User size={14} /> {post.author}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar size={14} /> {post.date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock size={14} /> {post.readTime}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-9 space-y-7">
                <p className="text-base sm:text-lg text-slate-700 font-medium leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
                  {post.excerpt}
                </p>

                {/* Table of Contents */}
                {post.sections && post.sections.length > 1 && (
                  <nav
                    aria-label="Table of contents"
                    className="bg-violet-50/60 border border-violet-100 rounded-2xl p-4 sm:p-5"
                  >
                    <p className="text-xs font-extrabold uppercase tracking-wider text-violet-900 flex items-center gap-2 mb-2.5">
                      <ListOrdered size={15} /> In This Guide
                    </p>
                    <ul className="space-y-1.5 text-sm">
                      {post.sections.map((sec) => (
                        <li key={sec.id}>
                          <a
                            href={`#${sec.id}`}
                            className="text-violet-700 hover:text-violet-900 hover:underline font-semibold"
                          >
                            {sec.heading}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                )}

                {/* Safe React JSX Sections */}
                <div className="space-y-8">
                  {(post.sections || []).map((sec) => (
                    <section key={sec.id} id={sec.id} className="scroll-mt-24 space-y-3">
                      <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950">
                        {sec.heading}
                      </h2>
                      {sec.paragraphs.map((para, pIdx) => (
                        <p key={pIdx} className="text-slate-700 text-sm sm:text-base leading-relaxed">
                          {para}
                        </p>
                      ))}
                      {sec.bullets && sec.bullets.length > 0 && (
                        <ul className="space-y-2 pt-1">
                          {sec.bullets.map((bullet, bIdx) => (
                            <li
                              key={bIdx}
                              className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700"
                            >
                              <CheckCircle2
                                size={17}
                                className="text-emerald-600 shrink-0 mt-0.5"
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  ))}
                </div>

                {/* Affiliate & Educational Disclosure */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-slate-600">
                  <ShieldCheck size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong>Editorial &amp; Affiliate Notice:</strong> Content on IndianBuy is for educational comparison only and is not personalized financial, legal, or tax advice. Some category or product links may earn an affiliate commission at zero extra cost to you.{' '}
                    <Link to="/affiliate-disclosure" className="text-violet-700 font-bold hover:underline">
                      Read Affiliate Disclosure
                    </Link>
                    .
                  </p>
                </div>

                {/* Share Row */}
                <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-50 hover:bg-violet-600 text-violet-700 hover:text-white font-bold text-xs sm:text-sm transition-colors"
                  >
                    <Share2 size={16} /> Share Article
                  </button>
                  <div className="flex flex-wrap gap-2">
                    {post.relatedToolLink && (
                      <Link
                        to={post.relatedToolLink}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white font-bold text-xs sm:text-sm transition-colors"
                      >
                        <Calculator size={15} /> {post.relatedToolName || 'Open Calculator'}
                      </Link>
                    )}
                    {post.relatedProductLink && (
                      <Link
                        to={post.relatedProductLink}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-violet-600 font-bold text-xs sm:text-sm transition-colors"
                      >
                        <ShoppingBag size={15} /> {post.relatedProductLabel || 'Explore Deals'}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="space-y-6">
            {(post.relatedToolLink || post.relatedProductLink) && (
              <div className="bg-gradient-to-br from-[#090D1A] via-[#0E1529] to-violet-950 rounded-3xl p-6 sm:p-7 text-white relative overflow-hidden shadow-lg border border-white/10">
                <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/20 rounded-full blur-2xl -mr-10 -mt-10" />
                <h3 className="text-lg sm:text-xl font-extrabold mb-2 relative z-10">
                  Put This Guide Into Action
                </h3>
                <p className="text-slate-300 text-xs sm:text-sm mb-5 relative z-10 leading-relaxed">
                  Run exact numbers with our free calculator or compare verified offers in this category.
                </p>
                <div className="space-y-2.5 relative z-10">
                  {post.relatedToolLink && (
                    <Link
                      to={post.relatedToolLink}
                      className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold py-3 rounded-xl text-xs sm:text-sm transition-all shadow-sm"
                    >
                      <Calculator size={16} /> {post.relatedToolName || 'Launch Calculator'}
                    </Link>
                  )}
                  {post.relatedProductLink && (
                    <Link
                      to={post.relatedProductLink}
                      className="flex items-center justify-center gap-2 w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-xl text-xs sm:text-sm border border-white/15 transition-colors"
                    >
                      <ShoppingBag size={16} /> {post.relatedProductLabel || 'Browse Marketplace'}
                    </Link>
                  )}
                </div>
              </div>
            )}

            {relatedPosts.length > 0 && (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm">
                <h3 className="font-extrabold text-slate-950 text-base sm:text-lg mb-4">
                  More Guides to Explore
                </h3>
                <div className="space-y-4">
                  {relatedPosts.map((rp) => (
                    <Link to={`/blog/${rp.slug}`} key={rp.id} className="block group">
                      <div className="flex gap-3.5 items-center">
                        <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-slate-100">
                          <BlogCover post={rp} variant="thumb" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-violet-700">
                            {rp.category}
                          </span>
                          <h4 className="font-bold text-slate-900 text-xs sm:text-sm leading-snug group-hover:text-violet-700 transition-colors line-clamp-2">
                            {rp.title}
                          </h4>
                          <span className="text-[11px] text-slate-400">{rp.date}</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default BlogPost;