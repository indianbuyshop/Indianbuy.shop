import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  DollarSign,
  TrendingUp,
  Briefcase,
  ArrowRight,
  Activity,
  Landmark,
  PiggyBank,
  FileBarChart,
  ShoppingBag,
  Search,
  Flame,
} from 'lucide-react';
import { CALCULATOR_REGISTRY } from '../data/calculatorRegistry';
import { getSiteOrigin, updatePageSeo } from '../utils/seo';

const ToolsHub: React.FC = () => {
  const { categorySlug } = useParams();
  const navigate = useNavigate();
  const [filterText, setFilterText] = useState('');

  const categories = [
    {
      title: 'Loans',
      fullTitle: 'Loan Calculators',
      id: 'loans',
      icon: <DollarSign size={13} className="text-white" />,
      color: 'from-violet-600 to-indigo-600',
      tools: CALCULATOR_REGISTRY.filter((c) => c.category === 'Loans').map((c) => ({
        name: c.name.replace(/\s+Calculator$/i, ''),
        fullName: c.name,
        description: c.description,
        path: `/calculator/${c.slug}`,
      })),
    },
    {
      title: 'Investments',
      fullTitle: 'Investment Tools',
      id: 'investment',
      icon: <TrendingUp size={13} className="text-white" />,
      color: 'from-emerald-600 to-teal-600',
      tools: CALCULATOR_REGISTRY.filter((c) => c.category === 'Investments').map((c) => ({
        name: c.name.replace(/\s+Calculator$/i, ''),
        fullName: c.name,
        description: c.description,
        path: `/calculator/${c.slug}`,
      })),
    },
    {
      title: 'Tax & Salary',
      fullTitle: 'Tax & Salary Tools',
      id: 'tax',
      icon: <FileBarChart size={13} className="text-white" />,
      color: 'from-amber-500 to-orange-600',
      tools: CALCULATOR_REGISTRY.filter((c) => c.category === 'Tax & Salary').map((c) => ({
        name: c.name.replace(/\s+Calculator$/i, ''),
        fullName: c.name,
        description: c.description,
        path: `/calculator/${c.slug}`,
      })),
    },
    {
      title: 'Banking & Savings',
      fullTitle: 'Banking & Savings',
      id: 'banking',
      icon: <Landmark size={13} className="text-white" />,
      color: 'from-indigo-600 to-violet-600',
      tools: CALCULATOR_REGISTRY.filter((c) =>
        [
          'fd-calculator',
          'rd-calculator',
          'ppf-calculator',
          'ssy-calculator',
          'epf-calculator',
          'savings-goal-calculator',
          'emergency-fund-calculator',
        ].includes(c.slug)
      ).map((c) => ({
        name: c.name.replace(/\s+Calculator$/i, ''),
        fullName: c.name,
        description: c.description,
        path: `/calculator/${c.slug}`,
      })),
    },
    {
      title: 'Personal',
      fullTitle: 'Personal Finance',
      id: 'personal',
      icon: <PiggyBank size={13} className="text-white" />,
      color: 'from-rose-500 to-pink-600',
      tools: CALCULATOR_REGISTRY.filter((c) =>
        [
          'retirement-calculator',
          'fire-number-calculator',
          'net-worth-calculator',
          'inflation-calculator',
          'credit-card-payoff-calculator',
          'rent-vs-buy-calculator',
        ].includes(c.slug)
      ).map((c) => ({
        name: c.name.replace(/\s+Calculator$/i, ''),
        fullName: c.name,
        description: c.description,
        path: `/calculator/${c.slug}`,
      })),
    },
    {
      title: 'Shopping',
      fullTitle: 'Shopping & Card Savings',
      id: 'shopping',
      icon: <ShoppingBag size={13} className="text-white" />,
      color: 'from-fuchsia-600 to-violet-600',
      tools: CALCULATOR_REGISTRY.filter((c) => c.category === 'Shopping & Savings').map((c) => ({
        name: c.name.replace(/\s+Calculator$/i, ''),
        fullName: c.name,
        description: c.description,
        path: `/calculator/${c.slug}`,
      })),
    },
    {
      title: 'Business',
      fullTitle: 'Business, Trading & Property',
      id: 'business',
      icon: <Briefcase size={13} className="text-white" />,
      color: 'from-slate-700 to-slate-900',
      tools: [
        ...CALCULATOR_REGISTRY.filter((c) => c.category === 'Business & Other').map((c) => ({
          name: c.name.replace(/\s+Calculator$/i, ''),
          fullName: c.name,
          description: c.description,
          path: `/calculator/${c.slug}`,
        })),
        {
          name: 'Scientific Math',
          fullName: 'Scientific Math Calculator',
          description: 'Arithmetic, trigonometry, percentages & logs.',
          path: '/calculator/math-calculator',
        },
      ],
    },
    {
      title: 'Health & Utility',
      fullTitle: 'Health & Daily Utilities',
      id: 'health',
      icon: <Activity size={13} className="text-white" />,
      color: 'from-teal-600 to-emerald-600',
      tools: [
        ...CALCULATOR_REGISTRY.filter((c) => c.category === 'Health & Utility').map((c) => ({
          name: c.name.replace(/\s+Calculator$/i, ''),
          fullName: c.name,
          description: c.description,
          path: `/calculator/${c.slug}`,
        })),
        {
          name: 'Body Fat %',
          fullName: 'Body Fat Calculator',
          description: 'Estimate body fat %.',
          path: '/calculator/body-fat-calculator',
        },
        {
          name: 'Ideal Weight',
          fullName: 'Ideal Weight Calculator',
          description: 'Check ideal weight range.',
          path: '/calculator/ideal-weight-calculator',
        },
        {
          name: 'Running Pace',
          fullName: 'Running Pace Calculator',
          description: 'Calculate min/km pace.',
          path: '/calculator/pace-calculator',
        },
        {
          name: 'GPA',
          fullName: 'GPA Calculator',
          description: 'Compute semester or cumulative GPA.',
          path: '/calculator/gpa-calculator',
        },
      ],
    },
  ];

  const trending2026Category = {
    title: '2026 Trending',
    fullTitle: 'Trending 2026 Free Calculators & Tools',
    id: 'trending-2026',
    icon: <Flame size={13} className="text-white" />,
    color: 'from-rose-500 to-amber-500',
    tools: CALCULATOR_REGISTRY.filter((c) => c.trending2026).map((c) => ({
      name: c.name.replace(/\s+Calculator$/i, ''),
      fullName: c.name,
      description: c.description,
      path: `/calculator/${c.slug}`,
    })),
  };

  const activeCategory =
    categorySlug === 'trending-2026'
      ? trending2026Category
      : categorySlug
        ? categories.find((c) => c.id === categorySlug)
        : null;

  useEffect(() => {
    const origin = getSiteOrigin();
    const canonicalPath = categorySlug ? `/tools/${categorySlug}` : '/tools';
    const pageTitle = activeCategory
      ? `${activeCategory.fullTitle} | IndianBuy`
      : `${CALCULATOR_REGISTRY.length} Free Finance, AI & Shopping Calculators | IndianBuy`;
    const pageDescription = activeCategory
      ? `Use free ${activeCategory.fullTitle.toLowerCase()} with instant INR breakdowns and formulas on IndianBuy.`
      : `Use ${CALCULATOR_REGISTRY.length} free 2026 Indian EMI, SIP, new tax regime, crypto tax, AI token, EV vs petrol, solar ROI, and shopping discount calculators on IndianBuy.`;
    const listedTools = activeCategory
      ? activeCategory.tools
      : CALCULATOR_REGISTRY.map((c) => ({
          fullName: c.name,
          description: c.description,
          path: `/calculator/${c.slug}`,
        }));

    updatePageSeo({
      title: pageTitle,
      description: pageDescription,
      canonicalPath,
      keywords:
        'IndianBuy calculators, 2026 new tax regime calculator, AI token cost calculator, crypto tax India calculator, EV vs petrol calculator, EMI calculator India, SIP calculator',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: pageTitle,
          description: pageDescription,
          url: `${origin}${canonicalPath}`,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: pageTitle,
          numberOfItems: listedTools.length,
          itemListElement: listedTools.map((tool, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: tool.fullName,
            description: tool.description,
            url: `${origin}${tool.path}`,
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Tools', item: `${origin}/tools` },
            ...(activeCategory
              ? [{ '@type': 'ListItem', position: 3, name: activeCategory.title, item: `${origin}${canonicalPath}` }]
              : []),
          ],
        },
      ],
    });
    window.scrollTo(0, 0);
  }, [categorySlug, activeCategory]);

  const displayedCategories = (activeCategory ? [activeCategory] : categories)
    .map((cat) => ({
      ...cat,
      tools: cat.tools.filter(
        (t) =>
          !filterText.trim() ||
          t.fullName.toLowerCase().includes(filterText.toLowerCase()) ||
          t.description.toLowerCase().includes(filterText.toLowerCase())
      ),
    }))
    .filter((cat) => cat.tools.length > 0);

  return (
    <div className="bg-[#F6F7FB] min-h-[calc(100dvh-3.5rem)] font-sans flex flex-col">
      {/* Compact Header Bar */}
      <section className="bg-[#090D1A] text-white py-2 border-b border-white/10 shrink-0">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-4 space-y-1.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <div className="min-w-0 flex items-baseline gap-2 flex-wrap">
              <h1 className="text-sm sm:text-lg font-extrabold text-white tracking-tight">
                {activeCategory ? activeCategory.fullTitle : `${CALCULATOR_REGISTRY.length}+ Calculators & Tools`}
              </h1>
              <span className="text-[11px] text-slate-400 hidden md:inline">
                Instant, private browser calculations
              </span>
            </div>

            <div className="w-full sm:w-56 relative shrink-0">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search tools..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                className="w-full pl-7 pr-2.5 py-1 rounded-lg bg-white text-slate-900 placeholder-slate-400 text-[11px] focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
            <button
              type="button"
              onClick={() => navigate('/tools')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap shrink-0 transition-colors ${
                !categorySlug
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              All ({CALCULATOR_REGISTRY.length}+)
            </button>
            <button
              type="button"
              onClick={() => navigate('/tools/trending-2026')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap shrink-0 transition-colors ${
                categorySlug === 'trending-2026'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-white/15 text-amber-300 hover:bg-white/25'
              }`}
            >
              2026 Trending ({trending2026Category.tools.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(`/tools/${cat.id}`)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap shrink-0 transition-colors ${
                  categorySlug === cat.id
                    ? 'bg-violet-600 text-white'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Single-Screen Fit Bento Grid (Mobile 3-col chips, Desktop 4-col categories) */}
      <div className="max-w-7xl w-full mx-auto px-2 sm:px-4 py-2 flex-1">
        <div
          className={`grid gap-1.5 sm:gap-2 ${
            displayedCategories.length === 1
              ? 'grid-cols-1'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {displayedCategories.map((category) => (
            <section
              key={category.id}
              id={category.id}
              className="bg-white rounded-lg sm:rounded-xl border border-slate-200/80 px-2 py-1.5 sm:p-2 shadow-2xs flex flex-col"
            >
              <div className="flex items-center justify-between gap-1.5 mb-1">
                <div className="flex items-center gap-1 min-w-0">
                  <div className={`p-0.5 sm:p-1 rounded bg-gradient-to-br ${category.color} shrink-0`}>
                    {category.icon}
                  </div>
                  <h2 className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide text-slate-800 truncate">
                    {category.title}
                  </h2>
                </div>
                <span className="text-[10px] font-bold text-slate-400 tabular-nums shrink-0">
                  {category.tools.length}
                </span>
              </div>

              <div
                className={`grid gap-1 ${
                  displayedCategories.length === 1
                    ? 'grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6'
                    : 'grid-cols-3 sm:grid-cols-2'
                }`}
              >
                {category.tools.map((tool) => (
                  <Link
                    to={tool.path}
                    key={tool.path}
                    title={tool.description}
                    className="group bg-[#F6F7FB] hover:bg-violet-50 px-1.5 py-1 rounded border border-slate-200/70 hover:border-violet-300 transition-colors flex items-center justify-between gap-1 min-w-0"
                  >
                    <span className="text-[10px] sm:text-[11px] font-semibold text-slate-800 group-hover:text-violet-700 truncate leading-tight">
                      {tool.name}
                    </span>
                    <ArrowRight
                      size={10}
                      className="text-slate-400 group-hover:text-violet-600 shrink-0 hidden sm:block"
                    />
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>

        {displayedCategories.length === 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-4 text-center text-xs text-slate-500">
            No calculators matched &ldquo;{filterText}&rdquo;.
          </div>
        )}
      </div>
    </div>
  );
};

export default ToolsHub;