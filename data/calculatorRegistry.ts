export interface CalculatorRegistryEntry {
  slug: string;
  name: string;
  category: 'Loans' | 'Investments' | 'Tax & Salary' | 'Shopping & Savings' | 'Business & Other' | 'Health & Utility';
  description: string;
  trending2026?: boolean;
}

export const CALCULATOR_REGISTRY: CalculatorRegistryEntry[] = [
  // Loans
  { slug: 'emi-calculator', name: 'EMI Calculator', category: 'Loans', description: 'Calculate monthly loan EMI, total interest, and repayment breakdown.' },
  { slug: 'home-loan-calculator', name: 'Home Loan EMI Calculator', category: 'Loans', description: 'Estimate monthly housing loan EMI and long-term interest outgo.' },
  { slug: 'personal-loan-calculator', name: 'Personal Loan EMI Calculator', category: 'Loans', description: 'Compute personal loan EMIs and total repayment cost.' },
  { slug: 'car-loan-calculator', name: 'Car Loan EMI Calculator', category: 'Loans', description: 'Plan monthly auto loan repayments and tenure tradeoffs.' },
  { slug: 'education-loan-calculator', name: 'Education Loan Calculator', category: 'Loans', description: 'Estimate monthly EMIs for higher-education financing.' },
  { slug: 'loan-prepayment-calculator', name: 'Loan Prepayment Calculator', category: 'Loans', description: 'See how extra monthly or lump-sum payments cut loan tenure and interest.' },
  { slug: 'loan-balance-transfer-calculator', name: 'Loan Balance Transfer Calculator', category: 'Loans', description: 'Compare existing loan interest vs refinancing at a lower rate after fees.' },
  { slug: 'loan-affordability-calculator', name: 'Loan Affordability Calculator', category: 'Loans', description: 'Calculate maximum eligible loan amount based on income and existing EMIs.' },

  // Investments
  { slug: 'sip-calculator', name: 'SIP Calculator', category: 'Investments', description: 'Project systematic monthly mutual fund investment corpus.' },
  { slug: 'step-up-sip-calculator', name: 'Step-Up SIP Calculator', category: 'Investments', description: 'Estimate wealth growth when stepping up monthly SIP annually.' },
  { slug: 'lumpsum-calculator', name: 'Lumpsum Calculator', category: 'Investments', description: 'Calculate future value of a one-time mutual fund investment.' },
  { slug: 'swp-calculator', name: 'SWP Calculator', category: 'Investments', description: 'Plan systematic monthly mutual fund withdrawals and remaining corpus.' },
  { slug: 'fd-calculator', name: 'FD Calculator', category: 'Investments', description: 'Calculate Fixed Deposit maturity value with quarterly compounding.' },
  { slug: 'rd-calculator', name: 'RD Calculator', category: 'Investments', description: 'Estimate Recurring Deposit maturity corpus and interest earned.' },
  { slug: 'ppf-calculator', name: 'PPF Calculator', category: 'Investments', description: 'Calculate 15-year Public Provident Fund tax-free corpus.' },
  { slug: 'ssy-calculator', name: 'Sukanya Samriddhi (SSY) Calculator', category: 'Investments', description: 'Estimate maturity corpus for Sukanya Samriddhi Yojana savings.' },
  { slug: 'nps-calculator', name: 'NPS Calculator', category: 'Investments', description: 'Estimate NPS corpus, 60% lump-sum withdrawal, and monthly annuity.' },
  { slug: 'epf-calculator', name: 'EPF Calculator', category: 'Investments', description: 'Project Employee Provident Fund retirement balance with annual compounding.' },
  { slug: 'retirement-calculator', name: 'Retirement Planner', category: 'Investments', description: 'Estimate required retirement corpus adjusted for inflation.' },
  { slug: 'fire-number-calculator', name: 'FIRE Number Calculator', category: 'Investments', description: 'Calculate your 2026 inflation-adjusted early retirement FIRE target corpus in India.', trending2026: true },
  { slug: 'sip-delay-cost-calculator', name: 'Cost of Delaying SIP Calculator', category: 'Investments', description: 'Measure mutual fund wealth lost when delaying a monthly SIP by 1 to 10 years.', trending2026: true },
  { slug: 'compound-interest-calculator', name: 'Compound Interest Calculator', category: 'Investments', description: 'Compute compound growth across daily, monthly, quarterly, or annual rests.' },
  { slug: 'simple-interest-calculator', name: 'Simple Interest Calculator', category: 'Investments', description: 'Calculate simple interest and total maturity value cleanly.' },
  { slug: 'cagr-calculator', name: 'CAGR Calculator', category: 'Investments', description: 'Measure Compound Annual Growth Rate between initial and final values.' },
  { slug: 'inflation-calculator', name: 'Inflation Calculator', category: 'Investments', description: 'Find purchasing power of future money adjusted for annual inflation.' },

  // Tax & Salary
  { slug: 'new-tax-regime-2026-calculator', name: '2026 New Tax Regime Calculator', category: 'Tax & Salary', description: 'Calculate FY 2025-26 / AY 2026-27 Indian income tax with ₹12L Section 87A rebate and ₹75k standard deduction.', trending2026: true },
  { slug: 'income-tax-calculator', name: 'Income Tax Calculator', category: 'Tax & Salary', description: 'Compare New vs Old Indian Income Tax Regimes for FY 2024-25 / 2025-26.' },
  { slug: 'crypto-tax-india-calculator', name: 'Crypto Tax Calculator India', category: 'Tax & Salary', description: 'Compute flat 30% VDA tax, 4% cess, and 1% Section 194S TDS on crypto trades in India.', trending2026: true },
  { slug: 'freelancer-44ada-tax-calculator', name: 'Freelancer 44ADA Tax Calculator', category: 'Tax & Salary', description: 'Estimate 50% presumptive profit under Section 44ADA and GST ₹20L threshold checks.', trending2026: true },
  { slug: 'salary-hike-calculator', name: 'Salary Hike Calculator', category: 'Tax & Salary', description: 'Calculate 2026 appraisal increment, new CTC, and post-tax monthly in-hand gain.', trending2026: true },
  { slug: 'gst-calculator', name: 'GST Calculator', category: 'Tax & Salary', description: 'Calculate inclusive and exclusive GST across 5%, 12%, 18%, and 28% slabs.' },
  { slug: 'hra-calculator', name: 'HRA Calculator', category: 'Tax & Salary', description: 'Calculate Section 10(13A) House Rent Allowance tax exemption.' },
  { slug: 'salary-calculator', name: 'Salary Calculator (CTC to In-Hand)', category: 'Tax & Salary', description: 'Break down annual CTC into monthly take-home pay, PF, professional tax, and tax.' },
  { slug: 'gratuity-calculator', name: 'Gratuity Calculator', category: 'Tax & Salary', description: 'Estimate statutory gratuity payout based on Basic + DA and tenure.' },
  { slug: 'tds-calculator', name: 'TDS Calculator', category: 'Tax & Salary', description: 'Check standard Tax Deducted at Source rates across salary, rent, interest, and professional fees.' },
  { slug: 'advance-tax-calculator', name: 'Advance Tax Calculator', category: 'Tax & Salary', description: 'Compute quarterly Indian advance tax installments (15%, 45%, 75%, 100%).' },

  // Shopping & Savings
  { slug: 'no-cost-emi-calculator', name: 'No-Cost EMI Real Cost Calculator', category: 'Shopping & Savings', description: 'Uncover 18% GST on interest, processing fees, and lost discounts on No-Cost EMI offers.', trending2026: true },
  { slug: 'credit-card-rewards-calculator', name: 'Credit Card Reward Value Calculator', category: 'Shopping & Savings', description: 'Compute net annual rewards across shopping, travel, and UPI after card fees.', trending2026: true },
  { slug: 'ev-vs-petrol-calculator', name: 'EV vs Petrol Cost Calculator', category: 'Shopping & Savings', description: 'Compare EV charging vs petrol running costs, 5-year savings, and payback years in India.', trending2026: true },
  { slug: 'solar-rooftop-roi-calculator', name: 'Solar Rooftop ROI & Subsidy Calculator', category: 'Shopping & Savings', description: 'Estimate PM Surya Ghar subsidy (up to ₹78,000), annual savings, and payback period.', trending2026: true },
  { slug: 'cashback-calculator', name: 'Cashback Calculator', category: 'Shopping & Savings', description: 'Calculate net price after card/store cashback caps and reward points.' },
  { slug: 'discount-calculator', name: 'Discount Calculator', category: 'Shopping & Savings', description: 'Compute instant percentage-off sale price and total savings.' },
  { slug: 'discount-gst-calculator', name: 'Discount + GST Calculator', category: 'Shopping & Savings', description: 'Calculate final billing amount after store discount plus GST.' },
  { slug: 'unit-price-calculator', name: 'Unit Price Calculator', category: 'Shopping & Savings', description: 'Compare per-unit / per-100g cost across two pack sizes.' },
  { slug: 'split-bill-calculator', name: 'Split Bill Calculator', category: 'Shopping & Savings', description: 'Divide dining or travel bills evenly with tax and optional tip.' },
  { slug: 'forex-markup-calculator', name: 'Forex Markup Calculator', category: 'Shopping & Savings', description: 'Compare international spend fees including bank markup and 18% GST on fee.' },
  { slug: 'savings-goal-calculator', name: 'Savings Goal Calculator', category: 'Shopping & Savings', description: 'Find monthly savings required to hit a target purchase or emergency milestone.' },
  { slug: 'emergency-fund-calculator', name: 'Emergency Fund Calculator', category: 'Shopping & Savings', description: 'Determine 6–12 months liquid safety corpus from monthly expenses.' },
  { slug: 'credit-card-payoff-calculator', name: 'Credit Card Payoff Calculator', category: 'Shopping & Savings', description: 'Estimate months to become debt-free and interest saved by paying more.' },

  // Business & Other Tools
  { slug: 'ai-token-cost-calculator', name: 'AI Token Cost Calculator', category: 'Business & Other', description: 'Estimate monthly & annual LLM API token costs in INR & USD across 2026 AI models.', trending2026: true },
  { slug: 'youtube-earnings-calculator', name: 'YouTube & Reels Earnings Calculator', category: 'Business & Other', description: 'Estimate monthly creator revenue across YouTube RPM, Shorts, and sponsorships.', trending2026: true },
  { slug: 'saas-roi-calculator', name: 'SaaS & AI Tool ROI Calculator', category: 'Business & Other', description: 'Measure productivity ROI % and payback weeks for team AI and SaaS subscriptions.', trending2026: true },
  { slug: 'ecommerce-profit-calculator', name: 'E-Commerce Seller Profit Calculator', category: 'Business & Other', description: 'Calculate D2C & marketplace unit profit and break-even ROAS after RTO and fees.', trending2026: true },
  { slug: 'gst-itc-calculator', name: 'GST Input Tax Credit Calculator', category: 'Business & Other', description: 'Compute net monthly GST payable after offsetting eligible purchase Input Tax Credit.', trending2026: true },
  { slug: 'roi-calculator', name: 'ROI Calculator', category: 'Business & Other', description: 'Calculate Return on Investment percentage and annualized returns.' },
  { slug: 'profit-loss-calculator', name: 'Profit & Loss Calculator', category: 'Business & Other', description: 'Compute net profit, loss, and gross percentage from cost and selling price.' },
  { slug: 'margin-calculator', name: 'Margin Calculator', category: 'Business & Other', description: 'Calculate gross profit margin percentage from cost and revenue.' },
  { slug: 'markup-calculator', name: 'Markup Calculator', category: 'Business & Other', description: 'Set product selling price from unit cost and desired markup percentage.' },
  { slug: 'break-even-calculator', name: 'Break-Even Calculator', category: 'Business & Other', description: 'Determine break-even units and revenue from fixed and variable costs.' },
  { slug: 'brokerage-calculator', name: 'Brokerage Calculator', category: 'Business & Other', description: 'Estimate equity delivery & intraday brokerage, STT, GST, and breakeven points.' },
  { slug: 'stamp-duty-calculator', name: 'Stamp Duty Calculator', category: 'Business & Other', description: 'Estimate property registration fees and stamp duty cost by state rate.' },
  { slug: 'gold-investment-calculator', name: 'Gold Investment Calculator', category: 'Business & Other', description: 'Project digital gold or sovereign gold savings value over time.' },
  { slug: 'fuel-cost-calculator', name: 'Fuel Cost Calculator', category: 'Business & Other', description: 'Estimate trip fuel expense and cost per km from mileage and fuel price.' },
  { slug: 'percentage-calculator', name: 'Percentage Calculator', category: 'Business & Other', description: 'Compute percentages, percentage change, and ratios quickly.' },
  { slug: 'net-worth-calculator', name: 'Net Worth Calculator', category: 'Business & Other', description: 'Track total assets minus liabilities for a complete wealth snapshot.' },
  { slug: 'rent-vs-buy-calculator', name: 'Rent vs Buy Calculator', category: 'Business & Other', description: 'Compare long-term wealth impact of renting + investing vs buying a home.' },

  // Health & Utility
  { slug: 'protein-macro-calculator', name: 'Protein & Macro Calculator', category: 'Health & Utility', description: 'Calculate daily calorie target and exact protein, carb, and fat grams for 2026 fitness goals.', trending2026: true },
  { slug: 'age-calculator', name: 'Age Calculator', category: 'Health & Utility', description: 'Calculate exact chronological age in years, months, and days.' },
  { slug: 'bmi-calculator', name: 'BMI Calculator', category: 'Health & Utility', description: 'Compute Body Mass Index and healthy weight category.' },
  { slug: 'calorie-calculator', name: 'Calorie Calculator', category: 'Health & Utility', description: 'Estimate daily caloric needs based on activity level.' },
  { slug: 'bmr-calculator', name: 'BMR Calculator', category: 'Health & Utility', description: 'Calculate Basal Metabolic Rate for resting energy expenditure.' },
  { slug: 'date-calculator', name: 'Date Calculator', category: 'Health & Utility', description: 'Find duration between two dates or add/subtract calendar days.' },
  { slug: 'password-generator', name: 'Password Generator', category: 'Health & Utility', description: 'Generate strong cryptographically random passwords locally.' },
  { slug: 'conversion-calculator', name: 'Unit Conversion Calculator', category: 'Health & Utility', description: 'Convert currency, length, weight, and area measurements.' },
  { slug: 'sales-tax-calculator', name: 'Sales Tax Calculator', category: 'Shopping & Savings', description: 'Compute sales tax or GST added to retail prices.' },
];
