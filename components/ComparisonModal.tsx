import React from 'react';
import { Link } from 'react-router-dom';
import { X, Check, Star, ExternalLink, ArrowRight } from 'lucide-react';
import { Product } from '../types';
import ProductVisual from './ProductVisual';
import { COMPARE_STORAGE_KEY } from '../config/brand';
import { getProductCtaLabel } from '../utils/cta';
import { getProductDisplaySubtitle } from '../data/faqs';

interface ComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
}

const ComparisonModal: React.FC<ComparisonModalProps> = ({ isOpen, onClose, products }) => {
  if (!isOpen) return null;

  const handleOpenComparePage = () => {
    try {
      sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage failure
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#090D1A]/75 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col border border-slate-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-[#090D1A] text-white">
          <div>
            <h2 className="text-xl font-extrabold">Compare Products Side-by-Side</h2>
            <p className="text-xs text-slate-300">Comparing {products.length} selected items</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/compare"
              state={{ products }}
              onClick={handleOpenComparePage}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-colors"
            >
              Full Compare Page <ArrowRight size={13} />
            </Link>
            <button
              onClick={onClose}
              aria-label="Close comparison"
              className="p-2 hover:bg-white/10 rounded-xl transition-colors text-slate-300 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Comparison Table Container */}
        <div className="overflow-x-auto flex-1 p-5 sm:p-6">
          <div className="min-w-[760px]">
            <div
              className="grid gap-5"
              style={{ gridTemplateColumns: `150px repeat(${products.length}, 1fr)` }}
            >
              {/* Row: Header / Image */}
              <div className="font-bold text-slate-400 text-xs uppercase tracking-wider pt-8">
                Product
              </div>
              {products.map((product) => (
                <div key={product.id} className="text-center">
                  <div className="mb-3 rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs">
                    <ProductVisual
                      product={product}
                      variant="compact"
                      topRight={
                        <span className="bg-white/95 px-2 py-0.5 rounded-full text-[10px] font-bold shadow text-slate-800 uppercase">
                          {product.type.replace('_', ' ')}
                        </span>
                      }
                    />
                  </div>
                  <Link
                    to={`/product/${product.slug}`}
                    state={{ product }}
                    onClick={onClose}
                    className="font-extrabold text-sm sm:text-base text-slate-900 hover:text-violet-600 leading-snug mb-1 line-clamp-2 block"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs text-slate-500 font-medium">{getProductDisplaySubtitle(product)}</p>
                </div>
              ))}

              {/* Row: Rating */}
              <div className="font-bold text-slate-900 text-sm py-3.5 border-t border-slate-100">
                Rating
              </div>
              {products.map((product) => (
                <div key={product.id} className="py-3.5 border-t border-slate-100 flex justify-center">
                  <div className="inline-flex items-center bg-amber-50 text-amber-800 px-3 py-1 rounded-full text-xs font-bold border border-amber-200">
                    {product.rating} <Star size={13} fill="currentColor" className="ml-1 text-amber-500" />
                  </div>
                </div>
              ))}

              {/* Row: Key Metrics */}
              <div className="font-bold text-slate-900 text-sm py-3.5 border-t border-slate-100">
                Highlights
              </div>
              {products.map((product) => (
                <div
                  key={product.id}
                  className="py-3.5 border-t border-slate-100 flex flex-col items-center gap-2"
                >
                  {product.stat1Label && (
                    <div className="text-center w-full bg-slate-50 rounded-xl p-2 border border-slate-100">
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                        {product.stat1Label}
                      </p>
                      <p className="text-xs sm:text-sm font-extrabold text-slate-900">
                        {product.stat1Value}
                      </p>
                    </div>
                  )}
                  {product.stat2Label && (
                    <div className="text-center w-full bg-slate-50 rounded-xl p-2 border border-slate-100">
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                        {product.stat2Label}
                      </p>
                      <p className="text-xs sm:text-sm font-extrabold text-emerald-700">
                        {product.stat2Value}
                      </p>
                    </div>
                  )}
                </div>
              ))}

              {/* Row: Features */}
              <div className="font-bold text-slate-900 text-sm py-3.5 border-t border-slate-100">
                Key Features
              </div>
              {products.map((product) => (
                <div key={product.id} className="py-3.5 border-t border-slate-100">
                  <ul className="space-y-2.5">
                    {product.features.map((feature, idx) => (
                      <li key={idx} className="text-xs sm:text-sm text-slate-600 flex items-start text-left">
                        <Check size={15} className="text-emerald-600 mr-2 flex-shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              {/* Row: Action */}
              <div className="pt-4" />
              {products.map((product) => (
                <div key={product.id} className="pt-4 flex justify-center gap-2">
                  <a
                    href={product.applyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white text-center text-xs sm:text-sm font-bold rounded-xl transition-all shadow-md whitespace-nowrap inline-flex items-center justify-center gap-1.5"
                  >
                    {getProductCtaLabel(product)} <ExternalLink size={14} />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComparisonModal;
