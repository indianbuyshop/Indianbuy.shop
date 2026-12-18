import { BlogPost } from '../types';
import { extraBlogPosts } from './extraBlogPosts';

export const BLOG_CATEGORIES = [
  'All',
  'Credit Cards',
  'Loans',
  'Investments',
  'Demat Accounts',
  'Mutual Funds',
  'Personal Finance',
  'Saving Money',
  'AI Tools',
  'Software Reviews',
  'Shopping Guides',
] as const;

export const blogPosts: BlogPost[] = [
  {
    id: '1',
    slug: 'home-loan-prepayment-guide',
    title: 'How to Reduce Your Home Loan Interest by Lakhs Using Smart Prepayments',
    excerpt:
      'Small annual prepayments and step-up EMIs early in a 20-year housing loan attack principal directly and cut years off your repayment timeline.',
    category: 'Loans',
    author: 'Amit Verma, CFA',
    date: 'Jan 15, 2025',
    readTime: '5 min read',
    image:
      'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=80',
    relatedToolLink: '/calculator/loan-prepayment-calculator',
    relatedToolName: 'Loan Prepayment Calculator',
    relatedProductLink: '/products/finance?q=loan',
    relatedProductLabel: 'Compare Home Loans',
    sections: [
      {
        id: 'why-early-prepayment-matters',
        heading: '1. Why Early Principal Prepayments Matter Most',
        paragraphs: [
          'During the first five to seven years of a standard 20-year home loan, the majority of each monthly EMI pays down interest rather than principal. Because interest is computed monthly on the reducing balance, any extra principal payment in those early years eliminates compounding interest on that chunk for the entire remaining tenure.',
        ],
      },
      {
        id: 'one-extra-emi-rule',
        heading: '2. The One Extra EMI Per Year Habit',
        paragraphs: [
          'Paying just one additional EMI each year — for example using an annual bonus or tax refund — steadily pulls down outstanding principal without straining monthly household cash flow.',
        ],
        bullets: [
          'Direct lump-sum prepayments reduce principal immediately with zero interest impact going forward.',
          'Check your lender agreement: floating-rate home loans for individual borrowers generally carry zero prepayment penalties under RBI guidelines.',
          'Always ask your bank to shorten tenure rather than reduce EMI if your goal is maximum interest savings.',
        ],
      },
      {
        id: 'step-up-emi-and-refinancing',
        heading: '3. Step-Up EMIs and Balance Transfers',
        paragraphs: [
          'As household income rises by 6–10% annually, increasing your EMI by even 5% per year dramatically accelerates loan freedom. If your existing interest rate is noticeably higher than current market offers, evaluate switching costs using a balance transfer check.',
        ],
      },
    ],
  },
  {
    id: '2',
    slug: 'sip-vs-lumpsum',
    title: 'SIP vs Lumpsum Investing: Choosing the Right Strategy for Your Cash Flow',
    excerpt:
      'Understand rupee cost averaging, sequence-of-returns risk, and when a Systematic Investment Plan beats one-time lumpsum deployment.',
    category: 'Mutual Funds',
    author: 'Sarah Jenkins',
    date: 'Jan 22, 2025',
    readTime: '5 min read',
    image:
      'https://images.unsplash.com/photo-1579532537598-459ecdaf39cc?auto=format&fit=crop&w=900&q=80',
    relatedToolLink: '/calculator/sip-calculator',
    relatedToolName: 'SIP Return Calculator',
    relatedProductLink: '/products/finance',
    relatedProductLabel: 'Explore Mutual Fund Platforms',
    sections: [
      {
        id: 'case-for-sip',
        heading: '1. How SIP Protects Salaried Investors',
        paragraphs: [
          'A Systematic Investment Plan (SIP) automatically invests a fixed amount every month across market cycles. When equity markets dip, your fixed rupee contribution accumulates more mutual fund units; when markets rally, existing units gain value.',
        ],
        bullets: [
          'Matches monthly salary inflows naturally without waiting to accumulate large cash.',
          'Eliminates emotional market-timing paralysis during volatility.',
          'Supports annual step-up increases aligned with salary appraisals.',
        ],
      },
      {
        id: 'case-for-lumpsum',
        heading: '2. When Lumpsum (or STP) Makes Sense',
        paragraphs: [
          'If you receive a bonus, inheritance, or property sale proceeds, deploying into a liquid fund and scheduling a Systematic Transfer Plan (STP) over 6–12 months balances earning debt yields while gradually entering equities.',
        ],
      },
      {
        id: 'action-plan',
        heading: '3. Model Both Scenarios Before Committing',
        paragraphs: [
          'Run realistic long-term return assumptions alongside inflation in our SIP and Lumpsum calculators before finalizing an asset allocation aligned with your risk tolerance.',
        ],
      },
    ],
  },
  {
    id: '3',
    slug: 'old-vs-new-tax-regime-2024',
    title: 'Old vs New Tax Regime in India: How Salaried Earners Should Compare',
    excerpt:
      'Compare slab structures, standard deductions, HRA, and Section 80C deductions side-by-side to choose the lower-tax option legally.',
    category: 'Personal Finance',
    author: 'CA Rahul Iyer',
    date: 'Feb 04, 2025',
    readTime: '6 min read',
    image:
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
    relatedToolLink: '/calculator/income-tax-calculator',
    relatedToolName: 'Income Tax Calculator',
    relatedProductLink: '/products/finance',
    relatedProductLabel: 'Tax Filing Services',
    sections: [
      {
        id: 'new-regime-highlights',
        heading: '1. Why the New Tax Regime Works for Minimal Deductions',
        paragraphs: [
          'The New Tax Regime offers simplified lower slab rates and an enhanced standard deduction for salaried employees, without requiring proof submissions for rent receipts, life insurance, or Section 80C lock-ins.',
        ],
      },
      {
        id: 'old-regime-highlights',
        heading: '2. When the Old Regime Still Saves More',
        paragraphs: [
          'Taxpayers claiming substantial House Rent Allowance (HRA), home loan interest under Section 24(b), full Section 80C limits, NPS contributions under 80CCD(1B), and health insurance under 80D should calculate total eligible deductions carefully.',
        ],
        bullets: [
          'Estimate net taxable income under both regimes every April before declaring to HR.',
          'Never buy low-yield lock-in policies purely to save tax if the New Regime already lowers your outgo.',
          'Review employer NPS contribution options available under both frameworks.',
        ],
      },
    ],
  },
  {
    id: '4',
    slug: 'best-credit-cards-travel',
    title: 'How to Evaluate Credit Cards for Travel Lounge Access & Rewards',
    excerpt:
      'Look beyond flashy headline percentages: check spend caps, lounge visit milestones, forex markup, and renewal fee waivers before applying.',
    category: 'Credit Cards',
    author: 'Priya Sharma',
    date: 'Feb 12, 2025',
    readTime: '5 min read',
    image:
      'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=900&q=80',
    relatedToolLink: '/calculator/forex-markup-calculator',
    relatedToolName: 'Forex Markup Calculator',
    relatedProductLink: '/products/credit-cards',
    relatedProductLabel: 'Compare Credit Cards',
    sections: [
      {
        id: 'lounge-and-milestone-rules',
        heading: '1. Check Quarterly Spend Conditions on Lounge Access',
        paragraphs: [
          'Many Indian banks now tie domestic airport lounge visits to minimum quarterly card spending rather than unconditional complimentary entry. Always review the latest official bank schedule of charges before relying on a card at the terminal.',
        ],
      },
      {
        id: 'effective-reward-rate',
        heading: '2. Calculate Real Net Cashback vs Point Value',
        paragraphs: [
          'Headline reward points sound generous, yet redemption value varies dramatically across flights, vouchers, and statement credit. Compare effective percentage value after accounting for annual renewal fees and GST.',
        ],
        bullets: [
          'Zero-annual-fee or lifetime-free cards suit low-to-moderate spenders.',
          'Frequent international flyers should check foreign currency markup (typically 1.99% to 3.5% + GST).',
          'Paying full statement balances before the due date protects credit scores and avoids high revolving interest.',
        ],
      },
    ],
  },
  {
    id: '5',
    slug: 'emergency-fund-guide',
    title: 'Why You Need a Liquid Emergency Fund Before Starting Equity Investments',
    excerpt:
      'Protect your family from unexpected medical bills or income disruptions without breaking long-term SIPs or taking high-cost personal loans.',
    category: 'Saving Money',
    author: 'Amit Verma, CFA',
    date: 'Feb 18, 2025',
    readTime: '4 min read',
    image:
      'https://images.unsplash.com/photo-1579621970795-87facc2f976d?auto=format&fit=crop&w=900&q=80',
    relatedToolLink: '/calculator/emergency-fund-calculator',
    relatedToolName: 'Emergency Fund Calculator',
    relatedProductLink: '/products/finance',
    relatedProductLabel: 'Savings Accounts & FDs',
    sections: [
      {
        id: 'sizing-your-corpus',
        heading: '1. Sizing Your Safety Buffer (6 to 12 Months)',
        paragraphs: [
          'Count mandatory monthly outflows: rent or home EMI, groceries, school fees, utilities, and insurance premiums. Salaried households with stable dual incomes often target 6 months, while freelancers or single-earner families benefit from 9 to 12 months.',
        ],
      },
      {
        id: 'where-to-park-emergency-money',
        heading: '2. Prioritize Liquidity and Capital Safety Over High Yield',
        paragraphs: [
          'An emergency fund is insurance, not a return-maximizing asset. Avoid stocks, volatile equity funds, or locked tax-saving instruments for this money.',
        ],
        bullets: [
          'Keep 1–2 months of expenses in an instant-access savings account.',
          'Use sweep-in Fixed Deposits or instant-redemption liquid mutual funds for the remaining reserve.',
          'Replenish the fund promptly whenever you withdraw from it.',
        ],
      },
    ],
  },
  {
    id: '6',
    slug: 'power-of-compounding',
    title: 'The Power of Compounding: Why Starting 5 Years Early Doubles Long-Term Wealth',
    excerpt:
      'Time in the market outweighs chasing short-term tips. See how consistent monthly compounding accelerates wealth in the final decade.',
    category: 'Investments',
    author: 'Sarah Jenkins',
    date: 'Feb 24, 2025',
    readTime: '4 min read',
    image:
      'https://images.unsplash.com/photo-1611974765270-ca1258634369?auto=format&fit=crop&w=900&q=80',
    relatedToolLink: '/calculator/compound-interest-calculator',
    relatedToolName: 'Compound Interest Calculator',
    relatedProductLink: '/products/finance',
    relatedProductLabel: 'Explore SIP Platforms',
    sections: [
      {
        id: 'exponential-curve',
        heading: '1. Why Compounding Looks Slow at First',
        paragraphs: [
          'Compounding earns returns not only on your initial principal, but on every reinvested gain from previous years. During years 1 to 7 the curve feels modest; during years 12 to 20, investment growth often exceeds annual contributions.',
        ],
      },
      {
        id: 'rule-of-72',
        heading: '2. Estimating Doubling Time with the Rule of 72',
        paragraphs: [
          'Divide 72 by your expected net annual compounding rate to approximate how many years it takes to double capital. Always factor inflation to measure real purchasing-power growth.',
        ],
      },
    ],
  },
  {
    id: '7',
    slug: 'demat-account-checklist-beginners',
    title: 'Demat Account Checklist: Zero AMC, Brokerage & Hidden Charges Explained',
    excerpt:
      'Before opening a Demat and trading account in India, verify account maintenance charges, equity delivery fees, DP charges, and SEBI registration.',
    category: 'Demat Accounts',
    author: 'Neha Kapoor',
    date: 'Mar 02, 2025',
    readTime: '5 min read',
    image:
      'https://images.unsplash.com/photo-1642790106117-e829e14a795f?auto=format&fit=crop&w=900&q=80',
    relatedToolLink: '/calculator/brokerage-calculator',
    relatedToolName: 'Brokerage Calculator',
    relatedProductLink: '/products/finance',
    relatedProductLabel: 'Browse Demat Accounts',
    sections: [
      {
        id: 'delivery-vs-intraday-fees',
        heading: '1. Compare Equity Delivery vs Intraday / F&O Pricing',
        paragraphs: [
          'Discount brokers often charge ₹0 for equity delivery while capping intraday and derivatives orders at a flat per-order fee. However, statutory charges such as STT, SEBI turnover fees, stamp duty, and DP sell charges still apply on every sale.',
        ],
      },
      {
        id: 'checklist-before-kyc',
        heading: '2. Essential Checks Before Completing KYC',
        paragraphs: [
          'Verify whether zero Annual Maintenance Charge (AMC) applies unconditionally or only for Basic Services Demat Accounts (BSDA) below threshold holdings.',
        ],
        bullets: [
          'Confirm SEBI registration and CDSL/NSDL depository linkage.',
          'Check mobile app reliability, ASBA IPO application speed, and pledge margins.',
          'Test total round-trip break-even cost using a brokerage calculator before placing trades.',
        ],
      },
    ],
  },
  {
    id: '8',
    slug: 'best-ai-tools-productivity-workflow',
    title: 'How to Build a Practical AI Tools Stack for Writing, Design & Automation',
    excerpt:
      'Avoid subscription fatigue: combine verified AI writing, image, voice, and automation tools cleanly without overpaying for overlapping SaaS plans.',
    category: 'AI Tools',
    author: 'Rohan Malhotra',
    date: 'Mar 08, 2025',
    readTime: '5 min read',
    image:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80',
    relatedToolLink: '/calculator/roi-calculator',
    relatedToolName: 'ROI Calculator',
    relatedProductLink: '/products/ai-tools',
    relatedProductLabel: 'Explore AI Tools Deals',
    sections: [
      {
        id: 'audit-before-subscribing',
        heading: '1. Audit Weekly Workflows Before Paying for Monthly Seats',
        paragraphs: [
          'Most creators and small teams waste budget on overlapping subscriptions. Start by mapping recurring bottlenecks across drafting, visuals, audio cleanup, and client reporting.',
        ],
      },
      {
        id: 'smart-saas-savings',
        heading: '2. Save on Annual Billing & Partner Offers',
        paragraphs: [
          'Once a tool proves weekly value during a free trial, annual plans combined with verified coupon codes frequently save 20–45% compared to month-to-month billing.',
        ],
        bullets: [
          'Check export rights and commercial usage terms before publishing client assets.',
          'Use separate work emails or virtual cards with spend caps to manage renewals cleanly.',
          'Compare partner discounts inside our AI Tools & SaaS marketplace.',
        ],
      },
    ],
  },
  {
    id: '9',
    slug: 'hosting-vpn-saas-software-buying-guide',
    title: 'Hosting, Domains & VPN Buying Guide: Understanding Renewal Pricing vs Intro Deals',
    excerpt:
      'Web hosting and cybersecurity software often advertise deep first-year discounts. Learn how to evaluate renewal rates, SSL, backups, and refund policies.',
    category: 'Software Reviews',
    author: 'Vikram Nair',
    date: 'Mar 14, 2025',
    readTime: '5 min read',
    image:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80',
    relatedToolLink: '/calculator/discount-gst-calculator',
    relatedToolName: 'Discount + GST Calculator',
    relatedProductLink: '/products/software',
    relatedProductLabel: 'Compare Hosting & Domains',
    sections: [
      {
        id: 'intro-vs-renewal',
        heading: '1. Compare Multi-Year Intro Pricing Against Year-2 Renewals',
        paragraphs: [
          'An attractive first-year hosting coupon can jump sharply at renewal. Locking in 24 or 36 months upfront makes sense only when uptime SLAs, NVMe storage, and daily backups match your traffic growth.',
        ],
      },
      {
        id: 'vpn-security-checklist',
        heading: '2. What to Look For in Cybersecurity & VPN Subscriptions',
        paragraphs: [
          'Prioritize providers with independent no-logs audits, fast WireGuard protocols, kill-switch protection, and clear multi-device caps.',
        ],
      },
    ],
  },
  {
    id: '10',
    slug: 'smart-online-shopping-coupons-unit-pricing',
    title: 'Smart Shopping Guide: Stacking Verified Coupons, Bank Offers & Unit-Price Math',
    excerpt:
      'Don’t get fooled by inflated MRP slashes. Use unit-price math, cashback caps, and GST billing checks to save reliably on electronics and groceries.',
    category: 'Shopping Guides',
    author: 'Meera Nair',
    date: 'Mar 19, 2025',
    readTime: '4 min read',
    image:
      'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=900&q=80',
    relatedToolLink: '/calculator/cashback-calculator',
    relatedToolName: 'Cashback Calculator',
    relatedProductLink: '/products?tab=deals&coupons=1',
    relatedProductLabel: 'Browse Verified Coupons',
    sections: [
      {
        id: 'check-unit-price',
        heading: '1. Compare Per-Unit Cost Instead of Pack Size Labels',
        paragraphs: [
          'Family packs aren’t always cheaper per 100g or per unit during flash promotions. Running a quick two-pack comparison ensures bulk buys genuinely lower household spending.',
        ],
      },
      {
        id: 'stacking-coupons-and-cards',
        heading: '2. Stack Store Coupons with Capped Card Cashback',
        paragraphs: [
          'Apply verified store coupon codes at checkout first, then check bank instant-discount minimums and maximum monthly cashback caps before paying.',
        ],
      },
    ],
  },
  ...extraBlogPosts,
];