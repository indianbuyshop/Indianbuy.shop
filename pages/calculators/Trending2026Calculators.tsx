import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgePercent,
  Bot,
  Calculator,
  Coins,
  CreditCard,
  Dumbbell,
  Flame,
  Laptop,
  Package,
  Receipt,
  Repeat,
  Sun,
  TrendingUp,
  Video,
  Wallet,
  Zap,
} from 'lucide-react';
import CalculatorLayout from '../../components/CalculatorLayout';
import { SEOContentData } from '../../types';

export type Trending2026CalcType =
  | 'new-tax-regime-2026'
  | 'crypto-tax-india'
  | 'freelancer-44ada-tax'
  | 'salary-hike'
  | 'ai-token-cost'
  | 'youtube-earnings'
  | 'saas-roi'
  | 'ecommerce-profit'
  | 'gst-itc'
  | 'fire-number'
  | 'sip-delay-cost'
  | 'no-cost-emi'
  | 'credit-card-rewards'
  | 'ev-vs-petrol'
  | 'solar-rooftop-roi'
  | 'protein-macro';

interface TrendingCalcMeta {
  type: Trending2026CalcType;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  formula: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const TRENDING_META: Record<Trending2026CalcType, TrendingCalcMeta> = {
  'new-tax-regime-2026': {
    type: 'new-tax-regime-2026',
    slug: 'new-tax-regime-2026-calculator',
    title: '2026 New Tax Regime Calculator (₹12L Rebate)',
    shortTitle: '2026 Tax Regime',
    description: 'Calculate FY 2025-26 / AY 2026-27 Indian income tax with ₹12 Lakh Section 87A rebate and ₹75,000 standard deduction.',
    formula: 'Tax = New Slab Tax (0–30%) − Sec 87A Rebate (up to ₹12L Taxable) + 4% Cess',
    icon: Receipt,
  },
  'crypto-tax-india': {
    type: 'crypto-tax-india',
    slug: 'crypto-tax-india-calculator',
    title: 'Crypto & VDA Tax Calculator India (30% + 1% TDS)',
    shortTitle: 'Crypto Tax India',
    description: 'Estimate flat 30% Section 115BBH crypto tax, 4% cess, and 1% Section 194S TDS on Bitcoin & VDA trades.',
    formula: 'VDA Tax = max(0, Sell − Buy) × 31.2% | TDS = Sell Value × 1%',
    icon: Coins,
  },
  'freelancer-44ada-tax': {
    type: 'freelancer-44ada-tax',
    slug: 'freelancer-44ada-tax-calculator',
    title: 'Freelancer & Creator Tax Calculator (Sec 44ADA)',
    shortTitle: 'Freelancer 44ADA',
    description: 'Compute 50% presumptive profit under Section 44ADA, New Regime tax, and ₹20L GST registration status.',
    formula: 'Presumptive Income = Gross Receipts × 50% (Eligible up to ₹75L Digital)',
    icon: Laptop,
  },
  'salary-hike': {
    type: 'salary-hike',
    slug: 'salary-hike-calculator',
    title: '2026 Salary Hike & Appraisal Calculator',
    shortTitle: 'Salary Hike',
    description: 'Calculate new CTC, percentage raise, monthly gross jump, and post-tax take-home increase.',
    formula: 'New CTC = Current CTC × (1 + Hike % / 100)',
    icon: Wallet,
  },
  'ai-token-cost': {
    type: 'ai-token-cost',
    slug: 'ai-token-cost-calculator',
    title: 'AI API Token & Cost Calculator (2026 Models)',
    shortTitle: 'AI Token Cost',
    description: 'Estimate monthly & annual LLM API spending across input, output, and cached tokens in INR & USD.',
    formula: 'Monthly Cost = Requests × (Input×InRate + Output×OutRate) / 1M',
    icon: Bot,
  },
  'youtube-earnings': {
    type: 'youtube-earnings',
    slug: 'youtube-earnings-calculator',
    title: 'YouTube & Reels Creator Earnings Calculator',
    shortTitle: 'Creator Earnings',
    description: 'Project monthly and yearly creator revenue from long-form RPM, Shorts views, and brand sponsorships.',
    formula: 'Total = (Long Views / 1000 × RPM) + (Shorts / 1000 × ₹6) + Sponsors',
    icon: Video,
  },
  'saas-roi': {
    type: 'saas-roi',
    slug: 'saas-roi-calculator',
    title: 'SaaS & AI Tool ROI Payback Calculator',
    shortTitle: 'SaaS ROI',
    description: 'Measure annual productivity savings, net ROI %, and payback weeks for team software subscriptions.',
    formula: 'ROI % = ((Hours Saved Value − Annual License Cost) / License Cost) × 100',
    icon: TrendingUp,
  },
  'ecommerce-profit': {
    type: 'ecommerce-profit',
    slug: 'ecommerce-profit-calculator',
    title: 'E-Commerce Seller Profit & ROAS Calculator',
    shortTitle: 'Seller Profit',
    description: 'Calculate net profit per delivered order and break-even ROAS after commissions, shipping, RTO & ad spend.',
    formula: 'Net Profit = Selling Price − COGS − Fees − Shipping − RTO Loss − Ads',
    icon: Package,
  },
  'gst-itc': {
    type: 'gst-itc',
    slug: 'gst-itc-calculator',
    title: 'GST Input Tax Credit (ITC) Calculator',
    shortTitle: 'GST ITC',
    description: 'Find net monthly GST cash liability by subtracting eligible purchase Input Tax Credit from output GST.',
    formula: 'Net GST Payable = Output GST Collected − Input GST Credit (ITC)',
    icon: Repeat,
  },
  'fire-number': {
    type: 'fire-number',
    slug: 'fire-number-calculator',
    title: 'FIRE Number Calculator (2026 Early Retirement)',
    shortTitle: 'FIRE Number',
    description: 'Calculate your inflation-adjusted Financial Independence corpus and track SIP readiness in India.',
    formula: 'FIRE Corpus = (Annual Expense × (1 + Inflation)^Years) / Withdrawal Rate',
    icon: Flame,
  },
  'sip-delay-cost': {
    type: 'sip-delay-cost',
    slug: 'sip-delay-cost-calculator',
    title: 'Cost of Delaying SIP Calculator',
    shortTitle: 'SIP Delay Cost',
    description: 'See how postponing your monthly mutual fund SIP by 1 to 10 years impacts final wealth.',
    formula: 'Cost of Delay = Corpus(Full Horizon) − Corpus(Horizon − Delay Years)',
    icon: TrendingUp,
  },
  'no-cost-emi': {
    type: 'no-cost-emi',
    slug: 'no-cost-emi-calculator',
    title: 'No-Cost EMI Real Cost Calculator',
    shortTitle: 'No-Cost EMI',
    description: 'Reveal hidden 18% GST on interest, processing fees, and lost instant discounts on No-Cost EMI.',
    formula: 'Extra Cost = 18% GST on EMI Interest + Proc. Fee + 18% GST + Lost Discount',
    icon: BadgePercent,
  },
  'credit-card-rewards': {
    type: 'credit-card-rewards',
    slug: 'credit-card-rewards-calculator',
    title: 'Credit Card Reward Value Calculator',
    shortTitle: 'Card Rewards',
    description: 'Estimate annual reward earnings across shopping, dining, and UPI minus annual renewal fees.',
    formula: 'Net Gain = Sum(Category Spend × Reward Rate × 12) − Fee(incl. 18% GST)',
    icon: CreditCard,
  },
  'ev-vs-petrol': {
    type: 'ev-vs-petrol',
    slug: 'ev-vs-petrol-calculator',
    title: 'EV vs Petrol Running Cost Calculator (2026)',
    shortTitle: 'EV vs Petrol',
    description: 'Compare per-km running cost, 5-year fuel savings, and upfront EV price payback time in India.',
    formula: 'Savings/km = (Petrol ₹/L ÷ Mileage) − (Electricity ₹/kWh ÷ km/kWh)',
    icon: Zap,
  },
  'solar-rooftop-roi': {
    type: 'solar-rooftop-roi',
    slug: 'solar-rooftop-roi-calculator',
    title: 'PM Surya Ghar Solar Rooftop ROI & Subsidy Calculator',
    shortTitle: 'Solar ROI',
    description: 'Estimate rooftop kW size, central subsidy (up to ₹78,000), annual bill savings, and payback years.',
    formula: 'Net Cost = (kW × Cost/kW) − PM Surya Ghar Subsidy (max ₹78,000)',
    icon: Sun,
  },
  'protein-macro': {
    type: 'protein-macro',
    slug: 'protein-macro-calculator',
    title: 'Daily Protein & Macro Calculator (2026 Fitness)',
    shortTitle: 'Protein & Macro',
    description: 'Calculate daily calorie targets and exact grams of protein, carbs, and fats for your fitness goal.',
    formula: 'TDEE = Mifflin-St Jeor BMR × Activity | Protein = Weight(kg) × Factor',
    icon: Dumbbell,
  },
};

function computeNewRegimeTax2026(grossIncome: number, isSalaried: boolean, employerNpsPct: number) {
  const stdDeduction = isSalaried ? 75000 : 0;
  const employerNps = isSalaried ? Math.round((grossIncome * employerNpsPct) / 100) : 0;
  const taxable = Math.max(0, grossIncome - stdDeduction - employerNps);

  const calcSlabTax = (t: number) => {
    let tax = 0;
    if (t > 2400000) tax += (t - 2400000) * 0.3;
    if (t > 2000000) tax += (Math.min(t, 2400000) - 2000000) * 0.25;
    if (t > 1600000) tax += (Math.min(t, 2000000) - 1600000) * 0.2;
    if (t > 1200000) tax += (Math.min(t, 1600000) - 1200000) * 0.15;
    if (t > 800000) tax += (Math.min(t, 1200000) - 800000) * 0.1;
    if (t > 400000) tax += (Math.min(t, 800000) - 400000) * 0.05;
    return tax;
  };

  let baseTax = calcSlabTax(taxable);
  let rebate87A = 0;
  if (taxable <= 1200000) {
    rebate87A = baseTax;
    baseTax = 0;
  } else {
    // Marginal relief just above ₹12,00,000
    const excessIncome = taxable - 1200000;
    if (baseTax > excessIncome) {
      rebate87A = baseTax - excessIncome;
      baseTax = excessIncome;
    }
  }

  const cess = baseTax * 0.04;
  const totalTax = Math.round(baseTax + cess);
  const netAnnual = Math.max(0, grossIncome - employerNps - totalTax);

  return {
    taxable,
    stdDeduction,
    employerNps,
    rebate87A: Math.round(rebate87A),
    cess: Math.round(cess),
    totalTax,
    netMonthly: Math.round(netAnnual / 12),
    effectiveRate: grossIncome > 0 ? ((totalTax / grossIncome) * 100).toFixed(1) : '0.0',
  };
}

const fmtINR = (val: number) => `₹${Math.round(val).toLocaleString('en-IN')}`;
const fmtUSD = (val: number) =>
  `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const MODEL_RATES: Record<string, { label: string; inPer1M: number; outPer1M: number }> = {
  'gemini-flash': { label: 'Gemini 2.5 Flash', inPer1M: 0.3, outPer1M: 2.5 },
  'gemini-pro': { label: 'Gemini 2.5 Pro', inPer1M: 1.25, outPer1M: 10.0 },
  'gpt-mini': { label: 'GPT-4.1 Mini', inPer1M: 0.4, outPer1M: 1.6 },
  'claude-sonnet': { label: 'Claude Sonnet 4', inPer1M: 3.0, outPer1M: 15.0 },
};

const Trending2026Calculators: React.FC<{ type: Trending2026CalcType }> = ({ type }) => {
  const meta = TRENDING_META[type];
  const Icon = meta.icon;

  // 1. 2026 New Tax Regime
  const [taxIncome, setTaxIncome] = useState(1450000);
  const [taxSalaried, setTaxSalaried] = useState(true);
  const [taxNpsPct, setTaxNpsPct] = useState(0);

  // 2. Crypto Tax India
  const [cryptoBuy, setCryptoBuy] = useState(200000);
  const [cryptoSell, setCryptoSell] = useState(350000);
  const [cryptoFee, setCryptoFee] = useState(1500);

  // 3. Freelancer 44ADA
  const [freeGross, setFreeGross] = useState(1800000);
  const [freeActualExp, setFreeActualExp] = useState(250000);
  const [freeOtherInc, setFreeOtherInc] = useState(50000);

  // 4. Salary Hike
  const [hikeCurrCtc, setHikeCurrCtc] = useState(1000000);
  const [hikePct, setHikePct] = useState(18);
  const [hikeVarPct, setHikeVarPct] = useState(10);

  // 5. AI Token Cost
  const [aiReqsDay, setAiReqsDay] = useState(2000);
  const [aiInTok, setAiInTok] = useState(1200);
  const [aiOutTok, setAiOutTok] = useState(400);
  const [aiCachePct, setAiCachePct] = useState(25);
  const [aiModel, setAiModel] = useState<string>('gemini-flash');

  // 6. YouTube Earnings
  const [ytLongViewsK, setYtLongViewsK] = useState(300);
  const [ytRpmInr, setYtRpmInr] = useState(85);
  const [ytShortsK, setYtShortsK] = useState(1200);
  const [ytSponsorInr, setYtSponsorInr] = useState(25000);

  // 7. SaaS ROI
  const [saasSeats, setSaasSeats] = useState(10);
  const [saasSeatCost, setSaasSeatCost] = useState(1600);
  const [saasHoursWk, setSaasHoursWk] = useState(3);
  const [saasHrValue, setSaasHrValue] = useState(700);

  // 8. E-Commerce Profit
  const [ecomPrice, setEcomPrice] = useState(1299);
  const [ecomCogs, setEcomCogs] = useState(420);
  const [ecomCommPct, setEcomCommPct] = useState(18);
  const [ecomShip, setEcomShip] = useState(85);
  const [ecomRtoPct, setEcomRtoPct] = useState(12);
  const [ecomAdCpa, setEcomAdCpa] = useState(180);

  // 9. GST ITC
  const [itcSales, setItcSales] = useState(800000);
  const [itcOutRate, setItcOutRate] = useState(18);
  const [itcPurchases, setItcPurchases] = useState(450000);
  const [itcInRate, setItcInRate] = useState(18);

  // 10. FIRE Number
  const [fireExpMo, setFireExpMo] = useState(60000);
  const [fireAge, setFireAge] = useState(28);
  const [fireTargetAge, setFireTargetAge] = useState(45);
  const [fireSwr, setFireSwr] = useState(3.5);
  const [fireInf, setFireInf] = useState(6);
  const [fireCurrCorpus, setFireCurrCorpus] = useState(1200000);
  const [fireMonthlySip, setFireMonthlySip] = useState(45000);

  // 11. SIP Delay Cost
  const [delaySip, setDelaySip] = useState(15000);
  const [delayTotalYrs, setDelayTotalYrs] = useState(20);
  const [delayYrs, setDelayYrs] = useState(3);
  const [delayReturn, setDelayReturn] = useState(12);

  // 12. No-Cost EMI
  const [emiPrice, setEmiPrice] = useState(75000);
  const [emiTenure, setEmiTenure] = useState(9);
  const [emiBankRate, setEmiBankRate] = useState(15);
  const [emiProcFee, setEmiProcFee] = useState(299);
  const [emiLostDisc, setEmiLostDisc] = useState(2500);

  // 13. Credit Card Rewards
  const [ccShopMo, setCcShopMo] = useState(25000);
  const [ccShopPct, setCcShopPct] = useState(5);
  const [ccDinMo, setCcDinMo] = useState(12000);
  const [ccDinPct, setCcDinPct] = useState(3);
  const [ccUpiMo, setCcUpiMo] = useState(15000);
  const [ccUpiPct, setCcUpiPct] = useState(1.5);
  const [ccFee, setCcFee] = useState(1000);

  // 14. EV vs Petrol
  const [evDailyKm, setEvDailyKm] = useState(40);
  const [petrolPrice, setPetrolPrice] = useState(104);
  const [petrolMileage, setPetrolMileage] = useState(18);
  const [evTariff, setEvTariff] = useState(8);
  const [evEff, setEvEff] = useState(7);
  const [evPremium, setEvPremium] = useState(300000);

  // 15. Solar Rooftop ROI
  const [solarBillMo, setSolarBillMo] = useState(4500);
  const [solarTariff, setSolarTariff] = useState(8);
  const [solarKw, setSolarKw] = useState(3);
  const [solarCostKw, setSolarCostKw] = useState(58000);

  // 16. Protein & Macro
  const [macWeight, setMacWeight] = useState(72);
  const [macHeight, setMacHeight] = useState(174);
  const [macAge, setMacAge] = useState(28);
  const [macGender, setMacGender] = useState<'male' | 'female'>('male');
  const [macActivity, setMacActivity] = useState<number>(1.55);
  const [macGoal, setMacGoal] = useState<'cut' | 'maintain' | 'bulk'>('cut');

  const handleReset = () => {
    setTaxIncome(1450000);
    setTaxSalaried(true);
    setTaxNpsPct(0);
    setCryptoBuy(200000);
    setCryptoSell(350000);
    setCryptoFee(1500);
    setFreeGross(1800000);
    setFreeActualExp(250000);
    setFreeOtherInc(50000);
    setHikeCurrCtc(1000000);
    setHikePct(18);
    setHikeVarPct(10);
    setAiReqsDay(2000);
    setAiInTok(1200);
    setAiOutTok(400);
    setAiCachePct(25);
    setAiModel('gemini-flash');
    setYtLongViewsK(300);
    setYtRpmInr(85);
    setYtShortsK(1200);
    setYtSponsorInr(25000);
    setSaasSeats(10);
    setSaasSeatCost(1600);
    setSaasHoursWk(3);
    setSaasHrValue(700);
    setEcomPrice(1299);
    setEcomCogs(420);
    setEcomCommPct(18);
    setEcomShip(85);
    setEcomRtoPct(12);
    setEcomAdCpa(180);
    setItcSales(800000);
    setItcOutRate(18);
    setItcPurchases(450000);
    setItcInRate(18);
    setFireExpMo(60000);
    setFireAge(28);
    setFireTargetAge(45);
    setFireSwr(3.5);
    setFireInf(6);
    setFireCurrCorpus(1200000);
    setFireMonthlySip(45000);
    setDelaySip(15000);
    setDelayTotalYrs(20);
    setDelayYrs(3);
    setDelayReturn(12);
    setEmiPrice(75000);
    setEmiTenure(9);
    setEmiBankRate(15);
    setEmiProcFee(299);
    setEmiLostDisc(2500);
    setCcShopMo(25000);
    setCcShopPct(5);
    setCcDinMo(12000);
    setCcDinPct(3);
    setCcUpiMo(15000);
    setCcUpiPct(1.5);
    setCcFee(1000);
    setEvDailyKm(40);
    setPetrolPrice(104);
    setPetrolMileage(18);
    setEvTariff(8);
    setEvEff(7);
    setEvPremium(300000);
    setSolarBillMo(4500);
    setSolarTariff(8);
    setSolarKw(3);
    setSolarCostKw(58000);
    setMacWeight(72);
    setMacHeight(174);
    setMacAge(28);
    setMacGender('male');
    setMacActivity(1.55);
    setMacGoal('cut');
  };

  const result = useMemo(() => {
    switch (type) {
      case 'new-tax-regime-2026': {
        const res = computeNewRegimeTax2026(taxIncome, taxSalaried, taxNpsPct);
        return {
          headlineLabel: 'Annual Income Tax (incl. 4% Cess)',
          headlineValue: fmtINR(res.totalTax),
          items: [
            { label: 'Est. Monthly In-Hand', value: fmtINR(res.netMonthly) },
            { label: 'Taxable Income', value: fmtINR(res.taxable) },
            { label: '87A Rebate / Relief', value: fmtINR(res.rebate87A) },
            { label: 'Effective Tax Rate', value: `${res.effectiveRate}%` },
          ],
        };
      }
      case 'crypto-tax-india': {
        const taxableGain = Math.max(0, cryptoSell - cryptoBuy);
        const tax30 = taxableGain * 0.3;
        const cess4 = tax30 * 0.04;
        const totalVdaTax = tax30 + cess4;
        const tds1Pct = cryptoSell * 0.01;
        const netTakeHome = cryptoSell - cryptoBuy - cryptoFee - totalVdaTax;
        const balanceDue = Math.max(0, totalVdaTax - tds1Pct);
        return {
          headlineLabel: 'Net Post-Tax Profit / Loss',
          headlineValue: fmtINR(netTakeHome),
          items: [
            { label: '30% Tax + 4% Cess', value: fmtINR(totalVdaTax) },
            { label: '1% TDS (Sec 194S)', value: fmtINR(tds1Pct) },
            { label: 'Balance Tax Payable', value: fmtINR(balanceDue) },
            { label: 'Taxable Gain (115BBH)', value: fmtINR(taxableGain) },
          ],
        };
      }
      case 'freelancer-44ada-tax': {
        const taxable44ADA = Math.round(freeGross * 0.5 + freeOtherInc);
        const tax44 = computeNewRegimeTax2026(taxable44ADA, false, 0);
        const regularTaxable = Math.max(0, freeGross - freeActualExp + freeOtherInc);
        const taxRegular = computeNewRegimeTax2026(regularTaxable, false, 0);
        const taxSaved = Math.max(0, taxRegular.totalTax - tax44.totalTax);
        const gstStatus = freeGross >= 2000000 ? 'GST Reg. Mandatory' : 'Below ₹20L Limit';
        return {
          headlineLabel: 'Annual Tax (Sec 44ADA)',
          headlineValue: fmtINR(tax44.totalTax),
          items: [
            { label: '50% Deemed Income', value: fmtINR(taxable44ADA) },
            { label: 'Monthly Net Income', value: fmtINR((freeGross + freeOtherInc - freeActualExp - tax44.totalTax) / 12) },
            { label: 'Saved vs Normal Books', value: fmtINR(taxSaved) },
            { label: 'GST Status', value: gstStatus },
          ],
        };
      }
      case 'salary-hike': {
        const newCtc = hikeCurrCtc * (1 + hikePct / 100);
        const fixedOld = hikeCurrCtc * (1 - hikeVarPct / 100);
        const fixedNew = newCtc * (1 - hikeVarPct / 100);
        const oldTax = computeNewRegimeTax2026(fixedOld, true, 0);
        const newTax = computeNewRegimeTax2026(fixedNew, true, 0);
        return {
          headlineLabel: 'New Annual CTC',
          headlineValue: fmtINR(newCtc),
          items: [
            { label: 'Annual Hike Amount', value: fmtINR(newCtc - hikeCurrCtc) },
            { label: 'New Monthly In-Hand', value: fmtINR(newTax.netMonthly) },
            { label: 'Monthly Take-Home +', value: fmtINR(newTax.netMonthly - oldTax.netMonthly) },
            { label: 'Monthly Gross Jump', value: fmtINR((newCtc - hikeCurrCtc) / 12) },
          ],
        };
      }
      case 'ai-token-cost': {
        const model = MODEL_RATES[aiModel] || MODEL_RATES['gemini-flash'];
        const monthlyReqs = aiReqsDay * 30;
        const effectiveInRatio = 1 - (aiCachePct / 100) * 0.75; // 75% discount on cached tokens
        const inMillions = (monthlyReqs * aiInTok * effectiveInRatio) / 1_000_000;
        const outMillions = (monthlyReqs * aiOutTok) / 1_000_000;
        const usdMo = inMillions * model.inPer1M + outMillions * model.outPer1M;
        const inrMo = usdMo * 86;
        return {
          headlineLabel: `Monthly Cost (${model.label})`,
          headlineValue: `${fmtINR(inrMo)} (${fmtUSD(usdMo)})`,
          items: [
            { label: 'Daily API Spend', value: fmtINR(inrMo / 30) },
            { label: 'Annual Run-Rate', value: fmtINR(inrMo * 12) },
            { label: 'Monthly Input Tokens', value: `${((monthlyReqs * aiInTok) / 1_000_000).toFixed(1)}M` },
            { label: 'Monthly Output Tokens', value: `${outMillions.toFixed(1)}M` },
          ],
        };
      }
      case 'youtube-earnings': {
        const longRev = ytLongViewsK * ytRpmInr;
        const shortsRev = ytShortsK * 6; // ~₹6 per 1K Shorts views avg in India
        const monthlyTotal = longRev + shortsRev + ytSponsorInr;
        return {
          headlineLabel: 'Estimated Monthly Earnings',
          headlineValue: fmtINR(monthlyTotal),
          items: [
            { label: 'Annual Creator Revenue', value: fmtINR(monthlyTotal * 12) },
            { label: 'Long-Form AdSense', value: fmtINR(longRev) },
            { label: 'Shorts Ad Revenue', value: fmtINR(shortsRev) },
            { label: 'Brand Sponsorships', value: fmtINR(ytSponsorInr) },
          ],
        };
      }
      case 'saas-roi': {
        const annualCost = saasSeats * saasSeatCost * 12;
        const annualValue = saasSeats * saasHoursWk * 52 * saasHrValue;
        const netBenefit = annualValue - annualCost;
        const roiPct = annualCost > 0 ? (netBenefit / annualCost) * 100 : 0;
        const paybackWeeks = annualValue > 0 ? (annualCost / (annualValue / 52)) : 0;
        return {
          headlineLabel: 'Net Annual Productivity Gain',
          headlineValue: fmtINR(netBenefit),
          items: [
            { label: 'Annual ROI %', value: `${roiPct.toFixed(0)}%` },
            { label: 'Annual Tool Cost', value: fmtINR(annualCost) },
            { label: 'Hours Saved / Year', value: `${(saasSeats * saasHoursWk * 52).toLocaleString('en-IN')} hrs` },
            { label: 'Payback Period', value: `${paybackWeeks.toFixed(1)} wks` },
          ],
        };
      }
      case 'ecommerce-profit': {
        const feeAmt = ecomPrice * (ecomCommPct / 100);
        const gstOnFee = feeAmt * 0.18;
        const rtoShippingPenalty = ecomShip * 1.4 * (ecomRtoPct / Math.max(1, 100 - ecomRtoPct));
        const netProfit = ecomPrice - ecomCogs - feeAmt - gstOnFee - ecomShip - rtoShippingPenalty - ecomAdCpa;
        const marginPct = ecomPrice > 0 ? (netProfit / ecomPrice) * 100 : 0;
        const profitBeforeAds = netProfit + ecomAdCpa;
        const breakEvenRoas = profitBeforeAds > 0 ? ecomPrice / profitBeforeAds : 99;
        return {
          headlineLabel: 'Net Profit per Delivered Order',
          headlineValue: fmtINR(netProfit),
          items: [
            { label: 'Net Margin %', value: `${marginPct.toFixed(1)}%` },
            { label: 'Break-Even ROAS', value: `${breakEvenRoas.toFixed(2)}x` },
            { label: 'Platform Fee + GST', value: fmtINR(feeAmt + gstOnFee) },
            { label: 'RTO Logistics Drag', value: fmtINR(rtoShippingPenalty) },
          ],
        };
      }
      case 'gst-itc': {
        const outGst = itcSales * (itcOutRate / 100);
        const inItc = itcPurchases * (itcInRate / 100);
        const netPayable = Math.max(0, outGst - inItc);
        const carriedCredit = Math.max(0, inItc - outGst);
        return {
          headlineLabel: carriedCredit > 0 ? 'Unutilized ITC Carry-Forward' : 'Net GST Cash Payable',
          headlineValue: fmtINR(carriedCredit > 0 ? carriedCredit : netPayable),
          items: [
            { label: 'Output GST Collected', value: fmtINR(outGst) },
            { label: 'Input Tax Credit (ITC)', value: fmtINR(inItc) },
            { label: 'Gross Invoice Value', value: fmtINR(itcSales + outGst) },
            { label: 'Value Added Taxed', value: `${itcOutRate}% / ${itcInRate}%` },
          ],
        };
      }
      case 'fire-number': {
        const yrs = Math.max(1, fireTargetAge - fireAge);
        const futureAnnualExp = fireExpMo * 12 * Math.pow(1 + fireInf / 100, yrs);
        const fireCorpus = futureAnnualExp / (fireSwr / 100);
        const r = 0.12 / 12;
        const n = yrs * 12;
        const fvExisting = fireCurrCorpus * Math.pow(1 + 0.12, yrs);
        const fvSip = fireMonthlySip * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
        const projected = fvExisting + fvSip;
        const gap = projected - fireCorpus;
        return {
          headlineLabel: `Target FIRE Corpus (Age ${fireTargetAge})`,
          headlineValue: fmtINR(fireCorpus),
          items: [
            { label: 'Projected Portfolio (12%)', value: fmtINR(projected) },
            { label: gap >= 0 ? 'Estimated Surplus' : 'Corpus Shortfall', value: fmtINR(Math.abs(gap)) },
            { label: `Monthly Exp @ Age ${fireTargetAge}`, value: fmtINR(futureAnnualExp / 12) },
            { label: 'Multiplier Used', value: `${(100 / fireSwr).toFixed(1)}x` },
          ],
        };
      }
      case 'sip-delay-cost': {
        const r = delayReturn / 12 / 100;
        const nFull = delayTotalYrs * 12;
        const delayedYrs = Math.max(1, delayTotalYrs - delayYrs);
        const nDelay = delayedYrs * 12;
        const fvNow = delaySip * ((Math.pow(1 + r, nFull) - 1) / r) * (1 + r);
        const fvLater = delaySip * ((Math.pow(1 + r, nDelay) - 1) / r) * (1 + r);
        const costOfDelay = Math.max(0, fvNow - fvLater);
        const catchUpFactor = ((Math.pow(1 + r, nDelay) - 1) / r) * (1 + r);
        const requiredLaterSip = catchUpFactor > 0 ? fvNow / catchUpFactor : delaySip;
        return {
          headlineLabel: `Wealth Lost to ${delayYrs}-Yr Delay`,
          headlineValue: fmtINR(costOfDelay),
          items: [
            { label: 'Corpus Starting Today', value: fmtINR(fvNow) },
            { label: `Corpus Starting in ${delayYrs} Yrs`, value: fmtINR(fvLater) },
            { label: 'Catch-Up SIP Needed Later', value: `${fmtINR(requiredLaterSip)}/mo` },
            { label: 'Total Horizon', value: `${delayTotalYrs} Years` },
          ],
        };
      }
      case 'no-cost-emi': {
        const r = emiBankRate / 12 / 100;
        const n = emiTenure;
        const standardEmi = (emiPrice * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const totalInterest = Math.max(0, standardEmi * n - emiPrice);
        // Upfront discount lowers principal; bank still charges interest on discounted principal and bills 18% GST on interest
        const discountedPrincipal = emiPrice - totalInterest;
        const adjEmi = (discountedPrincipal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const interestOnAdj = Math.max(0, adjEmi * n - discountedPrincipal);
        const gstOnInterest = interestOnAdj * 0.18;
        const procWithGst = emiProcFee * 1.18;
        const trueExtraCost = gstOnInterest + procWithGst + emiLostDisc;
        const effectiveApr = ((trueExtraCost / emiPrice) * (12 / n) * 100).toFixed(1);
        return {
          headlineLabel: 'Hidden Extra Cost Paid',
          headlineValue: fmtINR(trueExtraCost),
          items: [
            { label: 'Monthly No-Cost EMI', value: fmtINR(adjEmi) },
            { label: '18% GST on Bank Interest', value: fmtINR(gstOnInterest) },
            { label: 'Proc. Fee + 18% GST', value: fmtINR(procWithGst) },
            { label: 'Effective Annualized Cost', value: `${effectiveApr}% p.a.` },
          ],
        };
      }
      case 'credit-card-rewards': {
        const shopAnn = ccShopMo * 12 * (ccShopPct / 100);
        const dinAnn = ccDinMo * 12 * (ccDinPct / 100);
        const upiAnn = ccUpiMo * 12 * (ccUpiPct / 100);
        const gross = shopAnn + dinAnn + upiAnn;
        const feeWithGst = ccFee * 1.18;
        const net = gross - feeWithGst;
        const totalSpendAnn = (ccShopMo + ccDinMo + ccUpiMo) * 12;
        const netRate = totalSpendAnn > 0 ? (net / totalSpendAnn) * 100 : 0;
        return {
          headlineLabel: 'Net Annual Reward Benefit',
          headlineValue: fmtINR(net),
          items: [
            { label: 'Gross Annual Rewards', value: fmtINR(gross) },
            { label: 'Annual Fee (incl. GST)', value: fmtINR(feeWithGst) },
            { label: 'Effective Net Yield', value: `${netRate.toFixed(2)}%` },
            { label: 'Total Annual Card Spend', value: fmtINR(totalSpendAnn) },
          ],
        };
      }
      case 'ev-vs-petrol': {
        const petrolPerKm = petrolPrice / Math.max(1, petrolMileage);
        const evPerKm = evTariff / Math.max(1, evEff);
        const savePerKm = Math.max(0, petrolPerKm - evPerKm);
        const annualKm = evDailyKm * 365;
        const annualSave = savePerKm * annualKm;
        const fiveYrSave = annualSave * 5;
        const paybackYrs = annualSave > 0 ? evPremium / annualSave : 99;
        return {
          headlineLabel: '5-Year Fuel Cost Savings',
          headlineValue: fmtINR(fiveYrSave),
          items: [
            { label: 'EV Running Cost / km', value: `₹${evPerKm.toFixed(2)}/km` },
            { label: 'Petrol Cost / km', value: `₹${petrolPerKm.toFixed(2)}/km` },
            { label: 'Monthly Savings', value: fmtINR(annualSave / 12) },
            { label: 'EV Premium Payback', value: `${paybackYrs.toFixed(1)} yrs` },
          ],
        };
      }
      case 'solar-rooftop-roi': {
        const subsidy = solarKw <= 1 ? 30000 : solarKw <= 2 ? 60000 : 78000;
        const grossCost = solarKw * solarCostKw;
        const netCost = Math.max(0, grossCost - subsidy);
        const monthlyGenUnits = solarKw * 120; // ~120 units/kW/month avg India
        const monthlySavings = Math.min(solarBillMo, monthlyGenUnits * solarTariff);
        const annualSavings = monthlySavings * 12;
        const paybackYrs = annualSavings > 0 ? netCost / annualSavings : 0;
        const lifetimeSavings = annualSavings * 25 - netCost;
        return {
          headlineLabel: 'Net Solar Cost (After Subsidy)',
          headlineValue: fmtINR(netCost),
          items: [
            { label: 'PM Surya Ghar Subsidy', value: fmtINR(subsidy) },
            { label: 'Annual Bill Savings', value: fmtINR(annualSavings) },
            { label: 'Payback Period', value: `${paybackYrs.toFixed(1)} yrs` },
            { label: '25-Yr Net Profit', value: fmtINR(lifetimeSavings) },
          ],
        };
      }
      case 'protein-macro': {
        const bmr =
          10 * macWeight + 6.25 * macHeight - 5 * macAge + (macGender === 'male' ? 5 : -161);
        const tdee = bmr * macActivity;
        const goalOffset = macGoal === 'cut' ? -450 : macGoal === 'bulk' ? 350 : 0;
        const targetCal = Math.max(1200, Math.round(tdee + goalOffset));
        const proteinFactor = macGoal === 'cut' ? 2.0 : macGoal === 'bulk' ? 1.8 : 1.6;
        const proteinG = Math.round(macWeight * proteinFactor);
        const fatG = Math.round((targetCal * 0.25) / 9);
        const carbsG = Math.max(40, Math.round((targetCal - proteinG * 4 - fatG * 9) / 4));
        return {
          headlineLabel: 'Daily Calorie Target',
          headlineValue: `${targetCal.toLocaleString('en-IN')} kcal`,
          items: [
            { label: 'Daily Protein', value: `${proteinG} g` },
            { label: 'Complex Carbs', value: `${carbsG} g` },
            { label: 'Healthy Fats', value: `${fatG} g` },
            { label: 'Maintenance TDEE', value: `${Math.round(tdee).toLocaleString('en-IN')} kcal` },
          ],
        };
      }
    }
  }, [
    type,
    taxIncome,
    taxSalaried,
    taxNpsPct,
    cryptoBuy,
    cryptoSell,
    cryptoFee,
    freeGross,
    freeActualExp,
    freeOtherInc,
    hikeCurrCtc,
    hikePct,
    hikeVarPct,
    aiReqsDay,
    aiInTok,
    aiOutTok,
    aiCachePct,
    aiModel,
    ytLongViewsK,
    ytRpmInr,
    ytShortsK,
    ytSponsorInr,
    saasSeats,
    saasSeatCost,
    saasHoursWk,
    saasHrValue,
    ecomPrice,
    ecomCogs,
    ecomCommPct,
    ecomShip,
    ecomRtoPct,
    ecomAdCpa,
    itcSales,
    itcOutRate,
    itcPurchases,
    itcInRate,
    fireExpMo,
    fireAge,
    fireTargetAge,
    fireSwr,
    fireInf,
    fireCurrCorpus,
    fireMonthlySip,
    delaySip,
    delayTotalYrs,
    delayYrs,
    delayReturn,
    emiPrice,
    emiTenure,
    emiBankRate,
    emiProcFee,
    emiLostDisc,
    ccShopMo,
    ccShopPct,
    ccDinMo,
    ccDinPct,
    ccUpiMo,
    ccUpiPct,
    ccFee,
    evDailyKm,
    petrolPrice,
    petrolMileage,
    evTariff,
    evEff,
    evPremium,
    solarBillMo,
    solarTariff,
    solarKw,
    solarCostKw,
    macWeight,
    macHeight,
    macAge,
    macGender,
    macActivity,
    macGoal,
  ]);

  const seoContent: SEOContentData = useMemo(
    () => ({
      title: `${meta.title} | IndianBuy`,
      metaDescription: `${meta.description} Fast, free, privacy-safe 2026 calculator on IndianBuy.`,
      content: {
        heading: `How ${meta.title} Works in 2026`,
        body: `<p>${meta.description}</p><p>Formula used: <code>${meta.formula}</code>. All calculations execute locally in your browser without sending financial or personal inputs to external servers.</p>`,
        keyTakeaways: [
          `Updated for 2026 benchmarks and Indian consumer or business planning`,
          `Formula: ${meta.formula}`,
          `100% browser-based private computation with zero sign-up required`,
        ],
        faq: [
          {
            question: `Is the ${meta.shortTitle} calculator free and private?`,
            answer:
              'Yes. All calculations run directly inside your browser on IndianBuy with zero data saved or shared.',
          },
          {
            question: `What formula does ${meta.shortTitle} use?`,
            answer: `It computes results instantaneously using: ${meta.formula}.`,
          },
        ],
      },
    }),
    [meta]
  );

  const renderField = (
    label: string,
    value: number,
    onChange: (n: number) => void,
    min: number,
    max: number,
    step: number,
    unit: string
  ) => (
    <div className="bg-slate-50/90 p-2 rounded-lg border border-slate-200/70">
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-[11px] font-bold text-slate-700 truncate">{label}</span>
        <div className="flex items-center gap-1 shrink-0">
          {unit === '₹' && <span className="text-[11px] font-bold text-slate-500">₹</span>}
          <input
            type="number"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => onChange(Math.max(0, Number(e.target.value)))}
            className="w-24 text-right font-extrabold text-xs text-slate-900 bg-white border border-slate-300 rounded px-1.5 py-0.5 tabular-nums focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
          {unit && unit !== '₹' && (
            <span className="text-[10px] font-semibold text-slate-500">{unit}</span>
          )}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 accent-violet-600 cursor-pointer block"
      />
    </div>
  );

  const renderInputs = () => {
    switch (type) {
      case 'new-tax-regime-2026':
        return (
          <>
            {renderField('Annual Gross Salary / Income', taxIncome, setTaxIncome, 300000, 10000000, 25000, '₹')}
            <div className="flex items-center justify-between bg-slate-50 p-2 rounded-lg border border-slate-200/70">
              <span className="text-[11px] font-bold text-slate-700">Employment Type</span>
              <div className="inline-flex bg-white p-0.5 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setTaxSalaried(true)}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                    taxSalaried ? 'bg-violet-600 text-white' : 'text-slate-700'
                  }`}
                >
                  Salaried (₹75k Std)
                </button>
                <button
                  type="button"
                  onClick={() => setTaxSalaried(false)}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                    !taxSalaried ? 'bg-violet-600 text-white' : 'text-slate-700'
                  }`}
                >
                  Self-Employed
                </button>
              </div>
            </div>
            {taxSalaried &&
              renderField('Employer NPS 80CCD(2)', taxNpsPct, setTaxNpsPct, 0, 14, 1, '%')}
          </>
        );
      case 'crypto-tax-india':
        return (
          <>
            {renderField('Total Buy Cost (Acquisition)', cryptoBuy, setCryptoBuy, 1000, 10000000, 5000, '₹')}
            {renderField('Total Sell Value', cryptoSell, setCryptoSell, 1000, 20000000, 5000, '₹')}
            {renderField('Exchange / Gas Fees', cryptoFee, setCryptoFee, 0, 100000, 250, '₹')}
          </>
        );
      case 'freelancer-44ada-tax':
        return (
          <>
            {renderField('Annual Gross Receipts', freeGross, setFreeGross, 300000, 7500000, 25000, '₹')}
            {renderField('Actual Annual Expenses', freeActualExp, setFreeActualExp, 0, 3000000, 10000, '₹')}
            {renderField('Other Income (Interest/Dividends)', freeOtherInc, setFreeOtherInc, 0, 1000000, 5000, '₹')}
          </>
        );
      case 'salary-hike':
        return (
          <>
            {renderField('Current Annual CTC', hikeCurrCtc, setHikeCurrCtc, 200000, 10000000, 25000, '₹')}
            {renderField('Appraisal Hike Percentage', hikePct, setHikePct, 1, 100, 1, '%')}
            {renderField('Variable / Bonus Share', hikeVarPct, setHikeVarPct, 0, 40, 1, '%')}
          </>
        );
      case 'ai-token-cost':
        return (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200/70">
              <span className="text-[11px] font-bold text-slate-700">Model Pricing Tier</span>
              <div className="flex flex-wrap gap-1">
                {Object.entries(MODEL_RATES).map(([key, info]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAiModel(key)}
                    className={`px-2 py-1 rounded text-[10px] font-bold transition-colors ${
                      aiModel === key
                        ? 'bg-violet-600 text-white'
                        : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    {info.label}
                  </button>
                ))}
              </div>
            </div>
            {renderField('Daily API Requests', aiReqsDay, setAiReqsDay, 100, 100000, 100, 'req')}
            {renderField('Avg Input Tokens / Req', aiInTok, setAiInTok, 100, 32000, 100, 'tok')}
            {renderField('Avg Output Tokens / Req', aiOutTok, setAiOutTok, 50, 8000, 50, 'tok')}
            {renderField('Prompt Cache Hit Rate', aiCachePct, setAiCachePct, 0, 90, 5, '%')}
          </>
        );
      case 'youtube-earnings':
        return (
          <>
            {renderField('Monthly Long Views (in 1,000s)', ytLongViewsK, setYtLongViewsK, 10, 5000, 10, 'K')}
            {renderField('Long-Form RPM (per 1K views)', ytRpmInr, setYtRpmInr, 15, 500, 5, '₹')}
            {renderField('Monthly Shorts Views (in 1,000s)', ytShortsK, setYtShortsK, 0, 20000, 50, 'K')}
            {renderField('Monthly Sponsorship Revenue', ytSponsorInr, setYtSponsorInr, 0, 500000, 2500, '₹')}
          </>
        );
      case 'saas-roi':
        return (
          <>
            {renderField('Number of Team Seats', saasSeats, setSaasSeats, 1, 200, 1, 'users')}
            {renderField('Monthly Cost per Seat', saasSeatCost, setSaasSeatCost, 200, 10000, 100, '₹')}
            {renderField('Hours Saved per User / Week', saasHoursWk, setSaasHoursWk, 0.5, 20, 0.5, 'hrs')}
            {renderField('Avg Hourly Team Cost', saasHrValue, setSaasHrValue, 200, 5000, 50, '₹')}
          </>
        );
      case 'ecommerce-profit':
        return (
          <>
            {renderField('Selling Price (Incl. GST)', ecomPrice, setEcomPrice, 199, 25000, 50, '₹')}
            {renderField('Product Cost (COGS)', ecomCogs, setEcomCogs, 50, 15000, 20, '₹')}
            {renderField('Marketplace / Gateway Fee', ecomCommPct, setEcomCommPct, 2, 35, 0.5, '%')}
            {renderField('Shipping + Packaging', ecomShip, setEcomShip, 20, 500, 5, '₹')}
            {renderField('RTO / Return Rate', ecomRtoPct, setEcomRtoPct, 0, 40, 1, '%')}
            {renderField('Ad Cost per Purchase (CPA)', ecomAdCpa, setEcomAdCpa, 0, 3000, 10, '₹')}
          </>
        );
      case 'gst-itc':
        return (
          <>
            {renderField('Monthly Taxable Sales', itcSales, setItcSales, 10000, 50000000, 10000, '₹')}
            {renderField('Output GST Rate', itcOutRate, setItcOutRate, 5, 28, 1, '%')}
            {renderField('Taxable Business Purchases', itcPurchases, setItcPurchases, 0, 50000000, 10000, '₹')}
            {renderField('Input GST Rate (ITC)', itcInRate, setItcInRate, 5, 28, 1, '%')}
          </>
        );
      case 'fire-number':
        return (
          <>
            {renderField('Current Monthly Expenses', fireExpMo, setFireExpMo, 15000, 500000, 2500, '₹')}
            {renderField('Current Age', fireAge, setFireAge, 18, 60, 1, 'yrs')}
            {renderField('Target FIRE Age', fireTargetAge, setFireTargetAge, Math.min(70, fireAge + 1), 70, 1, 'yrs')}
            {renderField('Safe Withdrawal Rate (SWR)', fireSwr, setFireSwr, 2.5, 5.0, 0.25, '%')}
            {renderField('Current Invested Portfolio', fireCurrCorpus, setFireCurrCorpus, 0, 50000000, 100000, '₹')}
            {renderField('Monthly SIP Investment', fireMonthlySip, setFireMonthlySip, 2000, 500000, 2000, '₹')}
            {renderField('Expected Inflation Rate', fireInf, setFireInf, 3, 10, 0.5, '%')}
          </>
        );
      case 'sip-delay-cost':
        return (
          <>
            {renderField('Monthly SIP Amount', delaySip, setDelaySip, 1000, 500000, 1000, '₹')}
            {renderField('Total Investment Horizon', delayTotalYrs, setDelayTotalYrs, 5, 40, 1, 'yrs')}
            {renderField('Delay in Starting SIP', delayYrs, setDelayYrs, 1, Math.max(1, delayTotalYrs - 1), 1, 'yrs')}
            {renderField('Expected Annual Return', delayReturn, setDelayReturn, 6, 20, 0.5, '%')}
          </>
        );
      case 'no-cost-emi':
        return (
          <>
            {renderField('Product Price', emiPrice, setEmiPrice, 5000, 500000, 1000, '₹')}
            {renderField('EMI Tenure', emiTenure, setEmiTenure, 3, 24, 3, 'mo')}
            {renderField('Bank Interest Rate (p.a.)', emiBankRate, setEmiBankRate, 8, 24, 0.5, '%')}
            {renderField('Bank Processing Fee', emiProcFee, setEmiProcFee, 0, 2500, 50, '₹')}
            {renderField('Instant Discount Forgone', emiLostDisc, setEmiLostDisc, 0, 20000, 250, '₹')}
          </>
        );
      case 'credit-card-rewards':
        return (
          <>
            {renderField('Monthly Online Shopping', ccShopMo, setCcShopMo, 0, 200000, 1000, '₹')}
            {renderField('Shopping Reward Rate', ccShopPct, setCcShopPct, 0.5, 15, 0.5, '%')}
            {renderField('Monthly Travel & Dining', ccDinMo, setCcDinMo, 0, 200000, 1000, '₹')}
            {renderField('Travel / Dining Reward Rate', ccDinPct, setCcDinPct, 0.5, 15, 0.5, '%')}
            {renderField('Monthly UPI & Bills', ccUpiMo, setCcUpiMo, 0, 100000, 1000, '₹')}
            {renderField('UPI / Bill Reward Rate', ccUpiPct, setCcUpiPct, 0.25, 5, 0.25, '%')}
            {renderField('Annual Renewal Fee', ccFee, setCcFee, 0, 15000, 250, '₹')}
          </>
        );
      case 'ev-vs-petrol':
        return (
          <>
            {renderField('Daily Driving Distance', evDailyKm, setEvDailyKm, 5, 250, 5, 'km')}
            {renderField('Petrol Price per Litre', petrolPrice, setPetrolPrice, 80, 130, 1, '₹')}
            {renderField('Petrol Car Mileage', petrolMileage, setPetrolMileage, 8, 35, 0.5, 'km/l')}
            {renderField('Home Electricity Tariff', evTariff, setEvTariff, 4, 15, 0.5, '₹/u')}
            {renderField('EV Efficiency', evEff, setEvEff, 4, 12, 0.5, 'km/u')}
            {renderField('Upfront EV Price Premium', evPremium, setEvPremium, 0, 1000000, 25000, '₹')}
          </>
        );
      case 'solar-rooftop-roi':
        return (
          <>
            {renderField('Monthly Electricity Bill', solarBillMo, setSolarBillMo, 1000, 50000, 250, '₹')}
            {renderField('Electricity Tariff', solarTariff, setSolarTariff, 4, 15, 0.5, '₹/u')}
            {renderField('Rooftop System Capacity', solarKw, setSolarKw, 1, 10, 1, 'kW')}
            {renderField('Installation Cost per kW', solarCostKw, setSolarCostKw, 40000, 85000, 1000, '₹')}
          </>
        );
      case 'protein-macro':
        return (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200/70">
              <div className="inline-flex bg-white p-0.5 rounded-lg border border-slate-200">
                {(['male', 'female'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setMacGender(g)}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold capitalize ${
                      macGender === g ? 'bg-violet-600 text-white' : 'text-slate-700'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <div className="inline-flex bg-white p-0.5 rounded-lg border border-slate-200">
                {[
                  { id: 'cut' as const, label: 'Fat Loss' },
                  { id: 'maintain' as const, label: 'Maintain' },
                  { id: 'bulk' as const, label: 'Muscle Gain' },
                ].map((goal) => (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => setMacGoal(goal.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                      macGoal === goal.id ? 'bg-emerald-600 text-white' : 'text-slate-700'
                    }`}
                  >
                    {goal.label}
                  </button>
                ))}
              </div>
            </div>
            {renderField('Body Weight', macWeight, setMacWeight, 35, 160, 1, 'kg')}
            {renderField('Height', macHeight, setMacHeight, 130, 215, 1, 'cm')}
            {renderField('Age', macAge, setMacAge, 16, 80, 1, 'yrs')}
            {renderField('Activity Multiplier (1.2–1.9)', macActivity, setMacActivity, 1.2, 1.9, 0.05, 'x')}
          </>
        );
    }
  };

  return (
    <CalculatorLayout
      title={meta.title}
      description={meta.description}
      seoContent={seoContent}
      onReset={handleReset}
    >
      {/* Quick 2026 Trending Tool Switcher */}
      <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide pb-2.5 mb-2.5 border-b border-slate-100">
        {(Object.values(TRENDING_META) as TrendingCalcMeta[]).map((item) => (
          <Link
            key={item.type}
            to={`/calculator/${item.slug}`}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors ${
              item.type === type
                ? 'bg-violet-600 text-white shadow-2xs'
                : 'bg-slate-50 text-slate-700 hover:bg-violet-50 border border-slate-200/80'
            }`}
          >
            {item.shortTitle}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-2">{renderInputs()}</div>

        <div className="lg:col-span-5 bg-[#090D1A] text-white rounded-xl p-3.5 space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-white/10 text-emerald-300 flex items-center justify-center shrink-0">
              <Icon size={15} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-emerald-300 uppercase tracking-wider truncate">
                {result.headlineLabel}
              </p>
              <p className="text-xl sm:text-2xl font-extrabold text-white mt-0.5 tabular-nums truncate">
                {result.headlineValue}
              </p>
            </div>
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

          <div
            className="bg-white/5 border border-white/10 rounded-lg p-2 text-[10px] text-slate-300 font-mono truncate"
            title={meta.formula}
          >
            <span className="text-violet-300 font-sans font-bold uppercase tracking-wider mr-1">
              Formula:
            </span>
            {meta.formula}
          </div>

          <Link
            to="/products?tab=finance"
            className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Calculator size={13} /> Explore 2026 Deals &amp; Cards
          </Link>
        </div>
      </div>
    </CalculatorLayout>
  );
};

export default Trending2026Calculators;
