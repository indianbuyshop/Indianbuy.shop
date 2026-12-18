import {
  Calculator,
  TrendingUp,
  Percent,
  Wallet,
  Landmark,
  BarChart3,
  LineChart,
  Activity,
  HeartPulse,
  Scale,
  Baby,
  Timer,
  Calendar,
  Clock,
  GraduationCap,
  Key,
  ArrowRightLeft,
  ShoppingBag,
  Tag,
  Receipt,
  CreditCard,
  Globe,
  Users,
  ShieldCheck,
  Briefcase,
  Coins,
  Fuel,
  Building2,
  Bot,
  Sun,
  Zap,
  Video,
  Flame,
  Dumbbell,
  Laptop,
  Package,
} from 'lucide-react';
import { CALCULATOR_REGISTRY, CalculatorRegistryEntry } from './calculatorRegistry';

export interface Tool {
  id: string;
  name: string;
  description: string;
  icon: any;
  category: string;
  link: string;
}

function pickIcon(entry: CalculatorRegistryEntry) {
  if (entry.slug.includes('ai-token')) return Bot;
  if (entry.slug.includes('youtube')) return Video;
  if (entry.slug.includes('solar')) return Sun;
  if (entry.slug.includes('ev-vs')) return Zap;
  if (entry.slug.includes('fire')) return Flame;
  if (entry.slug.includes('protein')) return Dumbbell;
  if (entry.slug.includes('freelancer')) return Laptop;
  if (entry.slug.includes('ecommerce')) return Package;
  if (entry.slug.includes('emi') || entry.slug.includes('loan')) return Landmark;
  if (entry.slug.includes('sip') || entry.slug.includes('cagr') || entry.slug.includes('lumpsum') || entry.slug.includes('saas-roi'))
    return TrendingUp;
  if (entry.slug.includes('tax') || entry.slug.includes('tds') || entry.slug.includes('hra') || entry.slug.includes('gst'))
    return Receipt;
  if (entry.slug.includes('salary') || entry.slug.includes('cashback')) return Wallet;
  if (entry.slug.includes('credit-card')) return CreditCard;
  if (entry.slug.includes('forex')) return Globe;
  if (entry.slug.includes('split-bill')) return Users;
  if (entry.slug.includes('gratuity')) return ShieldCheck;
  if (entry.slug.includes('gold') || entry.slug.includes('crypto')) return Coins;
  if (entry.slug.includes('fuel')) return Fuel;
  if (entry.slug.includes('stamp-duty') || entry.slug.includes('rent-vs-buy')) return Building2;
  if (entry.slug.includes('discount') || entry.slug.includes('unit-price')) return Tag;
  if (entry.slug.includes('brokerage') || entry.slug.includes('margin') || entry.slug.includes('profit'))
    return Briefcase;
  if (entry.slug.includes('bmi') || entry.slug.includes('bmr')) return Activity;
  if (entry.slug.includes('calorie')) return HeartPulse;
  if (entry.slug.includes('age') || entry.slug.includes('date')) return Calendar;
  if (entry.slug.includes('password')) return Key;
  if (entry.slug.includes('conversion')) return ArrowRightLeft;
  if (entry.slug.includes('interest') || entry.slug.includes('percentage') || entry.slug.includes('markup'))
    return Percent;
  return Calculator;
}

export const tools: Tool[] = [
  ...CALCULATOR_REGISTRY.map((entry) => ({
    id: entry.slug,
    name: entry.name,
    description: entry.description,
    icon: pickIcon(entry),
    category: entry.category,
    link: `/calculator/${entry.slug}`,
  })),
  {
    id: 'math-calculator',
    name: 'Scientific Math Calculator',
    description: 'Perform arithmetic, trigonometry, logs, and percentages cleanly.',
    icon: Calculator,
    category: 'Business & Other',
    link: '/calculator/math-calculator',
  },
  {
    id: 'body-fat-calculator',
    name: 'Body Fat Calculator',
    description: 'Estimate body fat percentage using Navy anthropometric ratios.',
    icon: Scale,
    category: 'Health & Utility',
    link: '/calculator/body-fat-calculator',
  },
  {
    id: 'ideal-weight-calculator',
    name: 'Ideal Weight Calculator',
    description: 'Estimate healthy weight range based on height and frame.',
    icon: Scale,
    category: 'Health & Utility',
    link: '/calculator/ideal-weight-calculator',
  },
  {
    id: 'pace-calculator',
    name: 'Running Pace Calculator',
    description: 'Calculate pace per kilometer/mile and speed in km/h.',
    icon: Timer,
    category: 'Health & Utility',
    link: '/calculator/pace-calculator',
  },
  {
    id: 'pregnancy-calculator',
    name: 'Pregnancy Due Date Calculator',
    description: 'Track pregnancy milestones and estimated delivery week.',
    icon: Baby,
    category: 'Health & Utility',
    link: '/calculator/pregnancy-calculator',
  },
  {
    id: 'time-calculator',
    name: 'Time & Hours Calculator',
    description: 'Calculate duration between timestamps or add/subtract hours.',
    icon: Clock,
    category: 'Health & Utility',
    link: '/calculator/time-calculator',
  },
  {
    id: 'gpa-calculator',
    name: 'GPA & Grade Calculator',
    description: 'Compute cumulative GPA or target final exam grade.',
    icon: GraduationCap,
    category: 'Health & Utility',
    link: '/calculator/gpa-calculator',
  },
  {
    id: 'roi-shopping-helper',
    name: 'Break-Even & Margin Analyzer',
    description: 'Evaluate unit profitability and break-even sales targets.',
    icon: BarChart3,
    category: 'Business & Other',
    link: '/calculator/break-even-calculator',
  },
  {
    id: 'step-up-wealth',
    name: 'Amortization & Schedule Viewer',
    description: 'View principal vs interest amortization across loan tenure.',
    icon: LineChart,
    category: 'Loans',
    link: '/calculator/amortization-calculator',
  },
  {
    id: 'shopping-unit-helper',
    name: 'Shopping Savings Suite',
    description: 'Compare pack sizes, cashback caps, and net GST billing totals.',
    icon: ShoppingBag,
    category: 'Shopping & Savings',
    link: '/calculator/discount-gst-calculator',
  },
];
