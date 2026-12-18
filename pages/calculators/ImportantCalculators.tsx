import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calculator,
  CreditCard,
  Globe,
  Landmark,
  Percent,
  PiggyBank,
  Receipt,
  Scale,
  ShieldCheck,
  Tag,
  TrendingUp,
  Users,
  Wallet,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { toast } from 'sonner';
import { getSiteOrigin, updatePageSeo } from '../../utils/seo';

export type ImportantCalcType =
  | 'nps'
  | 'epf'
  | 'gratuity'
  | 'hra'
  | 'loan-prepayment'
  | 'swp'
  | 'credit-card-payoff'
  | 'cashback'
  | 'discount'
  | 'unit-price'
  | 'forex-markup'
  | 'split-bill';

interface CalcMeta {
  type: ImportantCalcType;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  categoryLabel: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const CALC_META: Record<ImportantCalcType, CalcMeta> = {
  nps: {
    type: 'nps',
    slug: 'nps-calculator',
    title: 'NPS Calculator (National Pension System)',
    shortTitle: 'NPS Pension',
    description: 'Estimate your retirement corpus, 60% tax-free lump sum, and monthly pension.',
    categoryLabel: 'Retirement',
    icon: Landmark,
  },
  epf: {
    type: 'epf',
    slug: 'epf-calculator',
    title: 'EPF Calculator (Provident Fund)',
    shortTitle: 'EPF Corpus',
    description: 'Calculate employee + employer PF growth with annual salary hikes and 8.25% interest.',
    categoryLabel: 'Banking & Savings',
    icon: PiggyBank,
  },
  gratuity: {
    type: 'gratuity',
    slug: 'gratuity-calculator',
    title: 'Gratuity Calculator (India)',
    shortTitle: 'Gratuity',
    description: 'Calculate statutory gratuity payout based on last drawn Basic + DA and tenure.',
    categoryLabel: 'Tax & Salary',
    icon: ShieldCheck,
  },
  hra: {
    type: 'hra',
    slug: 'hra-calculator',
    title: 'HRA Exemption Calculator',
    shortTitle: 'HRA Tax',
    description: 'Find exact House Rent Allowance tax exemption under Section 10(13A).',
    categoryLabel: 'Tax & Salary',
    icon: Receipt,
  },
  'loan-prepayment': {
    type: 'loan-prepayment',
    slug: 'loan-prepayment-calculator',
    title: 'Loan Prepayment & Foreclosure Calculator',
    shortTitle: 'Prepayment',
    description: 'See how extra monthly payments or lump-sum prepayments slash interest and tenure.',
    categoryLabel: 'Loans',
    icon: Calculator,
  },
  swp: {
    type: 'swp',
    slug: 'swp-calculator',
    title: 'SWP Calculator (Systematic Withdrawal)',
    shortTitle: 'SWP Income',
    description: 'Plan monthly income withdrawals from mutual funds while tracking final balance.',
    categoryLabel: 'Investments',
    icon: TrendingUp,
  },
  'credit-card-payoff': {
    type: 'credit-card-payoff',
    slug: 'credit-card-payoff-calculator',
    title: 'Credit Card Payoff Calculator',
    shortTitle: 'Card Payoff',
    description: 'Check months needed to clear card dues and total interest cost saved.',
    categoryLabel: 'Credit Cards',
    icon: CreditCard,
  },
  cashback: {
    type: 'cashback',
    slug: 'cashback-calculator',
    title: 'Cashback & Card Rewards Calculator',
    shortTitle: 'Rewards & Cashback',
    description: 'Compute net annual rupee savings after annual fees from card rewards and cashback.',
    categoryLabel: 'Shopping & Cards',
    icon: Wallet,
  },
  discount: {
    type: 'discount',
    slug: 'discount-calculator',
    title: 'Discount & GST Price Calculator',
    shortTitle: 'Discount + GST',
    description: 'Calculate final checkout price after brand discount, extra coupon, and GST.',
    categoryLabel: 'Shopping',
    icon: Tag,
  },
  'unit-price': {
    type: 'unit-price',
    slug: 'unit-price-calculator',
    title: 'Unit Price Comparison Calculator',
    shortTitle: 'Unit Price',
    description: 'Compare Pack A vs Pack B per unit/gram/ml to spot the true value deal.',
    categoryLabel: 'Shopping',
    icon: Scale,
  },
  'forex-markup': {
    type: 'forex-markup',
    slug: 'forex-markup-calculator',
    title: 'Forex Markup & International Spend Calculator',
    shortTitle: 'Forex Markup',
    description: 'Calculate hidden bank forex markup + 18% GST vs 0% forex fee credit cards.',
    categoryLabel: 'Travel & Cards',
    icon: Globe,
  },
  'split-bill': {
    type: 'split-bill',
    slug: 'split-bill-calculator',
    title: 'Split Bill & Tip Calculator',
    shortTitle: 'Split Bill',
    description: 'Split restaurant, travel, or group expenses evenly with tax and tip.',
    categoryLabel: 'Daily Utility',
    icon: Users,
  },
};

const formatINR = (val: number) =>
  `₹${Math.round(Number.isFinite(val) ? val : 0).toLocaleString('en-IN')}`;

interface ImportantCalculatorsProps {
  type: ImportantCalcType;
}

const ImportantCalculators: React.FC<ImportantCalculatorsProps> = ({ type }) => {
  const meta = CALC_META[type];
  const Icon = meta.icon;

  // Shared calculator states (clean defaults)
  // 1. NPS
  const [npsMonthly, setNpsMonthly] = useState(5000);
  const [npsAge, setNpsAge] = useState(28);
  const [npsReturn, setNpsReturn] = useState(10);
  const [npsAnnuityPct, setNpsAnnuityPct] = useState(40);
  const [npsAnnuityRate, setNpsAnnuityRate] = useState(6.5);

  // 2. EPF
  const [epfBasic, setEpfBasic] = useState(35000);
  const [epfEmpPct, setEpfEmpPct] = useState(12);
  const [epfYears, setEpfYears] = useState(25);
  const [epfHike, setEpfHike] = useState(5);

  // 3. Gratuity
  const [gratSalary, setGratSalary] = useState(55000);
  const [gratYears, setGratYears] = useState(7);

  // 4. HRA
  const [hraBasic, setHraBasic] = useState(60000);
  const [hraReceived, setHraReceived] = useState(24000);
  const [hraRent, setHraRent] = useState(22000);
  const [hraMetro, setHraMetro] = useState(true);

  // 5. Loan Prepayment
  const [prepLoan, setPrepLoan] = useState(2500000);
  const [prepRate, setPrepRate] = useState(8.75);
  const [prepYears, setPrepYears] = useState(20);
  const [prepExtraMonthly, setPrepExtraMonthly] = useState(5000);

  // 6. SWP
  const [swpCorpus, setSwpCorpus] = useState(2500000);
  const [swpMonthly, setSwpMonthly] = useState(20000);
  const [swpRate, setSwpRate] = useState(9);
  const [swpYears, setSwpYears] = useState(15);

  // 7. Credit Card Payoff
  const [ccBalance, setCcBalance] = useState(65000);
  const [ccApr, setCcApr] = useState(42);
  const [ccPay, setCcPay] = useState(6000);

  // 8. Cashback
  const [cbMonthlySpend, setCbMonthlySpend] = useState(25000);
  const [cbRate, setCbRate] = useState(3.3);
  const [cbFee, setCbFee] = useState(1000);

  // 9. Discount + GST
  const [discMrp, setDiscMrp] = useState(4999);
  const [discPct, setDiscPct] = useState(30);
  const [discExtraPct, setDiscExtraPct] = useState(10);
  const [discGstPct, setDiscGstPct] = useState(0);

  // 10. Unit Price
  const [unitPriceA, setUnitPriceA] = useState(249);
  const [unitQtyA, setUnitQtyA] = useState(500);
  const [unitPriceB, setUnitPriceB] = useState(440);
  const [unitQtyB, setUnitQtyB] = useState(1000);

  // 11. Forex Markup
  const [fxAmountInr, setFxAmountInr] = useState(100000);
  const [fxMarkupPct, setFxMarkupPct] = useState(3.5);

  // 12. Split Bill
  const [billAmount, setBillAmount] = useState(2400);
  const [billTaxPct, setBillTaxPct] = useState(5);
  const [billTipPct, setBillTipPct] = useState(10);
  const [billPeople, setBillPeople] = useState(4);

  useEffect(() => {
    const origin = getSiteOrigin();
    const url = `${origin}/calculator/${meta.slug}`;
    updatePageSeo({
      title: `${meta.title} | IndianBuy`,
      description: meta.description,
      canonicalPath: `/calculator/${meta.slug}`,
      keywords: `${meta.title}, ${meta.categoryLabel} calculator India, IndianBuy tools`,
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
    setNpsMonthly(5000);
    setNpsAge(28);
    setNpsReturn(10);
    setNpsAnnuityPct(40);
    setNpsAnnuityRate(6.5);
    setEpfBasic(35000);
    setEpfEmpPct(12);
    setEpfYears(25);
    setEpfHike(5);
    setGratSalary(55000);
    setGratYears(7);
    setHraBasic(60000);
    setHraReceived(24000);
    setHraRent(22000);
    setHraMetro(true);
    setPrepLoan(2500000);
    setPrepRate(8.75);
    setPrepYears(20);
    setPrepExtraMonthly(5000);
    setSwpCorpus(2500000);
    setSwpMonthly(20000);
    setSwpRate(9);
    setSwpYears(15);
    setCcBalance(65000);
    setCcApr(42);
    setCcPay(6000);
    setCbMonthlySpend(25000);
    setCbRate(3.3);
    setCbFee(1000);
    setDiscMrp(4999);
    setDiscPct(30);
    setDiscExtraPct(10);
    setDiscGstPct(0);
    setUnitPriceA(249);
    setUnitQtyA(500);
    setUnitPriceB(440);
    setUnitQtyB(1000);
    setFxAmountInr(100000);
    setFxMarkupPct(3.5);
    setBillAmount(2400);
    setBillTaxPct(5);
    setBillTipPct(10);
    setBillPeople(4);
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
      case 'nps': {
        const years = Math.max(1, 60 - npsAge);
        const n = years * 12;
        const r = npsReturn / 12 / 100;
        const corpus = r > 0 ? npsMonthly * (((Math.pow(1 + r, n) - 1) / r) * (1 + r)) : npsMonthly * n;
        const invested = npsMonthly * n;
        const annuityCorpus = corpus * (npsAnnuityPct / 100);
        const lumpSum = corpus - annuityCorpus;
        const monthlyPension = (annuityCorpus * (npsAnnuityRate / 100)) / 12;
        return {
          headlineLabel: 'Estimated Monthly Pension',
          headlineValue: formatINR(monthlyPension),
          items: [
            { label: 'Total Corpus at Age 60', value: formatINR(corpus) },
            { label: 'Tax-Free Lump Sum (60%)', value: formatINR(lumpSum) },
            { label: 'Total Invested', value: formatINR(invested) },
            { label: 'Wealth Gained', value: formatINR(Math.max(0, corpus - invested)) },
          ],
        };
      }
      case 'epf': {
        const annualRate = 0.0825;
        const monthlyRate = annualRate / 12;
        let balance = 0;
        let yourTotal = 0;
        let empTotal = 0;
        let currentBasic = epfBasic;
        for (let y = 0; y < epfYears; y++) {
          const monthlyEmp = currentBasic * (epfEmpPct / 100);
          // Employer puts 12% total, 8.33% capped at 1250 to EPS, rest to EPF
          const totalEmployer = currentBasic * 0.12;
          const eps = Math.min(currentBasic, 15000) * 0.0833;
          const monthlyEr = Math.max(0, totalEmployer - eps);
          for (let m = 0; m < 12; m++) {
            yourTotal += monthlyEmp;
            empTotal += monthlyEr;
            balance = (balance + monthlyEmp + monthlyEr) * (1 + monthlyRate);
          }
          currentBasic *= 1 + epfHike / 100;
        }
        return {
          headlineLabel: `EPF Maturity Corpus (${epfYears} yrs @ 8.25%)`,
          headlineValue: formatINR(balance),
          items: [
            { label: 'Your Contribution', value: formatINR(yourTotal) },
            { label: 'Employer EPF Share', value: formatINR(empTotal) },
            { label: 'Total Interest Earned', value: formatINR(Math.max(0, balance - yourTotal - empTotal)) },
            { label: 'Years of Compounding', value: `${epfYears} Years` },
          ],
        };
      }
      case 'gratuity': {
        const eligible = gratYears >= 5;
        const amount = (15 * gratSalary * gratYears) / 26;
        return {
          headlineLabel: eligible ? 'Estimated Gratuity Payout' : 'Minimum 5 Years Required (Projected)',
          headlineValue: formatINR(amount),
          items: [
            { label: 'Last Basic + DA', value: formatINR(gratSalary) },
            { label: 'Completed Tenure', value: `${gratYears} Years` },
            { label: 'Formula Applied', value: '(15 × Salary × Years) ÷ 26' },
            { label: 'Tax-Free Limit', value: 'Up to ₹20,00,000' },
          ],
        };
      }
      case 'hra': {
        const basicYear = hraBasic * 12;
        const hraYear = hraReceived * 12;
        const rentYear = hraRent * 12;
        const cond1 = hraYear;
        const cond2 = Math.max(0, rentYear - 0.1 * basicYear);
        const cond3 = (hraMetro ? 0.5 : 0.4) * basicYear;
        const exempt = Math.min(cond1, cond2, cond3);
        const taxable = Math.max(0, hraYear - exempt);
        return {
          headlineLabel: 'Annual Tax-Exempt HRA',
          headlineValue: formatINR(exempt),
          items: [
            { label: 'Monthly Exempt HRA', value: formatINR(exempt / 12) },
            { label: 'Taxable HRA (Annual)', value: formatINR(taxable) },
            { label: 'Rent Minus 10% Basic', value: formatINR(cond2) },
            { label: hraMetro ? '50% Basic (Metro)' : '40% Basic (Non-Metro)', value: formatINR(cond3) },
          ],
        };
      }
      case 'loan-prepayment': {
        const r = prepRate / 12 / 100;
        const n = prepYears * 12;
        const baseEmi = r > 0 ? (prepLoan * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : prepLoan / n;
        const baseTotalInterest = Math.max(0, baseEmi * n - prepLoan);

        let bal = prepLoan;
        let monthsWithExtra = 0;
        let interestWithExtra = 0;
        const totalMonthlyPay = baseEmi + prepExtraMonthly;
        while (bal > 1 && monthsWithExtra < n + 600) {
          const intPart = bal * r;
          const pay = Math.min(bal + intPart, totalMonthlyPay);
          interestWithExtra += intPart;
          bal = bal + intPart - pay;
          monthsWithExtra++;
        }
        const savedInterest = Math.max(0, baseTotalInterest - interestWithExtra);
        const savedMonths = Math.max(0, n - monthsWithExtra);
        return {
          headlineLabel: 'Total Interest You Save',
          headlineValue: formatINR(savedInterest),
          items: [
            { label: 'Regular Monthly EMI', value: formatINR(baseEmi) },
            { label: 'Tenure Reduced By', value: `${Math.floor(savedMonths / 12)}y ${savedMonths % 12}m` },
            { label: 'New Payoff Time', value: `${Math.floor(monthsWithExtra / 12)}y ${monthsWithExtra % 12}m` },
            { label: 'New Interest Outgo', value: formatINR(interestWithExtra) },
          ],
        };
      }
      case 'swp': {
        const r = swpRate / 12 / 100;
        const months = swpYears * 12;
        let bal = swpCorpus;
        let totalWithdrawn = 0;
        for (let m = 0; m < months; m++) {
          bal = bal * (1 + r);
          const draw = Math.min(bal, swpMonthly);
          bal -= draw;
          totalWithdrawn += draw;
          if (bal <= 0) break;
        }
        return {
          headlineLabel: `Final Corpus After ${swpYears} Years`,
          headlineValue: formatINR(bal),
          items: [
            { label: 'Initial Investment', value: formatINR(swpCorpus) },
            { label: 'Total Cash Withdrawn', value: formatINR(totalWithdrawn) },
            { label: 'Monthly Income', value: formatINR(swpMonthly) },
            { label: 'Net Wealth Value', value: formatINR(totalWithdrawn + bal) },
          ],
        };
      }
      case 'credit-card-payoff': {
        const monthlyRate = ccApr / 12 / 100;
        const minInterest = ccBalance * monthlyRate;
        if (ccPay <= minInterest + 1) {
          return {
            headlineLabel: 'Payment Too Low',
            headlineValue: 'Increase Payment',
            items: [
              { label: 'Monthly Interest Alone', value: formatINR(minInterest) },
              { label: 'Minimum Recommended', value: formatINR(minInterest + 1500) },
              { label: 'Outstanding Due', value: formatINR(ccBalance) },
              { label: 'Effective APR', value: `${ccApr}% p.a.` },
            ],
          };
        }
        let bal = ccBalance;
        let months = 0;
        let totalInt = 0;
        while (bal > 0.5 && months < 600) {
          const intPart = bal * monthlyRate;
          const pay = Math.min(bal + intPart, ccPay);
          totalInt += intPart;
          bal = bal + intPart - pay;
          months++;
        }
        return {
          headlineLabel: 'Debt-Free In',
          headlineValue: `${months} Months`,
          items: [
            { label: 'Total Interest Paid', value: formatINR(totalInt) },
            { label: 'Total Amount Paid', value: formatINR(ccBalance + totalInt) },
            { label: 'Monthly Interest Rate', value: `${(ccApr / 12).toFixed(2)}%` },
            { label: 'Monthly Payment', value: formatINR(ccPay) },
          ],
        };
      }
      case 'cashback': {
        const annualSpend = cbMonthlySpend * 12;
        const grossCashback = annualSpend * (cbRate / 100);
        const netSavings = grossCashback - cbFee;
        const effectivePct = annualSpend > 0 ? (netSavings / annualSpend) * 100 : 0;
        return {
          headlineLabel: 'Net Annual Card Savings',
          headlineValue: formatINR(netSavings),
          items: [
            { label: 'Gross Rewards / Year', value: formatINR(grossCashback) },
            { label: 'Annual Card Fee', value: formatINR(cbFee) },
            { label: 'Effective Reward Rate', value: `${effectivePct.toFixed(2)}%` },
            { label: 'Annual Card Spend', value: formatINR(annualSpend) },
          ],
        };
      }
      case 'discount': {
        const afterFirst = discMrp * (1 - discPct / 100);
        const afterCoupon = afterFirst * (1 - discExtraPct / 100);
        const gstAmt = afterCoupon * (discGstPct / 100);
        const finalPrice = afterCoupon + gstAmt;
        const saved = Math.max(0, discMrp - afterCoupon);
        const totalOffPct = discMrp > 0 ? (saved / discMrp) * 100 : 0;
        return {
          headlineLabel: 'Final Checkout Price',
          headlineValue: formatINR(finalPrice),
          items: [
            { label: 'Total Discount Saved', value: formatINR(saved) },
            { label: 'Effective Discount', value: `${totalOffPct.toFixed(1)}% OFF` },
            { label: 'GST Added', value: formatINR(gstAmt) },
            { label: 'Original MRP', value: formatINR(discMrp) },
          ],
        };
      }
      case 'unit-price': {
        const perA = unitQtyA > 0 ? unitPriceA / unitQtyA : 0;
        const perB = unitQtyB > 0 ? unitPriceB / unitQtyB : 0;
        const winner = perA < perB ? 'Pack A is Cheaper' : perB < perA ? 'Pack B is Cheaper' : 'Both Equal';
        const higher = Math.max(perA, perB);
        const lower = Math.min(perA, perB);
        const savePct = higher > 0 ? ((higher - lower) / higher) * 100 : 0;
        return {
          headlineLabel: 'Best Value Recommendation',
          headlineValue: winner,
          items: [
            { label: 'Pack A / 100 Units', value: `₹${(perA * 100).toFixed(2)}` },
            { label: 'Pack B / 100 Units', value: `₹${(perB * 100).toFixed(2)}` },
            { label: 'Extra Savings', value: `${savePct.toFixed(1)}% Cheaper` },
            { label: 'Pack Sizes', value: `${unitQtyA} vs ${unitQtyB}` },
          ],
        };
      }
      case 'forex-markup': {
        const markupFee = fxAmountInr * (fxMarkupPct / 100);
        const gstOnMarkup = markupFee * 0.18;
        const totalExtra = markupFee + gstOnMarkup;
        return {
          headlineLabel: 'Total Extra Forex Cost (Markup + GST)',
          headlineValue: formatINR(totalExtra),
          items: [
            { label: 'Bank Markup Fee', value: formatINR(markupFee) },
            { label: '18% GST on Markup', value: formatINR(gstOnMarkup) },
            { label: 'Total Billed Amount', value: formatINR(fxAmountInr + totalExtra) },
            { label: 'Saved with 0% Forex Card', value: formatINR(totalExtra) },
          ],
        };
      }
      case 'split-bill': {
        const tax = billAmount * (billTaxPct / 100);
        const tip = billAmount * (billTipPct / 100);
        const grandTotal = billAmount + tax + tip;
        const perPerson = grandTotal / Math.max(1, billPeople);
        return {
          headlineLabel: 'Each Person Pays',
          headlineValue: formatINR(perPerson),
          items: [
            { label: 'Grand Total', value: formatINR(grandTotal) },
            { label: 'Tax Amount', value: formatINR(tax) },
            { label: 'Tip Amount', value: formatINR(tip) },
            { label: 'Split Between', value: `${billPeople} People` },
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
      case 'nps':
        return (
          <>
            {renderField('Monthly Contribution', npsMonthly, setNpsMonthly, 500, 100000, 500, '₹')}
            {renderField('Current Age', npsAge, setNpsAge, 18, 58, 1, 'yrs')}
            {renderField('Expected Return', npsReturn, setNpsReturn, 6, 15, 0.5, '%')}
            {renderField('Annuity Purchase %', npsAnnuityPct, setNpsAnnuityPct, 40, 80, 5, '%')}
            {renderField('Annuity Return Rate', npsAnnuityRate, setNpsAnnuityRate, 4, 9, 0.25, '%')}
          </>
        );
      case 'epf':
        return (
          <>
            {renderField('Monthly Basic + DA', epfBasic, setEpfBasic, 5000, 300000, 1000, '₹')}
            {renderField('Employee Contribution', epfEmpPct, setEpfEmpPct, 12, 50, 1, '%')}
            {renderField('Years to Retirement', epfYears, setEpfYears, 1, 40, 1, 'yrs')}
            {renderField('Annual Salary Hike', epfHike, setEpfHike, 0, 20, 1, '%')}
          </>
        );
      case 'gratuity':
        return (
          <>
            {renderField('Last Drawn Basic + DA', gratSalary, setGratSalary, 10000, 500000, 1000, '₹')}
            {renderField('Years of Service', gratYears, setGratYears, 1, 40, 1, 'yrs')}
          </>
        );
      case 'hra':
        return (
          <>
            {renderField('Monthly Basic + DA', hraBasic, setHraBasic, 10000, 500000, 1000, '₹')}
            {renderField('Monthly HRA Received', hraReceived, setHraReceived, 1000, 250000, 500, '₹')}
            {renderField('Monthly Rent Paid', hraRent, setHraRent, 0, 250000, 500, '₹')}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs sm:text-sm font-bold text-slate-700">City Type</span>
              <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setHraMetro(true)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    hraMetro ? 'bg-blue-600 text-white' : 'text-slate-700'
                  }`}
                >
                  Metro (50%)
                </button>
                <button
                  type="button"
                  onClick={() => setHraMetro(false)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    !hraMetro ? 'bg-blue-600 text-white' : 'text-slate-700'
                  }`}
                >
                  Non-Metro (40%)
                </button>
              </div>
            </div>
          </>
        );
      case 'loan-prepayment':
        return (
          <>
            {renderField('Loan Amount', prepLoan, setPrepLoan, 100000, 20000000, 50000, '₹')}
            {renderField('Interest Rate (p.a.)', prepRate, setPrepRate, 6, 20, 0.25, '%')}
            {renderField('Original Tenure', prepYears, setPrepYears, 1, 30, 1, 'yrs')}
            {renderField('Extra Monthly Payment', prepExtraMonthly, setPrepExtraMonthly, 0, 100000, 500, '₹')}
          </>
        );
      case 'swp':
        return (
          <>
            {renderField('Total Corpus', swpCorpus, setSwpCorpus, 100000, 50000000, 50000, '₹')}
            {renderField('Monthly Withdrawal', swpMonthly, setSwpMonthly, 1000, 500000, 1000, '₹')}
            {renderField('Expected Return', swpRate, setSwpRate, 4, 16, 0.5, '%')}
            {renderField('Withdrawal Period', swpYears, setSwpYears, 1, 35, 1, 'yrs')}
          </>
        );
      case 'credit-card-payoff':
        return (
          <>
            {renderField('Card Outstanding Balance', ccBalance, setCcBalance, 1000, 1000000, 1000, '₹')}
            {renderField('Annual Interest Rate (APR)', ccApr, setCcApr, 12, 48, 1, '%')}
            {renderField('Planned Monthly Payment', ccPay, setCcPay, 500, 200000, 500, '₹')}
          </>
        );
      case 'cashback':
        return (
          <>
            {renderField('Monthly Card Spend', cbMonthlySpend, setCbMonthlySpend, 1000, 500000, 1000, '₹')}
            {renderField('Reward / Cashback Rate', cbRate, setCbRate, 0.5, 15, 0.25, '%')}
            {renderField('Annual Card Fee', cbFee, setCbFee, 0, 15000, 250, '₹')}
          </>
        );
      case 'discount':
        return (
          <>
            {renderField('Original Price / MRP', discMrp, setDiscMrp, 50, 200000, 50, '₹')}
            {renderField('Store Discount', discPct, setDiscPct, 0, 90, 1, '%')}
            {renderField('Extra Coupon / Bank Off', discExtraPct, setDiscExtraPct, 0, 50, 1, '%')}
            {renderField('GST (if extra at checkout)', discGstPct, setDiscGstPct, 0, 28, 1, '%')}
          </>
        );
      case 'unit-price':
        return (
          <>
            {renderField('Pack A Price', unitPriceA, setUnitPriceA, 1, 50000, 5, '₹')}
            {renderField('Pack A Quantity (g/ml/pcs)', unitQtyA, setUnitQtyA, 1, 10000, 10, '')}
            {renderField('Pack B Price', unitPriceB, setUnitPriceB, 1, 50000, 5, '₹')}
            {renderField('Pack B Quantity (g/ml/pcs)', unitQtyB, setUnitQtyB, 1, 10000, 10, '')}
          </>
        );
      case 'forex-markup':
        return (
          <>
            {renderField('International Spend (INR Value)', fxAmountInr, setFxAmountInr, 1000, 2000000, 1000, '₹')}
            {renderField('Bank Forex Markup Rate', fxMarkupPct, setFxMarkupPct, 0, 5, 0.25, '%')}
          </>
        );
      case 'split-bill':
        return (
          <>
            {renderField('Subtotal Bill', billAmount, setBillAmount, 50, 100000, 50, '₹')}
            {renderField('Tax / GST %', billTaxPct, setBillTaxPct, 0, 28, 1, '%')}
            {renderField('Tip %', billTipPct, setBillTipPct, 0, 30, 1, '%')}
            {renderField('Number of People', billPeople, setBillPeople, 1, 30, 1, '')}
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

        <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
          {(Object.values(CALC_META) as CalcMeta[]).map((item) => (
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

        {/* Main Calculator Card */}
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
            {/* Inputs */}
            <div className="lg:col-span-7 space-y-2.5">{renderInputs()}</div>

            {/* Live Result Panel */}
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

              <Link
                to="/products?tab=finance"
                className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Percent size={13} /> Compare Top Cards &amp; Loans
              </Link>
            </div>
          </div>

          <p className="mt-2.5 text-[10px] text-slate-500 border-t border-slate-100 pt-2">
            Note: Outputs are estimates for financial planning only and do not guarantee loan approval, interest rates, or investment returns.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ImportantCalculators;
