import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calculator, ArrowLeft, ArrowRight } from 'lucide-react';
import { tools } from '../../data/tools';
import { updatePageSeo } from '../../utils/seo';

const DynamicCalculator = () => {
  const { slug } = useParams<{ slug: string }>();

  const title = slug
    ? slug
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
    : 'Calculator';

  useEffect(() => {
    updatePageSeo({
      title: `${title} – Free Online Tool | IndianBuy`,
      description: `Explore free online financial & shopping calculators including ${title.toLowerCase()} on IndianBuy.`,
      canonicalPath: slug ? `/calculator/${slug}` : '/tools',
      noIndex: true,
      followOnNoIndex: true,
    });
    window.scrollTo(0, 0);
  }, [title, slug]);

  const popularTools = tools.slice(0, 12);

  return (
    <div className="bg-[#F6F7FB] min-h-[calc(100dvh-3.5rem)] py-3 px-3 sm:px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 text-center mb-3 shadow-xs">
          <div className="w-10 h-10 bg-violet-50 text-violet-600 rounded-xl flex items-center justify-center mx-auto mb-2">
            <Calculator size={20} />
          </div>
          <h1 className="text-lg sm:text-2xl font-extrabold text-slate-950 mb-1">{title}</h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto mb-3">
            Choose from our live calculators below to run accurate EMI, SIP, NPS, EPF, Tax, and shopping discount math right away.
          </p>
          <Link
            to="/tools"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold text-xs transition-all shadow-sm"
          >
            <ArrowLeft size={14} /> Open Full Tools Library
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {popularTools.map((tool) => (
            <Link
              key={tool.id}
              to={tool.link}
              className="bg-white hover:bg-violet-50/50 border border-slate-200/80 hover:border-violet-300 rounded-xl p-2.5 flex items-center justify-between gap-2 transition-all"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{tool.name}</p>
                <p className="text-[10px] text-slate-500 truncate">{tool.category}</p>
              </div>
              <ArrowRight size={13} className="text-violet-600 shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DynamicCalculator;
