import { LucideIcon } from 'lucide-react';

export interface CalculatorRoute {
  id: string;
  title: string;
  category: 'loan' | 'investment' | 'tax' | 'personal' | 'banking';
  path: string;
  icon: LucideIcon;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  provider: string;
  type:
    | 'credit_card'
    | 'loan'
    | 'investment'
    | 'insurance'
    | 'banking'
    | 'demat'
    | 'shopping'
    | 'travel'
    | 'electronics'
    | 'fashion'
    | 'food'
    | 'health'
    | 'services'
    | 'software'
    | 'other';
  image: string;
  features: string[];
  rating: number;
  applyLink: string;
  tag?: string;
  stat1Label?: string;
  stat1Value?: string;
  stat2Label?: string;
  stat2Value?: string;
  description?: string;
  buttonLabel?: string;
  slug: string;
  // Live affiliate catalog metadata
  source?: 'cuelinks_campaign' | 'cuelinks_offer';
  cuelinksId?: number;
  domain?: string;
  originalUrl?: string;
  categoryIds?: number[];
  categoryNames?: string[];
  countries?: string[];
  cookieDuration?: string;
  reportingType?: string;
  couponCode?: string;
  endDate?: string;
  conversionSteps?: { step: string; detail: string }[];
  importantNotes?: string[];
}

export interface SEOContentData {
  title: string;
  metaDescription: string;
  content: {
    heading: string;
    body: string;
    keyTakeaways: string[];
    faq: { question: string; answer: string }[];
  };
}

export type BlogCategory =
  | 'Credit Cards'
  | 'Loans'
  | 'Investments'
  | 'Demat Accounts'
  | 'Mutual Funds'
  | 'Personal Finance'
  | 'Saving Money'
  | 'AI Tools'
  | 'Software Reviews'
  | 'Shopping Guides'
  | 'Tax'
  | 'General';

export interface BlogSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content?: string;
  sections?: BlogSection[];
  category: BlogCategory;
  author: string;
  date: string;
  image: string;
  readTime: string;
  relatedToolLink?: string;
  relatedToolName?: string;
  relatedProductLink?: string;
  relatedProductLabel?: string;
}