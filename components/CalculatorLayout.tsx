import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Share2, Download, HelpCircle, RotateCcw, ArrowRight, ArrowLeft, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { SEOContentData } from '../types';
import { getSiteOrigin, updatePageSeo } from '../utils/seo';

interface CalculatorLayoutProps {
  title: string;
  description: string;
  children: React.ReactNode;
  seoContent: SEOContentData;
  onReset?: () => void;
}

const CalculatorLayout: React.FC<CalculatorLayoutProps> = ({
  title,
  description,
  children,
  seoContent,
  onReset,
}) => {
  const location = useLocation();

  useEffect(() => {
    const origin = getSiteOrigin();
    const normalizedTitle = seoContent.title.replace(/EarnWern/gi, 'IndianBuy');
    const pageTitle = /indianbuy/i.test(normalizedTitle)
      ? normalizedTitle
      : `${normalizedTitle} | IndianBuy`;
    const canonicalPath = location.pathname || '/tools';
    const faqs = seoContent.content?.faq || [];

    const schemas: Array<Record<string, unknown>> = [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: title,
        description: seoContent.metaDescription || description,
        url: `${origin}${canonicalPath}`,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'All',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
        provider: { '@type': 'Organization', name: 'IndianBuy', url: `${origin}/` },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Calculators', item: `${origin}/tools` },
          { '@type': 'ListItem', position: 3, name: title, item: `${origin}${canonicalPath}` },
        ],
      },
    ];

    if (faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      });
    }

    updatePageSeo({
      title: pageTitle,
      description: seoContent.metaDescription || description,
      canonicalPath,
      keywords: `${title}, ${title.toLowerCase()} India, free online calculator, IndianBuy`,
      ogType: 'website',
      jsonLd: schemas,
    });
    window.scrollTo(0, 0);
  }, [seoContent, title, description, location.pathname]);

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text: description, url: shareUrl });
        return;
      } catch {
        // Ignore cancelled native share
      }
    }
    navigator.clipboard
      .writeText(shareUrl)
      .then(() => toast.success('Calculator link copied!'))
      .catch(() => toast.error('Unable to copy link.'));
  };

  return (
    <div className="bg-[#F6F7FB] min-h-[calc(100dvh-3.5rem)] py-2 sm:py-3">
      <div className="container mx-auto px-2.5 sm:px-4 max-w-5xl space-y-2.5">
        {/* Compact Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex items-center gap-2">
            <Link
              to="/tools"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-violet-600 transition-colors shrink-0"
            >
              <ArrowLeft size={12} /> Tools
            </Link>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-extrabold text-slate-950 tracking-tight truncate">
                {title}
              </h1>
              <p className="text-slate-500 text-[11px] hidden sm:block truncate">{description}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onReset && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-bold text-slate-700 transition-colors"
              >
                <RotateCcw size={11} /> Reset
              </button>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 hover:bg-violet-50 text-[11px] font-bold text-slate-700 hover:text-violet-700 transition-colors"
            >
              <Download size={11} /> PDF
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-[11px] font-bold text-white transition-colors"
            >
              <Share2 size={11} /> Share
            </button>
          </div>
        </div>

        {/* Main Compact Calculator Card */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
          <div className="h-0.5 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-emerald-500" />
          <div className="p-3 sm:p-4">{children}</div>
        </div>

        {/* Collapsible Formula, Guide & FAQs (keeps tool single-screen) */}
        <details className="group bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <summary className="flex items-center justify-between px-3.5 py-2.5 cursor-pointer list-none text-xs font-bold text-slate-700 hover:text-violet-700 select-none">
            <span className="inline-flex items-center gap-1.5">
              <HelpCircle size={14} className="text-violet-600" />
              Guide, Formula, Key Takeaways &amp; FAQs
            </span>
            <ChevronDown size={15} className="text-slate-400 transition-transform group-open:rotate-180" />
          </summary>

          <div className="border-t border-slate-100 p-3.5 sm:p-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 space-y-5">
              <article className="prose prose-slate max-w-none">
                <h2 className="text-lg font-extrabold text-slate-950 mb-2">
                  {seoContent.content.heading}
                </h2>
                <div
                  dangerouslySetInnerHTML={{ __html: seoContent.content.body }}
                  className="text-slate-700 leading-relaxed space-y-3 text-xs sm:text-sm"
                />

                {seoContent.content.keyTakeaways.length > 0 && (
                  <div className="mt-4 bg-violet-50/70 p-3.5 rounded-xl border border-violet-200/70">
                    <h3 className="text-sm font-extrabold text-violet-950 mb-2">Key Takeaways</h3>
                    <ul className="space-y-1.5">
                      {seoContent.content.keyTakeaways.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-violet-900 font-medium">
                          <span className="mt-1.5 w-1.5 h-1.5 bg-emerald-500 rounded-full flex-shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>

              {seoContent.content.faq.length > 0 && (
                <div className="space-y-3 border-t border-slate-100 pt-4">
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-950 flex items-center gap-1.5">
                    <HelpCircle size={15} className="text-violet-600" /> Frequently Asked Questions
                  </h3>
                  <div className="space-y-2.5">
                    {seoContent.content.faq.map((faq, idx) => (
                      <div key={idx} className="border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                        <h4 className="font-bold text-slate-900 text-xs sm:text-sm mb-1">{faq.question}</h4>
                        <p className="text-slate-600 text-xs leading-relaxed">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="bg-[#090D1A] rounded-xl p-4 text-white space-y-2.5">
                <h4 className="font-extrabold text-sm">Explore Finance &amp; Cards</h4>
                <p className="text-slate-300 text-xs leading-relaxed">
                  Compare credit cards, Demat accounts, and partner loan portals before applying.
                </p>
                <Link
                  to="/products?tab=finance"
                  className="w-full bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold py-2 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs shadow transition-all"
                >
                  Browse Finance Hub <ArrowRight size={13} />
                </Link>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Note: Calculations run locally in your browser for educational planning and do not guarantee bank approval or market returns.
              </p>
            </div>
          </div>
        </details>
      </div>
    </div>
  );
};

export default CalculatorLayout;