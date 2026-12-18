import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FaqItem } from '../data/faqs';

interface FaqAccordionProps {
  items: FaqItem[];
  /** Number of items expanded initially (default: 1) */
  defaultOpenCount?: number;
  /** Keep all cards visible and clean on white or tinted backgrounds */
  surface?: 'white' | 'subtle';
  idPrefix?: string;
}

const FaqAccordion: React.FC<FaqAccordionProps> = ({
  items,
  defaultOpenCount = 1,
  surface = 'subtle',
  idPrefix = 'faq',
}) => {
  const [openIds, setOpenIds] = useState<string[]>(() =>
    items.slice(0, defaultOpenCount).map((item) => item.id)
  );

  const toggle = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  if (items.length === 0) return null;

  const cardBase =
    surface === 'white'
      ? 'bg-white border border-slate-200/80 shadow-xs'
      : 'bg-slate-50 border border-slate-200/70';

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        const panelId = `${idPrefix}-panel-${item.id}`;
        const buttonId = `${idPrefix}-btn-${item.id}`;

        return (
          <div
            key={item.id}
            className={`${cardBase} rounded-2xl overflow-hidden transition-colors ${
              isOpen ? 'border-violet-200' : 'hover:border-slate-300'
            }`}
          >
            <h3 className="m-0">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="w-full text-left px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-3 cursor-pointer"
              >
                <span className="text-sm sm:text-[15px] font-bold text-slate-950 leading-snug">
                  {item.question}
                </span>
                <ChevronDown
                  size={17}
                  className={`text-slate-500 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-violet-600' : ''
                  }`}
                />
              </button>
            </h3>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="px-4 sm:px-5 pb-4 text-xs sm:text-sm text-slate-700 leading-relaxed"
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default FaqAccordion;
