import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  BadgePercent,
  BarChart3,
  Briefcase,
  Building2,
  Calculator,
  Coins,
  FileSpreadsheet,
  Fuel,
  Home,
  Landmark,
  LineChart,
  Percent,
  PiggyBank,
  Receipt,
  RotateCcw,
  Share2,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { getSiteOrigin, updatePageSeo } from '../../utils/seo';

export type ExtendedCalcType =
  | 'loan-balance-transfer'
  | 'loan-affordability'
  | 'compound-interest'
  | 'cagr'
  | 'salary'
  | 'tds'
  | 'advance-tax'
  | 'discount-gst'
  | 'savings-goal'
  | 'profit-loss'
  | 'markup'
  | 'brokerage'
  | 'stamp-duty'
  | 'gold-investment'
  | 'fuel-cost'
  | 'percentage'
  | 'rent-vs-buy';

interface ExtendedMeta {
  type: ExtendedCalcType;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  categoryLabel: string;
  formula: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const META_MAP: Record<ExtendedCalcType, ExtendedMeta> = {
  'loan-balance-transfer': {
    type: 'loan-balance-transfer',
    slug: 'loan-balance-transfer-calculator',
    title: 'Loan Balance Transfer Calculator',
    shortTitle: 'Balance Transfer',
    description: 'Compare your existing loan EMI & interest against refinancing at a lower rate after transfer fees.',
    categoryLabel: 'Loans',
    formula: 'Net Savings = (Current Remaining Interest) - (New Interest + Processing Fee)',
    icon: ArrowLeftRight,
  },
  'loan-affordability': {
    type: 'loan-affordability',
    slug: 'loan-affordability-calculator',
    title: 'Loan Affordability Calculator',
    shortTitle: 'Loan Affordability',
    description: 'Calculate maximum eligible loan principal based on monthly income, existing EMIs, and FOIR.',
    categoryLabel: 'Loans',
    formula: 'Max Principal = Max Safe EMI × [(1+r)^n - 1] / [r(1+r)^n]',
    icon: Landmark,
  },
  'compound-interest': {
    type: 'compound-interest',
    slug: 'compound-interest-calculator',
    title: 'Compound Interest Calculator',
    shortTitle: 'Compound Interest',
    description: 'Compute maturity amount with yearly, half-yearly, quarterly, or monthly compounding frequencies.',
    categoryLabel: 'Investments',
    formula: 'A = P × (1 + r / n)^(n × t)',
    icon: TrendingUp,
  },
  cagr: {
    type: 'cagr',
    slug: 'cagr-calculator',
    title: 'CAGR Calculator (Compound Annual Growth Rate)',
    shortTitle: 'CAGR',
    description: 'Calculate annualized compounded return percentage between starting and ending investment values.',
    categoryLabel: 'Investments',
    formula: 'CAGR = (Ending Value / Beginning Value)^(1 / Years) - 1',
    icon: LineChart,
  },
  salary: {
    type: 'salary',
    slug: 'salary-calculator',
    title: 'Salary Calculator (CTC to In-Hand)',
    shortTitle: 'Salary / In-Hand',
    description: 'Estimate monthly take-home pay in India after EPF, Professional Tax, and New Regime income tax.',
    categoryLabel: 'Tax & Salary',
    formula: 'In-Hand = Gross CTC - Employer PF - Employee PF - Prof. Tax - Annual Income Tax',
    icon: Wallet,
  },
  tds: {
    type: 'tds',
    slug: 'tds-calculator',
    title: 'TDS Calculator (Tax Deducted at Source)',
    shortTitle: 'TDS',
    description: 'Compute TDS deduction and net receivable amount across Section 194C, 194J, 194I, 194H & 194A.',
    categoryLabel: 'Tax & Salary',
    formula: 'TDS Amount = Payment Amount × Applicable Section Rate (%)',
    icon: Receipt,
  },
  'advance-tax': {
    type: 'advance-tax',
    slug: 'advance-tax-calculator',
    title: 'Advance Tax Calculator (India)',
    shortTitle: 'Advance Tax',
    description: 'Calculate cumulative 15%, 45%, 75%, and 100% quarterly advance tax due dates (June, Sep, Dec, Mar).',
    categoryLabel: 'Tax & Salary',
    formula: 'Installment = (Annual Tax Liability - TDS) × Cumulative Slab % - Prior Paid',
    icon: FileSpreadsheet,
  },
  'discount-gst': {
    type: 'discount-gst',
    slug: 'discount-gst-calculator',
    title: 'Discount + GST Calculator',
    shortTitle: 'Discount + GST',
    description: 'Compute net payable invoice value after store discount, coupon savings, and applicable GST slab.',
    categoryLabel: 'Shopping & Savings',
    formula: 'Final Total = [Price × (1 - Discount%)] × (1 + GST%)',
    icon: ShoppingBag,
  },
  'savings-goal': {
    type: 'savings-goal',
    slug: 'savings-goal-calculator',
    title: 'Savings Goal Calculator',
    shortTitle: 'Savings Goal',
    description: 'Find the exact monthly savings needed to reach your target amount within your timeline.',
    categoryLabel: 'Shopping & Savings',
    formula: 'Monthly SIP = Target × r / [(1+r)^n - 1]',
    icon: PiggyBank,
  },
  'profit-loss': {
    type: 'profit-loss',
    slug: 'profit-loss-calculator',
    title: 'Profit & Loss Calculator',
    shortTitle: 'Profit & Loss',
    description: 'Calculate gross profit or loss amount, margin %, and ROI percentage from cost and revenue.',
    categoryLabel: 'Business & Other',
    formula: 'Profit % = [(Selling Price - Cost Price) / Cost Price] × 100',
    icon: BarChart3,
  },
  markup: {
    type: 'markup',
    slug: 'markup-calculator',
    title: 'Markup & Pricing Calculator',
    shortTitle: 'Markup',
    description: 'Set unit selling prices from product cost and desired markup % while viewing resulting gross margin.',
    categoryLabel: 'Business & Other',
    formula: 'Selling Price = Cost × (1 + Markup% / 100)',
    icon: BadgePercent,
  },
  brokerage: {
    type: 'brokerage',
    slug: 'brokerage-calculator',
    title: 'Stock Brokerage & Charges Calculator',
    shortTitle: 'Brokerage',
    description: 'Estimate brokerage, STT, exchange transaction charges, SEBI fees, stamp duty & GST for Indian trades.',
    categoryLabel: 'Business & Other',
    formula: 'Net P&L = Gross Trade P&L - (Brokerage + STT + Exchange + Stamp + 18% GST)',
    icon: Briefcase,
  },
  'stamp-duty': {
    type: 'stamp-duty',
    slug: 'stamp-duty-calculator',
    title: 'Stamp Duty & Registration Calculator',
    shortTitle: 'Stamp Duty',
    description: 'Estimate property stamp duty and registration charges alongside agreement value.',
    categoryLabel: 'Business & Other',
    formula: 'Total Govt Cost = Property Value × (Stamp Duty % + Registration %)',
    icon: Building2,
  },
  'gold-investment': {
    type: 'gold-investment',
    slug: 'gold-investment-calculator',
    title: 'Gold Investment & SGB Return Calculator',
    shortTitle: 'Gold Investment',
    description: 'Project long-term value of monthly or one-time gold / Sovereign Gold Bond allocations.',
    categoryLabel: 'Business & Other',
    formula: 'Projected Value = Invested Capital grown at Expected Gold Appreciation + Coupon',
    icon: Coins,
  },
  'fuel-cost': {
    type: 'fuel-cost',
    slug: 'fuel-cost-calculator',
    title: 'Trip Fuel Cost Calculator',
    shortTitle: 'Fuel Cost',
    description: 'Calculate fuel required, total trip fuel bill, and cost per kilometer before hitting the road.',
    categoryLabel: 'Business & Other',
    formula: 'Trip Cost = (Distance ÷ Mileage) × Fuel Price per Litre',
    icon: Fuel,
  },
  percentage: {
    type: 'percentage',
    slug: 'percentage-calculator',
    title: 'Percentage & % Change Calculator',
    shortTitle: 'Percentage',
    description: 'Calculate X% of a number and percentage increase/decrease between two values instantly.',
    categoryLabel: 'Business & Other',
    formula: '% Change = [(New - Old) / Old] × 100',
    icon: Percent,
  },
  'rent-vs-buy': {
    type: 'rent-vs-buy',
    slug: 'rent-vs-buy-calculator',
    title: 'Rent vs Buy Home Calculator',
    shortTitle: 'Rent vs Buy',
    description: 'Compare 10-year cumulative cost and wealth of buying a house on EMI vs renting and investing surplus.',
    categoryLabel: 'Business & Other',
    formula: 'Compare Net Home Equity vs Invested Down-Payment + Monthly EMI-Rent Surplus',
    icon: Home,
  },
};

const formatINR = (val: number) =>
  `₹${Math.round(Number.isFinite(val) ? val : 0).toLocaleString('en-IN')}`;

interface ExtendedCalculatorsProps {
  type: ExtendedCalcType;
}

const ExtendedCalculators: React.FC<ExtendedCalculatorsProps> = ({ type }) => {
  const meta = META_MAP[type];
  const Icon = meta.icon;

  // Balance transfer
  const [btPrincipal, setBtPrincipal] = useState(2500000);
  const [btOldRate, setBtOldRate] = useState(9.6);
  const [btNewRate, setBtNewRate] = useState(8.35);
  const [btMonthsLeft, setBtMonthsLeft] = useState(180);
  const [btProcFee, setBtProcFee] = useState(12000);

  // Affordability
  const [affIncome, setAffIncome] = useState(100000);
  const [affExistingEmi, setAffExistingEmi] = useState(15000);
  const [affFoir, setAffFoir] = useState(50);
  const [affRate, setAffRate] = useState(8.75);
  const [affYears, setAffYears] = useState(20);

  // Compound Interest
  const [ciPrincipal, setCiPrincipal] = useState(100000);
  const [ciRate, setCiRate] = useState(8);
  const [ciYears, setCiYears] = useState(10);
  const [ciFreq, setCiFreq] = useState(4); // Quarterly

  // CAGR
  const [cagrStart, setCagrStart] = useState(100000);
  const [cagrEnd, setCagrEnd] = useState(240000);
  const [cagrYears, setCagrYears] = useState(5);

  // Salary
  const [salCtc, setSalCtc] = useState(1200000);
  const [salBonusPct, setSalBonusPct] = useState(10);
  const [salPfMonthly, setSalPfMonthly] = useState(1800);
  const [salProfTax, setSalProfTax] = useState(2400);

  // TDS
  const [tdsAmount, setTdsAmount] = useState(100000);
  const [tdsSectionRate, setTdsSectionRate] = useState(10);

  // Advance Tax
  const [advTaxLiability, setAdvTaxLiability] = useState(180000);
  const [advTdsDeducted, setAdvTdsDeducted] = useState(40000);

  // Discount + GST
  const [dgPrice, setDgPrice] = useState(10000);
  const [dgDiscPct, setDgDiscPct] = useState(20);
  const [dgGstPct, setDgGstPct] = useState(18);

  // Savings Goal
  const [sgTarget, setSgTarget] = useState(1000000);
  const [sgYears, setSgYears] = useState(5);
  const [sgRate, setSgRate] = useState(10);

  // Profit & Loss
  const [plCost, setPlCost] = useState(50000);
  const [plRevenue, setPlRevenue] = useState(68000);

  // Markup
  const [mkCost, setMkCost] = useState(800);
  const [mkPct, setMkPct] = useState(35);

  // Brokerage
  const [brkBuyPrice, setBrkBuyPrice] = useState(1000);
  const [brkSellPrice, setBrkSellPrice] = useState(1040);
  const [brkQty, setBrkQty] = useState(100);
  const [brkMode, setBrkMode] = useState<'delivery' | 'intraday'>('delivery');

  // Stamp Duty
  const [sdValue, setSdValue] = useState(7500000);
  const [sdRatePct, setSdRatePct] = useState(6);
  const [sdRegPct, setSdRegPct] = useState(1);

  // Gold Investment
  const [goldMonthly, setGoldMonthly] = useState(5000);
  const [goldYears, setGoldYears] = useState(8);
  const [goldReturn, setGoldReturn] = useState(9.5);

  // Fuel Cost
  const [fuelDist, setFuelDist] = useState(450);
  const [fuelMileage, setFuelMileage] = useState(18);
  const [fuelPrice, setFuelPrice] = useState(96);

  // Percentage
  const [pctX, setPctX] = useState(18);
  const [pctBase, setPctBase] = useState(2500);
  const [pctOld, setPctOld] = useState(1200);
  const [pctNew, setPctNew] = useState(1560);

  // Rent vs Buy
  const [rvbPrice, setRvbPrice] = useState(8000000);
  const [rvbRent, setRvbRent] = useState(26000);
  const [rvbLoanRate, setRvbLoanRate] = useState(8.6);
  const [rvbYears, setRvbYears] = useState(10);

  useEffect(() => {
    const origin = getSiteOrigin();
    const url = `${origin}/calculator/${meta.slug}`;
    updatePageSeo({
      title: `${meta.title} | IndianBuy`,
      description: meta.description,
      canonicalPath: `/calculator/${meta.slug}`,
      keywords: `${meta.title}, ${meta.categoryLabel} calculator India, IndianBuy`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: meta.title,
          description: meta.description,
          url,
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Calculators', item: `${origin}/tools` },
            { '@type': 'ListItem', position: 3, name: meta.title, item: url },
          ],
        },
      ],
    });
    window.scrollTo(0, 0);
  }, [meta]);

  const handleReset = () => {
    setBtPrincipal(2500000);
    setBtOldRate(9.6);
    setBtNewRate(8.35);
    setBtMonthsLeft(180);
    setBtProcFee(12000);
    setAffIncome(100000);
    setAffExistingEmi(15000);
    setAffFoir(50);
    setAffRate(8.75);
    setAffYears(20);
    setCiPrincipal(100000);
    setCiRate(8);
    setCiYears(10);
    setCiFreq(4);
    setCagrStart(100000);
    setCagrEnd(240000);
    setCagrYears(5);
    setSalCtc(1200000);
    setSalBonusPct(10);
    setSalPfMonthly(1800);
    setSalProfTax(2400);
    setTdsAmount(100000);
    setTdsSectionRate(10);
    setAdvTaxLiability(180000);
    setAdvTdsDeducted(40000);
    setDgPrice(10000);
    setDgDiscPct(20);
    setDgGstPct(18);
    setSgTarget(1000000);
    setSgYears(5);
    setSgRate(10);
    setPlCost(50000);
    setPlRevenue(68000);
    setMkCost(800);
    setMkPct(35);
    setBrkBuyPrice(1000);
    setBrkSellPrice(1040);
    setBrkQty(100);
    setBrkMode('delivery');
    setSdValue(7500000);
    setSdRatePct(6);
    setSdRegPct(1);
    setGoldMonthly(5000);
    setGoldYears(8);
    setGoldReturn(9.5);
    setFuelDist(450);
    setFuelMileage(18);
    setFuelPrice(96);
    setPctX(18);
    setPctBase(2500);
    setPctOld(1200);
    setPctNew(1560);
    setRvbPrice(8000000);
    setRvbRent(26000);
    setRvbLoanRate(8.6);
    setRvbYears(10);
    toast.success('Calculator reset to defaults');
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: meta.title, text: meta.description, url: shareUrl });
        return;
      } catch {
        // Ignore cancelled share
      }
    }
    navigator.clipboard
      .writeText(shareUrl)
      .then(() => toast.success('Calculator link copied!'))
      .catch(() => toast.error('Unable to copy link.'));
  };

  const computeResult = () => {
    switch (type) {
      case 'loan-balance-transfer': {
        const calcEmi = (p: number, annualR: number, n: number) => {
          const r = annualR / 12 / 100;
          return r > 0 ? (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : p / Math.max(1, n);
        };
        const oldEmi = calcEmi(btPrincipal, btOldRate, btMonthsLeft);
        const newEmi = calcEmi(btPrincipal, btNewRate, btMonthsLeft);
        const oldInt = Math.max(0, oldEmi * btMonthsLeft - btPrincipal);
        const newInt = Math.max(0, newEmi * btMonthsLeft - btPrincipal);
        const netSavings = oldInt - newInt - btProcFee;
        return {
          headlineLabel: 'Net Interest Savings After Fees',
          headlineValue: formatINR(netSavings),
          items: [
            { label: 'Current Monthly EMI', value: formatINR(oldEmi) },
            { label: 'New Monthly EMI', value: formatINR(newEmi) },
            { label: 'Monthly EMI Drop', value: formatINR(oldEmi - newEmi) },
            { label: 'Gross Interest Saved', value: formatINR(oldInt - newInt) },
          ],
        };
      }
      case 'loan-affordability': {
        const maxTotalEmi = Math.max(0, affIncome * (affFoir / 100) - affExistingEmi);
        const r = affRate / 12 / 100;
        const n = affYears * 12;
        const eligibleLoan =
          r > 0 ? (maxTotalEmi * (Math.pow(1 + r, n) - 1)) / (r * Math.pow(1 + r, n)) : maxTotalEmi * n;
        return {
          headlineLabel: 'Maximum Eligible Loan Amount',
          headlineValue: formatINR(eligibleLoan),
          items: [
            { label: 'Safe Monthly EMI Budget', value: formatINR(maxTotalEmi) },
            { label: 'Total Repayment Value', value: formatINR(maxTotalEmi * n) },
            { label: 'Interest Portion', value: formatINR(Math.max(0, maxTotalEmi * n - eligibleLoan)) },
            { label: 'FOIR Utilization', value: `${affFoir}%` },
          ],
        };
      }
      case 'compound-interest': {
        const amount = ciPrincipal * Math.pow(1 + ciRate / 100 / ciFreq, ciFreq * ciYears);
        const interest = Math.max(0, amount - ciPrincipal);
        return {
          headlineLabel: 'Total Maturity Value',
          headlineValue: formatINR(amount),
          items: [
            { label: 'Principal Invested', value: formatINR(ciPrincipal) },
            { label: 'Total Interest Earned', value: formatINR(interest) },
            { label: 'Wealth Multiplier', value: `${(amount / Math.max(1, ciPrincipal)).toFixed(2)}x` },
            { label: 'Compounding', value: `${ciFreq}x / year` },
          ],
        };
      }
      case 'cagr': {
        const yrs = Math.max(1, cagrYears);
        const cagrPct =
          cagrStart > 0 && cagrEnd > 0 ? (Math.pow(cagrEnd / cagrStart, 1 / yrs) - 1) * 100 : 0;
        const absGainPct = cagrStart > 0 ? ((cagrEnd - cagrStart) / cagrStart) * 100 : 0;
        return {
          headlineLabel: 'Annualized Growth Rate (CAGR)',
          headlineValue: `${cagrPct.toFixed(2)}% p.a.`,
          items: [
            { label: 'Absolute Return', value: `${absGainPct.toFixed(1)}%` },
            { label: 'Net Wealth Gain', value: formatINR(cagrEnd - cagrStart) },
            { label: 'Starting Capital', value: formatINR(cagrStart) },
            { label: 'Final Value', value: formatINR(cagrEnd) },
          ],
        };
      }
      case 'salary': {
        const annualBonus = salCtc * (salBonusPct / 100);
        const grossTaxable = Math.max(0, salCtc - salPfMonthly * 12);
        // FY 2025-26 New Regime quick slab with Rs 75k standard deduction
        const taxableIncome = Math.max(0, grossTaxable - 75000);
        let tax = 0;
        if (taxableIncome > 1200000) {
          const slabs: Array<[number, number, number]> = [
            [400000, 800000, 0.05],
            [800000, 1200000, 0.1],
            [1200000, 1600000, 0.15],
            [1600000, 2000000, 0.2],
            [2000000, 2400000, 0.25],
            [2400000, Infinity, 0.3],
          ];
          for (const [low, high, rate] of slabs) {
            if (taxableIncome > low) {
              tax += (Math.min(taxableIncome, high) - low) * rate;
            }
          }
          tax *= 1.04; // 4% cess
        }
        const annualDeductions = salPfMonthly * 2 * 12 + salProfTax + tax;
        const annualInHand = Math.max(0, salCtc - annualDeductions);
        const monthlyInHand = Math.max(0, (annualInHand - annualBonus) / 12);
        return {
          headlineLabel: 'Estimated Monthly In-Hand Salary',
          headlineValue: formatINR(monthlyInHand),
          items: [
            { label: 'Annual In-Hand (incl. Bonus)', value: formatINR(annualInHand) },
            { label: 'Est. Annual Income Tax', value: formatINR(tax) },
            { label: 'Annual PF Contribution (Emp+Er)', value: formatINR(salPfMonthly * 2 * 12) },
            { label: 'Annual Bonus Component', value: formatINR(annualBonus) },
          ],
        };
      }
      case 'tds': {
        const tdsCut = tdsAmount * (tdsSectionRate / 100);
        const netPayable = Math.max(0, tdsAmount - tdsCut);
        return {
          headlineLabel: 'Total TDS Deducted',
          headlineValue: formatINR(tdsCut),
          items: [
            { label: 'Gross Invoice / Payment', value: formatINR(tdsAmount) },
            { label: 'Net Receivable Amount', value: formatINR(netPayable) },
            { label: 'Applied TDS Rate', value: `${tdsSectionRate}%` },
            { label: 'Effective Payout %', value: `${(100 - tdsSectionRate).toFixed(1)}%` },
          ],
        };
      }
      case 'advance-tax': {
        const netLiability = Math.max(0, advTaxLiability - advTdsDeducted);
        const q1 = netLiability * 0.15;
        const q2 = netLiability * 0.45 - q1;
        const q3 = netLiability * 0.75 - netLiability * 0.45;
        const q4 = netLiability - netLiability * 0.75;
        return {
          headlineLabel: 'Net Advance Tax Payable',
          headlineValue: formatINR(netLiability),
          items: [
            { label: 'By 15 June (15%)', value: formatINR(q1) },
            { label: 'By 15 Sept (45% Cumul.)', value: formatINR(q2) },
            { label: 'By 15 Dec (75% Cumul.)', value: formatINR(q3) },
            { label: 'By 15 March (100% Cumul.)', value: formatINR(q4) },
          ],
        };
      }
      case 'discount-gst': {
        const discountSaved = dgPrice * (dgDiscPct / 100);
        const discountedPrice = dgPrice - discountSaved;
        const gstAdded = discountedPrice * (dgGstPct / 100);
        const finalTotal = discountedPrice + gstAdded;
        return {
          headlineLabel: 'Final Checkout Payable',
          headlineValue: formatINR(finalTotal),
          items: [
            { label: 'Discount Saved', value: formatINR(discountSaved) },
            { label: 'Discounted Base Value', value: formatINR(discountedPrice) },
            { label: `GST (${dgGstPct}%)`, value: formatINR(gstAdded) },
            { label: 'Original MRP', value: formatINR(dgPrice) },
          ],
        };
      }
      case 'savings-goal': {
        const r = sgRate / 12 / 100;
        const n = sgYears * 12;
        const monthlyNeeded = r > 0 ? (sgTarget * r) / (Math.pow(1 + r, n) - 1) : sgTarget / Math.max(1, n);
        const totalSaved = monthlyNeeded * n;
        return {
          headlineLabel: 'Required Monthly Savings',
          headlineValue: formatINR(monthlyNeeded),
          items: [
            { label: 'Goal Target', value: formatINR(sgTarget) },
            { label: 'Total Principal Saved', value: formatINR(totalSaved) },
            { label: 'Projected Interest / Gain', value: formatINR(Math.max(0, sgTarget - totalSaved)) },
            { label: 'Timeline', value: `${sgYears} Years` },
          ],
        };
      }
      case 'profit-loss': {
        const diff = plRevenue - plCost;
        const pct = plCost > 0 ? (diff / plCost) * 100 : 0;
        const marginPct = plRevenue > 0 ? (diff / plRevenue) * 100 : 0;
        return {
          headlineLabel: diff >= 0 ? 'Net Profit' : 'Net Loss',
          headlineValue: formatINR(Math.abs(diff)),
          items: [
            { label: diff >= 0 ? 'Profit % on Cost' : 'Loss % on Cost', value: `${Math.abs(pct).toFixed(2)}%` },
            { label: 'Gross Margin %', value: `${marginPct.toFixed(2)}%` },
            { label: 'Total Cost', value: formatINR(plCost) },
            { label: 'Total Revenue', value: formatINR(plRevenue) },
          ],
        };
      }
      case 'markup': {
        const profitPerUnit = mkCost * (mkPct / 100);
        const sellingPrice = mkCost + profitPerUnit;
        const grossMarginPct = sellingPrice > 0 ? (profitPerUnit / sellingPrice) * 100 : 0;
        return {
          headlineLabel: 'Recommended Selling Price',
          headlineValue: formatINR(sellingPrice),
          items: [
            { label: 'Unit Profit', value: formatINR(profitPerUnit) },
            { label: 'Markup Applied', value: `${mkPct}%` },
            { label: 'Resulting Gross Margin', value: `${grossMarginPct.toFixed(2)}%` },
            { label: 'Base Cost', value: formatINR(mkCost) },
          ],
        };
      }
      case 'brokerage': {
        const turnover = (brkBuyPrice + brkSellPrice) * brkQty;
        const grossPnl = (brkSellPrice - brkBuyPrice) * brkQty;
        const brokerage =
          brkMode === 'delivery' ? 0 : Math.min(20, brkBuyPrice * brkQty * 0.0003) + Math.min(20, brkSellPrice * brkQty * 0.0003);
        const stt = brkMode === 'delivery' ? turnover * 0.001 : brkSellPrice * brkQty * 0.00025;
        const exchangeTxn = turnover * 0.0000325;
        const stamp = brkBuyPrice * brkQty * (brkMode === 'delivery' ? 0.00015 : 0.00003);
        const gst = (brokerage + exchangeTxn) * 0.18;
        const totalCharges = brokerage + stt + exchangeTxn + stamp + gst;
        const netPnl = grossPnl - totalCharges;
        return {
          headlineLabel: 'Estimated Net Profit / Loss',
          headlineValue: formatINR(netPnl),
          items: [
            { label: 'Gross Trade P&L', value: formatINR(grossPnl) },
            { label: 'Total Taxes & Charges', value: formatINR(totalCharges) },
            { label: 'STT + Stamp + Exchange', value: formatINR(stt + stamp + exchangeTxn) },
            { label: 'Breakeven Move / Share', value: `₹${(totalCharges / Math.max(1, brkQty)).toFixed(2)}` },
          ],
        };
      }
      case 'stamp-duty': {
        const stampAmt = sdValue * (sdRatePct / 100);
        const regAmt = sdValue * (sdRegPct / 100);
        const totalExtra = stampAmt + regAmt;
        return {
          headlineLabel: 'Total Stamp Duty + Registration',
          headlineValue: formatINR(totalExtra),
          items: [
            { label: `Stamp Duty (${sdRatePct}%)`, value: formatINR(stampAmt) },
            { label: `Registration Fee (${sdRegPct}%)`, value: formatINR(regAmt) },
            { label: 'Total Property Outlay', value: formatINR(sdValue + totalExtra) },
            { label: 'Agreement Value', value: formatINR(sdValue) },
          ],
        };
      }
      case 'gold-investment': {
        const r = goldReturn / 12 / 100;
        const n = goldYears * 12;
        const projected = r > 0 ? goldMonthly * (((Math.pow(1 + r, n) - 1) / r) * (1 + r)) : goldMonthly * n;
        const invested = goldMonthly * n;
        return {
          headlineLabel: `Projected Gold Value (${goldYears} yrs)`,
          headlineValue: formatINR(projected),
          items: [
            { label: 'Total Invested', value: formatINR(invested) },
            { label: 'Projected Appreciation', value: formatINR(Math.max(0, projected - invested)) },
            { label: 'Monthly Allocation', value: formatINR(goldMonthly) },
            { label: 'Assumed Growth Rate', value: `${goldReturn}% p.a.` },
          ],
        };
      }
      case 'fuel-cost': {
        const litres = fuelDist / Math.max(1, fuelMileage);
        const totalCost = litres * fuelPrice;
        const costPerKm = totalCost / Math.max(1, fuelDist);
        return {
          headlineLabel: 'Total Trip Fuel Expense',
          headlineValue: formatINR(totalCost),
          items: [
            { label: 'Fuel Required', value: `${litres.toFixed(1)} Litres` },
            { label: 'Running Cost / km', value: `₹${costPerKm.toFixed(2)} / km` },
            { label: 'Round-Trip Cost', value: formatINR(totalCost * 2) },
            { label: 'Distance', value: `${fuelDist} km` },
          ],
        };
      }
      case 'percentage': {
        const xOfBase = (pctX / 100) * pctBase;
        const changePct = pctOld !== 0 ? ((pctNew - pctOld) / Math.abs(pctOld)) * 100 : 0;
        return {
          headlineLabel: `${pctX}% of ${pctBase.toLocaleString('en-IN')}`,
          headlineValue: xOfBase.toLocaleString('en-IN', { maximumFractionDigits: 2 }),
          items: [
            { label: '% Change (Old -> New)', value: `${changePct >= 0 ? '+' : ''}${changePct.toFixed(2)}%` },
            { label: 'Difference', value: (pctNew - pctOld).toLocaleString('en-IN') },
            { label: `${pctBase} + ${pctX}%`, value: (pctBase + xOfBase).toLocaleString('en-IN') },
            { label: `${pctBase} - ${pctX}%`, value: (pctBase - xOfBase).toLocaleString('en-IN') },
          ],
        };
      }
      case 'rent-vs-buy': {
        const downPayment = rvbPrice * 0.2;
        const loanPrincipal = rvbPrice * 0.8;
        const r = rvbLoanRate / 12 / 100;
        const n = 20 * 12;
        const emi = r > 0 ? (loanPrincipal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : loanPrincipal / n;
        const monthsEval = rvbYears * 12;
        // Home appreciates ~7% p.a.; Rent increases ~6% p.a.; SIP alternative earns ~11% p.a.
        const futureHomeVal = rvbPrice * Math.pow(1.07, rvbYears);
        let remLoan = loanPrincipal;
        for (let m = 0; m < monthsEval; m++) {
          remLoan = Math.max(0, remLoan * (1 + r) - emi);
        }
        const buyNetEquity = futureHomeVal - remLoan;

        // Rent + Invest Downpayment + Monthly Surplus (EMI - Rent) at 11% p.a.
        let rentPortfolio = downPayment;
        let currentRent = rvbRent;
        const sipRate = 0.11 / 12;
        let totalRentPaid = 0;
        for (let y = 0; y < rvbYears; y++) {
          for (let m = 0; m < 12; m++) {
            totalRentPaid += currentRent;
            const surplus = Math.max(0, emi - currentRent);
            rentPortfolio = rentPortfolio * (1 + sipRate) + surplus;
          }
          currentRent *= 1.06;
        }
        const winner =
          rentPortfolio > buyNetEquity ? 'Rent + Invest Leads' : 'Buying Leads';
        return {
          headlineLabel: `${rvbYears}-Year Wealth Comparison`,
          headlineValue: winner,
          items: [
            { label: 'Buy Net Home Equity', value: formatINR(buyNetEquity) },
            { label: 'Rent + SIP Wealth', value: formatINR(rentPortfolio) },
            { label: 'Monthly Loan EMI (20y)', value: formatINR(emi) },
            { label: 'Total Rent Paid', value: formatINR(totalRentPaid) },
          ],
        };
      }
    }
  };

  const result = computeResult();

  const renderField = (
    label: string,
    value: number,
    onChange: (val: number) => void,
    min: number,
    max: number,
    step: number,
    suffix = ''
  ) => (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] sm:text-xs font-bold text-slate-700">{label}</label>
        <div className="flex items-center bg-slate-100 rounded-md px-2 py-0.5 border border-slate-200">
          <input
            type="number"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => onChange(Number(e.target.value) || 0)}
            className="w-20 sm:w-24 bg-transparent text-right font-extrabold text-slate-950 text-xs focus:outline-none tabular-nums"
          />
          {suffix && <span className="text-[11px] font-bold text-slate-500 ml-1">{suffix}</span>}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-violet-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
      />
    </div>
  );

  const renderInputs = () => {
    switch (type) {
      case 'loan-balance-transfer':
        return (
          <>
            {renderField('Outstanding Loan Principal', btPrincipal, setBtPrincipal, 100000, 20000000, 50000, '₹')}
            {renderField('Current Interest Rate', btOldRate, setBtOldRate, 6, 20, 0.1, '%')}
            {renderField('New Offered Rate', btNewRate, setBtNewRate, 6, 18, 0.1, '%')}
            {renderField('Remaining Months', btMonthsLeft, setBtMonthsLeft, 6, 360, 6, 'm')}
            {renderField('Transfer / Processing Fees', btProcFee, setBtProcFee, 0, 100000, 1000, '₹')}
          </>
        );
      case 'loan-affordability':
        return (
          <>
            {renderField('Net Monthly Income', affIncome, setAffIncome, 15000, 1000000, 5000, '₹')}
            {renderField('Existing Monthly EMIs', affExistingEmi, setAffExistingEmi, 0, 300000, 1000, '₹')}
            {renderField('Max Income-to-EMI Ratio (FOIR)', affFoir, setAffFoir, 30, 65, 5, '%')}
            {renderField('Interest Rate (p.a.)', affRate, setAffRate, 7, 18, 0.25, '%')}
            {renderField('Loan Tenure', affYears, setAffYears, 1, 30, 1, 'yrs')}
          </>
        );
      case 'compound-interest':
        return (
          <>
            {renderField('Principal Amount', ciPrincipal, setCiPrincipal, 1000, 10000000, 5000, '₹')}
            {renderField('Annual Interest Rate', ciRate, setCiRate, 1, 25, 0.25, '%')}
            {renderField('Duration', ciYears, setCiYears, 1, 40, 1, 'yrs')}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs sm:text-sm font-bold text-slate-700">Compounding</span>
              <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                {[
                  { label: 'Yearly', v: 1 },
                  { label: 'Half-Yr', v: 2 },
                  { label: 'Quarterly', v: 4 },
                  { label: 'Monthly', v: 12 },
                ].map((opt) => (
                  <button
                    key={opt.v}
                    type="button"
                    onClick={() => setCiFreq(opt.v)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold ${
                      ciFreq === opt.v ? 'bg-violet-600 text-white' : 'text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        );
      case 'cagr':
        return (
          <>
            {renderField('Initial Investment Value', cagrStart, setCagrStart, 1000, 10000000, 5000, '₹')}
            {renderField('Final Maturity Value', cagrEnd, setCagrEnd, 1000, 50000000, 5000, '₹')}
            {renderField('Investment Duration', cagrYears, setCagrYears, 1, 40, 1, 'yrs')}
          </>
        );
      case 'salary':
        return (
          <>
            {renderField('Annual Gross CTC', salCtc, setSalCtc, 200000, 10000000, 25000, '₹')}
            {renderField('Variable / Performance Bonus', salBonusPct, setSalBonusPct, 0, 35, 1, '%')}
            {renderField('Monthly Employee EPF', salPfMonthly, setSalPfMonthly, 0, 25000, 200, '₹')}
            {renderField('Annual Professional Tax', salProfTax, setSalProfTax, 0, 5000, 200, '₹')}
          </>
        );
      case 'tds':
        return (
          <>
            {renderField('Gross Payment / Invoice Amount', tdsAmount, setTdsAmount, 1000, 5000000, 1000, '₹')}
            {renderField('TDS Rate (%)', tdsSectionRate, setTdsSectionRate, 1, 30, 0.5, '%')}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                { label: '194C Ind (1%)', rate: 1 },
                { label: '194C Co (2%)', rate: 2 },
                { label: '194H Comm (5%)', rate: 5 },
                { label: '194J Prof (10%)', rate: 10 },
                { label: 'No PAN (20%)', rate: 20 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setTdsSectionRate(preset.rate)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border ${
                    tdsSectionRate === preset.rate
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </>
        );
      case 'advance-tax':
        return (
          <>
            {renderField('Estimated Annual Income Tax', advTaxLiability, setAdvTaxLiability, 10000, 5000000, 5000, '₹')}
            {renderField('TDS / TCS Already Deducted', advTdsDeducted, setAdvTdsDeducted, 0, 3000000, 5000, '₹')}
          </>
        );
      case 'discount-gst':
        return (
          <>
            {renderField('Original MRP / Tag Price', dgPrice, setDgPrice, 50, 500000, 50, '₹')}
            {renderField('Discount %', dgDiscPct, setDgDiscPct, 0, 90, 1, '%')}
            {renderField('Applicable GST Slab', dgGstPct, setDgGstPct, 0, 28, 1, '%')}
          </>
        );
      case 'savings-goal':
        return (
          <>
            {renderField('Target Savings Goal', sgTarget, setSgTarget, 10000, 50000000, 10000, '₹')}
            {renderField('Time Horizon', sgYears, setSgYears, 1, 30, 1, 'yrs')}
            {renderField('Expected Return', sgRate, setSgRate, 3, 16, 0.5, '%')}
          </>
        );
      case 'profit-loss':
        return (
          <>
            {renderField('Total Cost Price / Expense', plCost, setPlCost, 100, 10000000, 500, '₹')}
            {renderField('Total Selling Price / Revenue', plRevenue, setPlRevenue, 100, 10000000, 500, '₹')}
          </>
        );
      case 'markup':
        return (
          <>
            {renderField('Unit Manufacturing / Purchase Cost', mkCost, setMkCost, 10, 500000, 10, '₹')}
            {renderField('Markup Percentage', mkPct, setMkPct, 0, 300, 1, '%')}
          </>
        );
      case 'brokerage':
        return (
          <>
            <div className="flex items-center justify-between pb-1">
              <span className="text-xs sm:text-sm font-bold text-slate-700">Order Segment</span>
              <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                {(['delivery', 'intraday'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setBrkMode(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize ${
                      brkMode === m ? 'bg-violet-600 text-white' : 'text-slate-700'
                    }`}
                  >
                    Equity {m}
                  </button>
                ))}
              </div>
            </div>
            {renderField('Buy Price per Share', brkBuyPrice, setBrkBuyPrice, 1, 50000, 5, '₹')}
            {renderField('Sell Price per Share', brkSellPrice, setBrkSellPrice, 1, 50000, 5, '₹')}
            {renderField('Quantity (Shares)', brkQty, setBrkQty, 1, 10000, 5, '')}
          </>
        );
      case 'stamp-duty':
        return (
          <>
            {renderField('Property Agreement Value', sdValue, setSdValue, 500000, 100000000, 100000, '₹')}
            {renderField('State Stamp Duty Rate', sdRatePct, setSdRatePct, 2, 10, 0.5, '%')}
            {renderField('Registration Fee Rate', sdRegPct, setSdRegPct, 0.5, 3, 0.25, '%')}
          </>
        );
      case 'gold-investment':
        return (
          <>
            {renderField('Monthly Gold Investment', goldMonthly, setGoldMonthly, 500, 200000, 500, '₹')}
            {renderField('Holding Period', goldYears, setGoldYears, 1, 30, 1, 'yrs')}
            {renderField('Expected Annual Gold Growth', goldReturn, setGoldReturn, 4, 15, 0.5, '%')}
          </>
        );
      case 'fuel-cost':
        return (
          <>
            {renderField('One-Way Distance', fuelDist, setFuelDist, 5, 5000, 10, 'km')}
            {renderField('Vehicle Mileage', fuelMileage, setFuelMileage, 5, 60, 0.5, 'km/l')}
            {renderField('Fuel Price per Litre', fuelPrice, setFuelPrice, 60, 150, 1, '₹')}
          </>
        );
      case 'percentage':
        return (
          <>
            {renderField('Percentage (X%)', pctX, setPctX, 0, 200, 0.5, '%')}
            {renderField('Base Value', pctBase, setPctBase, 1, 1000000, 10, '')}
            {renderField('Old Value (for % Change)', pctOld, setPctOld, 1, 1000000, 10, '')}
            {renderField('New Value (for % Change)', pctNew, setPctNew, 1, 1000000, 10, '')}
          </>
        );
      case 'rent-vs-buy':
        return (
          <>
            {renderField('Property Price', rvbPrice, setRvbPrice, 1500000, 50000000, 100000, '₹')}
            {renderField('Current Monthly Rent', rvbRent, setRvbRent, 5000, 250000, 1000, '₹')}
            {renderField('Home Loan Interest Rate', rvbLoanRate, setRvbLoanRate, 6.5, 13, 0.1, '%')}
            {renderField('Evaluation Horizon', rvbYears, setRvbYears, 3, 25, 1, 'yrs')}
          </>
        );
    }
  };

  return (
    <div className="bg-[#F6F7FB] min-h-[calc(100dvh-3.5rem)] py-2 sm:py-3 px-2.5 sm:px-4">
      <div className="max-w-5xl mx-auto space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/tools"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-violet-600 transition-colors"
          >
            <ArrowLeft size={12} /> Tools
          </Link>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw size={11} /> Reset
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-violet-600 text-white text-[11px] font-bold hover:bg-violet-500"
            >
              <Share2 size={11} /> Share
            </button>
          </div>
        </div>

        {/* Horizontal Tool Switcher */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
          {(Object.values(META_MAP) as ExtendedMeta[]).map((item) => (
            <Link
              key={item.type}
              to={`/calculator/${item.slug}`}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors ${
                item.type === type
                  ? 'bg-violet-600 text-white shadow-2xs'
                  : 'bg-white text-slate-700 hover:bg-violet-50 border border-slate-200'
              }`}
            >
              {item.shortTitle}
            </Link>
          ))}
        </div>

        <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 shadow-sm p-3 sm:p-4">
          <div className="flex items-center gap-2.5 mb-3 pb-2.5 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <Icon size={17} />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold text-slate-950 leading-tight truncate">
                {meta.title}
              </h1>
              <p className="text-[11px] text-slate-500 truncate">{meta.description}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 space-y-2.5">{renderInputs()}</div>

            <div className="lg:col-span-5 bg-[#090D1A] text-white rounded-xl p-3.5 space-y-2.5">
              <div>
                <p className="text-[10px] font-semibold text-emerald-300 uppercase tracking-wider">
                  {result.headlineLabel}
                </p>
                <p className="text-xl sm:text-2xl font-extrabold text-white mt-0.5 tabular-nums">
                  {result.headlineValue}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/15">
                {result.items.map((item) => (
                  <div key={item.label} className="bg-white/10 rounded-lg p-2">
                    <p className="text-[10px] text-slate-300 font-medium truncate">{item.label}</p>
                    <p className="text-xs sm:text-sm font-extrabold text-white mt-0.5 tabular-nums truncate">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-white/5 border border-white/10 rounded-lg p-2 text-[10px] text-slate-300 font-mono truncate" title={meta.formula}>
                <span className="text-violet-300 font-sans font-bold uppercase tracking-wider mr-1">
                  Formula:
                </span>
                {meta.formula}
              </div>

              <Link
                to="/products?tab=finance"
                className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Calculator size={13} /> Compare Finance &amp; Offers
              </Link>
            </div>
          </div>

          <p className="mt-2.5 text-[10px] text-slate-500 border-t border-slate-100 pt-2">
            Note: Results are mathematical estimates for planning purposes only and do not constitute tax, investment, or lending advice. Verify official rates before applying.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ExtendedCalculators;
