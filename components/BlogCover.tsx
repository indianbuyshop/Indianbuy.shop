import React, { useState, useEffect } from 'react';
import {
  Bot,
  BookOpen,
  CreditCard,
  Landmark,
  LineChart,
  PiggyBank,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { BlogPost } from '../types';

const CATEGORY_STYLES: Record<
  string,
  {
    bg: string;
    glow: string;
    accentText: string;
    Icon: React.ComponentType<{ size?: number; className?: string }>;
  }
> = {
  'Credit Cards': {
    bg: 'from-indigo-950 via-violet-900 to-slate-900',
    glow: 'bg-violet-400/20',
    accentText: 'text-violet-200',
    Icon: CreditCard,
  },
  Loans: {
    bg: 'from-slate-950 via-blue-950 to-indigo-950',
    glow: 'bg-blue-400/20',
    accentText: 'text-sky-200',
    Icon: Landmark,
  },
  Investments: {
    bg: 'from-emerald-950 via-teal-900 to-slate-900',
    glow: 'bg-emerald-400/20',
    accentText: 'text-emerald-200',
    Icon: TrendingUp,
  },
  'Demat Accounts': {
    bg: 'from-amber-950 via-slate-900 to-indigo-950',
    glow: 'bg-amber-400/20',
    accentText: 'text-amber-200',
    Icon: LineChart,
  },
  'Mutual Funds': {
    bg: 'from-teal-950 via-emerald-900 to-slate-950',
    glow: 'bg-teal-400/20',
    accentText: 'text-teal-200',
    Icon: TrendingUp,
  },
  'Personal Finance': {
    bg: 'from-slate-900 via-violet-950 to-slate-950',
    glow: 'bg-violet-400/20',
    accentText: 'text-violet-200',
    Icon: Wallet,
  },
  'Saving Money': {
    bg: 'from-emerald-950 via-slate-900 to-cyan-950',
    glow: 'bg-cyan-400/20',
    accentText: 'text-cyan-200',
    Icon: PiggyBank,
  },
  'AI Tools': {
    bg: 'from-violet-950 via-fuchsia-950 to-slate-950',
    glow: 'bg-fuchsia-400/20',
    accentText: 'text-fuchsia-200',
    Icon: Bot,
  },
  'Software Reviews': {
    bg: 'from-slate-900 via-indigo-950 to-slate-950',
    glow: 'bg-indigo-400/20',
    accentText: 'text-indigo-200',
    Icon: Sparkles,
  },
  'Shopping Guides': {
    bg: 'from-rose-950 via-slate-900 to-indigo-950',
    glow: 'bg-rose-400/20',
    accentText: 'text-rose-200',
    Icon: ShoppingBag,
  },
};

interface BlogCoverProps {
  post: BlogPost;
  variant?: 'card' | 'hero' | 'thumb';
  className?: string;
}

const BlogCover: React.FC<BlogCoverProps> = ({ post, variant = 'card', className = '' }) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [post.image]);

  const style = CATEGORY_STYLES[post.category] || {
    bg: 'from-slate-900 via-violet-950 to-slate-950',
    glow: 'bg-violet-400/20',
    accentText: 'text-violet-200',
    Icon: BookOpen,
  };
  const Icon = style.Icon;
  const hasImage = Boolean(post.image && post.image.trim().length > 0 && !imgError);

  if (hasImage) {
    return (
      <img
        src={post.image}
        alt={post.title}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  if (variant === 'thumb') {
    return (
      <div
        className={`relative w-full h-full bg-gradient-to-br ${style.bg} overflow-hidden flex items-center justify-center text-white select-none ${className}`}
      >
        <Icon size={22} />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full bg-gradient-to-br ${style.bg} overflow-hidden flex flex-col justify-between p-4 sm:p-5 select-none ${className}`}
    >
      <div
        aria-hidden="true"
        className={`absolute -top-12 -right-12 w-40 h-40 rounded-full blur-3xl ${style.glow} pointer-events-none`}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full blur-3xl bg-white/10 pointer-events-none"
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className={`text-[11px] font-bold uppercase tracking-wider ${style.accentText}`}>
          IndianBuy Guide
        </span>
        <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-white shrink-0">
          <Icon size={16} />
        </div>
      </div>

      {variant === 'card' && (
        <div className="relative z-10 space-y-1">
          <p className="text-xs font-semibold text-white/75 truncate">
            {post.relatedToolName || post.category}
          </p>
          <p className="text-sm font-extrabold text-white leading-snug line-clamp-2">
            {post.title}
          </p>
        </div>
      )}
    </div>
  );
};

export default BlogCover;
