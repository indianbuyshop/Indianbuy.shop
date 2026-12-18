import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Mail,
  Info,
  Scale,
  Cookie,
  FileText,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';
import { updatePageSeo, getSiteOrigin } from '../utils/seo';
import FaqAccordion from '../components/FaqAccordion';
import { WEBSITE_FAQS, WEBSITE_FAQ_CATEGORIES, WebsiteFaqCategory } from '../data/faqs';
import { BRAND_DEVELOPER, BRAND_EMAIL } from '../config/brand';

export type StaticPageType =
  | 'about'
  | 'faq'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'affiliate-disclosure'
  | 'disclaimer'
  | 'cookie-policy';

interface StaticPageProps {
  type: StaticPageType | string;
}

const StaticPage: React.FC<StaticPageProps> = ({ type }) => {
  const normalizedType = (type as StaticPageType) || 'about';
  const [faqCategory, setFaqCategory] = useState<'all' | WebsiteFaqCategory>('all');

  useEffect(() => {
    const seoMap: Record<
      StaticPageType,
      { title: string; description: string; canonicalPath: string }
    > = {
      about: {
        title: 'About IndianBuy – Deals, Finance & Smart Tools',
        description:
          'Learn how IndianBuy brings together verified online brand deals, credit cards, financial comparisons, and 75+ free 2026 calculators.',
        canonicalPath: '/about',
      },
      faq: {
        title: 'Frequently Asked Questions (FAQ) | IndianBuy',
        description:
          'Straight, factual answers about how IndianBuy works, how live brands, deals, coupons, and financial listings are handled, and how our browser-based calculators protect your privacy.',
        canonicalPath: '/faq',
      },
      contact: {
        title: 'Contact IndianBuy – Support & Partnerships',
        description:
          'Reach the IndianBuy team for calculator feedback, broken deal reports, or brand and partner inquiries.',
        canonicalPath: '/contact',
      },
      privacy: {
        title: 'Privacy Policy | IndianBuy',
        description:
          'Read IndianBuy’s privacy policy explaining how local browser calculation data, cookies, and partner redirects are handled.',
        canonicalPath: '/privacy',
      },
      terms: {
        title: 'Terms of Use | IndianBuy',
        description:
          'Review IndianBuy’s Terms of Use covering calculator estimates, third-party merchant terms, and platform usage rules.',
        canonicalPath: '/terms',
      },
      'affiliate-disclosure': {
        title: 'Affiliate Disclosure | IndianBuy',
        description:
          'Full transparency: IndianBuy may earn affiliate commissions on qualifying partner purchases or financial sign-ups at zero extra cost to users.',
        canonicalPath: '/affiliate-disclosure',
      },
      disclaimer: {
        title: 'Financial Disclaimer & Disclosure | IndianBuy',
        description:
          'Important notice regarding financial calculators, third-party partner rates, and affiliate disclosures on IndianBuy.',
        canonicalPath: '/disclaimer',
      },
      'cookie-policy': {
        title: 'Cookie Policy | IndianBuy',
        description:
          'Understand how IndianBuy and verified affiliate partners use browser storage and cookies.',
        canonicalPath: '/cookie-policy',
      },
    };

    const meta = seoMap[normalizedType] || seoMap.about;
    if (normalizedType === 'faq') {
      const origin = getSiteOrigin();
      updatePageSeo({
        ...meta,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: WEBSITE_FAQS.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
              },
            })),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
              { '@type': 'ListItem', position: 2, name: 'FAQ', item: `${origin}/faq` },
            ],
          },
        ],
      });
    } else {
      updatePageSeo(meta);
    }
    window.scrollTo(0, 0);
  }, [normalizedType]);

  const filteredFaqs =
    faqCategory === 'all'
      ? WEBSITE_FAQS
      : WEBSITE_FAQS.filter((item) => item.category === faqCategory);

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-slate-900 pb-20">
      {/* Dark Header Banner */}
      <section className="bg-[#090D1A] text-white py-10 sm:py-12 border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-300 mb-3">
            <ShieldCheck size={15} /> IndianBuy Trust &amp; Legal Center
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {normalizedType === 'about' && 'About IndianBuy'}
            {normalizedType === 'faq' && 'Frequently Asked Questions'}
            {normalizedType === 'contact' && 'Contact & Support'}
            {normalizedType === 'privacy' && 'Privacy Policy'}
            {normalizedType === 'terms' && 'Terms of Use'}
            {normalizedType === 'affiliate-disclosure' && 'Affiliate Disclosure'}
            {normalizedType === 'disclaimer' && 'Financial Disclaimer & Disclosure'}
            {normalizedType === 'cookie-policy' && 'Cookie Policy'}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-2xl">
            {normalizedType === 'faq'
              ? 'Straight, factual answers about how IndianBuy works, our live product listings, and our browser-based tools.'
              : 'Clear, user-first policies designed around transparency, privacy, and honest comparisons.'}
          </p>

          {/* Quick Trust Tabs */}
          <div className="flex flex-wrap gap-2 mt-6">
            {[
              { label: 'About', to: '/about', key: 'about' },
              { label: 'FAQ', to: '/faq', key: 'faq' },
              { label: 'Contact', to: '/contact', key: 'contact' },
              { label: 'Privacy', to: '/privacy', key: 'privacy' },
              { label: 'Terms', to: '/terms', key: 'terms' },
              { label: 'Affiliate Disclosure', to: '/affiliate-disclosure', key: 'affiliate-disclosure' },
              { label: 'Disclaimer', to: '/disclaimer', key: 'disclaimer' },
              { label: 'Cookie Policy', to: '/cookie-policy', key: 'cookie-policy' },
            ].map((item) => (
              <Link
                key={item.key}
                to={item.to}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  normalizedType === item.key
                    ? 'bg-gradient-to-r from-violet-600 to-emerald-500 text-white'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 mt-8">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-10 space-y-6 text-slate-700 leading-relaxed">
          {normalizedType === 'about' && (
            <>
              <div className="flex items-center gap-3 text-violet-700 font-bold text-sm">
                <Info size={20} /> Our Mission
              </div>
              <p className="text-base sm:text-lg text-slate-800 font-medium">
                <strong>IndianBuy</strong> combines verified online brand coupons, financial product discovery, and free interactive calculators in one fast, mobile-ready platform.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <p className="font-extrabold text-slate-950 text-sm mb-1">Live Brand Catalog</p>
                  <p className="text-xs text-slate-600">
                    Synchronized deals and stores across all active finance, shopping, and AI software categories available from our live partner catalog.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <p className="font-extrabold text-slate-950 text-sm mb-1">75+ Smart Calculators</p>
                  <p className="text-xs text-slate-600">
                    EMI, SIP, Income Tax, GST, Cashback, Brokerage, and everyday planning tools running locally in your browser.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <p className="font-extrabold text-slate-950 text-sm mb-1">Strict White-Label Clarity</p>
                  <p className="text-xs text-slate-600">
                    Clean consumer pages with clear affiliate disclosures and zero fabricated fees or interest claims.
                  </p>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-violet-50/70 border border-violet-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="text-slate-700">
                  Designed &amp; Developed by <strong className="text-slate-950 font-extrabold">{BRAND_DEVELOPER}</strong>
                </span>
                <a
                  href={`mailto:${BRAND_EMAIL}`}
                  className="inline-flex items-center gap-1.5 text-violet-700 font-bold hover:underline"
                >
                  <Mail size={14} /> {BRAND_EMAIL}
                </a>
              </div>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 text-white font-bold text-xs sm:text-sm hover:bg-violet-500"
                >
                  Explore Marketplace <ArrowRight size={15} />
                </Link>
                <Link
                  to="/tools"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-800 font-bold text-xs sm:text-sm hover:bg-slate-50"
                >
                  Open Financial Calculators
                </Link>
              </div>
            </>
          )}

          {normalizedType === 'faq' && (
            <>
              <div className="flex items-center gap-3 text-violet-700 font-bold text-sm">
                <HelpCircle size={20} /> Website, Product &amp; Tool Answers
              </div>
              <p className="text-sm sm:text-base text-slate-600">
                Every answer below reflects how IndianBuy actually works today—with no invented interest rates, fees, prices, or guarantees. For questions tied to a specific brand or deal, check the FAQ section on that product’s page.
              </p>

              <div className="flex flex-wrap gap-2 pt-1" role="group" aria-label="Filter FAQ topics">
                {WEBSITE_FAQ_CATEGORIES.map((cat) => {
                  const active = faqCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFaqCategory(cat.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-violet-50 hover:text-violet-700 hover:border-violet-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <FaqAccordion
                key={faqCategory}
                items={filteredFaqs}
                defaultOpenCount={1}
                surface="subtle"
                idPrefix="site-faq"
              />

              <div className="pt-2 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-slate-600">
                <p>
                  Still need help or want to flag a broken link? Write to{' '}
                  <a
                    href={`mailto:${BRAND_EMAIL}`}
                    className="text-violet-700 font-bold hover:underline"
                  >
                    {BRAND_EMAIL}
                  </a>{' '}
                  or visit{' '}
                  <Link to="/contact" className="text-violet-700 font-bold hover:underline">
                    Contact
                  </Link>
                  .
                </p>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 hover:text-violet-700 shrink-0"
                >
                  Browse All Products <ArrowRight size={14} />
                </Link>
              </div>
            </>
          )}

          {normalizedType === 'contact' && (
            <>
              <div className="flex items-center gap-3 text-violet-700 font-bold text-sm">
                <Mail size={20} /> Get in Touch with IndianBuy
              </div>
              <p>
                We welcome feedback about calculator accuracy, expired coupons, broken merchant links, or partnership inquiries. We typically respond within 24–48 business hours.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="p-5 rounded-2xl bg-violet-50 border border-violet-100">
                  <h2 className="font-extrabold text-slate-950 text-base mb-1.5">
                    User Support &amp; Feedback
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mb-3">
                    Report a bug, suggest a new calculator, or flag an expired coupon code.
                  </p>
                  <a
                    href={`mailto:${BRAND_EMAIL}`}
                    className="inline-flex items-center gap-2 text-violet-700 font-bold text-sm hover:underline"
                  >
                    <Mail size={16} /> {BRAND_EMAIL}
                  </a>
                </div>
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-100">
                  <h2 className="font-extrabold text-slate-950 text-base mb-1.5">
                    Brand &amp; Advertising Partnerships
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mb-3">
                    Collaborate on featured brand placements or verified store campaigns.
                  </p>
                  <a
                    href={`mailto:${BRAND_EMAIL}?subject=IndianBuy%20Partnership`}
                    className="inline-flex items-center gap-2 text-emerald-700 font-bold text-sm hover:underline"
                  >
                    <Mail size={16} /> {BRAND_EMAIL}
                  </a>
                </div>
              </div>
              <p className="text-xs text-slate-500 pt-2">
                Platform Developer: <strong className="text-slate-700">{BRAND_DEVELOPER}</strong> • Note: IndianBuy does not provide personalized investment, loan approval, or tax advice via email.
              </p>
            </>
          )}

          {normalizedType === 'privacy' && (
            <>
              <div className="flex items-center gap-3 text-violet-700 font-bold text-sm">
                <ShieldCheck size={20} /> Privacy Commitment
              </div>
              <p>
                <strong>Client-Side Financial Privacy:</strong> Numbers you enter into IndianBuy calculators (income, loan amounts, SIP inputs, tax values) are processed locally inside your browser and are not stored on IndianBuy servers.
              </p>
              <h2 className="text-lg font-extrabold text-slate-950 pt-2">
                1. Information Collected Automatically
              </h2>
              <p className="text-sm">
                Standard server logs may record non-identifying request metadata such as browser type, timestamps, and requested routes for uptime monitoring and abuse prevention.
              </p>
              <h2 className="text-lg font-extrabold text-slate-950 pt-2">
                2. Local Browser Preferences
              </h2>
              <p className="text-sm">
                Comparison selections or UI dismissals (such as promotional notice preferences) may use browser <code>localStorage</code> or <code>sessionStorage</code> purely for usability.
              </p>
              <h2 className="text-lg font-extrabold text-slate-950 pt-2">
                3. Outbound Merchant Redirects
              </h2>
              <p className="text-sm">
                When you click “Apply Now” or “Grab Deal” to visit a bank or online store, their respective privacy policy governs any application or checkout forms on their domain.
              </p>
            </>
          )}

          {normalizedType === 'terms' && (
            <>
              <div className="flex items-center gap-3 text-violet-700 font-bold text-sm">
                <FileText size={20} /> Platform Terms of Use
              </div>
              <p className="text-sm">
                By accessing IndianBuy, you agree to use our calculators, comparison tables, and outbound merchant links solely for lawful personal and informational purposes.
              </p>
              <ul className="space-y-3 text-sm pt-2">
                {[
                  'Calculator outputs are mathematical approximations and do not guarantee bank loan sanction, tax assessment outcomes, or investment returns.',
                  'Coupon codes, discounts, and card perks are governed by the respective official merchant or financial institution and may expire without advance notice.',
                  'IndianBuy does not directly process orders, payments, KYC verifications, or customer refunds on third-party stores.',
                  'Automated scraping or abuse of IndianBuy API endpoints is prohibited.',
                ].map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 size={17} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {normalizedType === 'affiliate-disclosure' && (
            <>
              <div className="bg-emerald-50 border-l-4 border-emerald-600 p-4 rounded-r-2xl">
                <p className="font-extrabold text-emerald-950 text-sm">
                  Clear Affiliate Disclosure
                </p>
                <p className="text-xs sm:text-sm text-emerald-900 mt-1">
                  IndianBuy participates in partner affiliate marketing programs. When you click a product, credit card, coupon, or store link on IndianBuy and complete a qualifying action or purchase, IndianBuy may earn a referral commission at <strong>zero extra cost to you</strong>.
                </p>
              </div>
              <h2 className="text-lg font-extrabold text-slate-950 pt-2">
                How Commissions Keep IndianBuy Free
              </h2>
              <p className="text-sm">
                Referral fees from partner networks help maintain server infrastructure, live deal synchronization, and 75+ free calculators without charging visitors a subscription fee.
              </p>
              <h2 className="text-lg font-extrabold text-slate-950 pt-2">
                Editorial Independence
              </h2>
              <p className="text-sm">
                Commission eligibility never overrides our commitment against inventing fake interest rates, fake fees, or unverified discounts. Always verify final eligibility, APR, fees, and coupon applicability directly on the official partner website.
              </p>
            </>
          )}

          {normalizedType === 'disclaimer' && (
            <>
              <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-2xl flex items-start gap-3">
                <AlertTriangle size={20} className="text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-extrabold text-amber-950 text-sm">
                    Not Financial, Investment, Legal, or Tax Advice
                  </p>
                  <p className="text-xs sm:text-sm text-amber-900 mt-1">
                    IndianBuy is an informational comparison portal and calculator suite. We are not a bank, NBFC, SEBI-registered investment advisor, or tax practitioner.
                  </p>
                </div>
              </div>
              <h2 className="text-lg font-extrabold text-slate-950 pt-2">
                1. Financial &amp; Market Risk Notice
              </h2>
              <p className="text-sm">
                Mutual fund, stock, and Demat investments are subject to market risks. Credit card approvals, loan interest rates, and processing fees depend solely on your credit profile and lender underwriting policies.
              </p>
              <h2 className="text-lg font-extrabold text-slate-950 pt-2">
                2. Calculator Estimations
              </h2>
              <p className="text-sm">
                Every calculator uses standard mathematical formulas, yet actual bank amortization schedules, statutory tax surcharges, or merchant discounts may vary due to rounding rules or policy changes.
              </p>
              <h2 className="text-lg font-extrabold text-slate-950 pt-2">
                3. Affiliate Notice
              </h2>
              <p className="text-sm">
                IndianBuy may earn an affiliate commission from qualifying partner referrals at no additional cost to you.{' '}
                <Link to="/affiliate-disclosure" className="text-violet-700 font-bold hover:underline">
                  View full Affiliate Disclosure
                </Link>
                .
              </p>
            </>
          )}

          {normalizedType === 'cookie-policy' && (
            <>
              <div className="flex items-center gap-3 text-violet-700 font-bold text-sm">
                <Cookie size={20} /> Cookie &amp; Browser Storage Policy
              </div>
              <p className="text-sm">
                IndianBuy minimizes tracking and uses browser storage primarily for essential user experience preferences and partner attribution when clicking external deals.
              </p>
              <h2 className="text-lg font-extrabold text-slate-950 pt-2">
                1. Essential Functional Storage
              </h2>
              <p className="text-sm">
                <code>sessionStorage</code> and <code>localStorage</code> keep your selected items in the Compare tool and remember dismissed announcements across page views.
              </p>
              <h2 className="text-lg font-extrabold text-slate-950 pt-2">
                2. Partner Referral Cookies
              </h2>
              <p className="text-sm">
                Clicking outbound merchant offers may set referral attribution cookies on the partner’s domain so your visit is credited properly under merchant affiliate programs.
              </p>
              <h2 className="text-lg font-extrabold text-slate-950 pt-2">
                3. Managing Cookies
              </h2>
              <p className="text-sm">
                You can clear or restrict cookies anytime through your browser settings without losing access to IndianBuy’s calculators.
              </p>
            </>
          )}

          {normalizedType !== 'about' &&
            normalizedType !== 'faq' &&
            normalizedType !== 'contact' &&
            normalizedType !== 'privacy' &&
            normalizedType !== 'terms' &&
            normalizedType !== 'affiliate-disclosure' &&
            normalizedType !== 'disclaimer' &&
            normalizedType !== 'cookie-policy' && (
              <div className="flex items-center gap-3">
                <Scale size={20} className="text-violet-700" />
                <p>Information page requested: {type}</p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default StaticPage;