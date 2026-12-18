import React, { useState } from 'react';
import CalculatorLayout from '../../components/CalculatorLayout';
import { getCalculatorContent } from '../../data/content';
import { ArrowUpRight } from 'lucide-react';

const ROICalculator = () => {
  const [invested, setInvested] = useState(50000);
  const [returned, setReturned] = useState(75000);
  const [period, setPeriod] = useState(1);

  const safeInvested = Math.max(0, Number(invested) || 0);
  const safeReturned = Math.max(0, Number(returned) || 0);
  const safePeriod = Math.max(0, Number(period) || 0);
  const gain = safeReturned - safeInvested;
  const roi = safeInvested > 0 ? (gain / safeInvested) * 100 : 0;
  const rawAnnualized =
    safeInvested > 0 && safePeriod > 0
      ? (Math.pow(safeReturned / safeInvested, 1 / safePeriod) - 1) * 100
      : 0;
  const annualizedRoi = Number.isFinite(rawAnnualized) ? rawAnnualized : 0;

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <CalculatorLayout 
      title="ROI Calculator" 
      description="Calculate Return on Investment (ROI) and annualized gains."
      seoContent={getCalculatorContent('roi-calculator')}
    >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-center">
            <div className="space-y-3">
                <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1 block">Amount Invested</label>
                    <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                        <input 
                            type="number" 
                            value={invested} 
                            onChange={(e) => setInvested(Number(e.target.value))}
                            className="w-full pl-6 pr-3 py-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 text-sm font-bold text-gray-800 bg-gray-50"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                      <label className="text-xs font-semibold text-gray-700 mb-1 block">Amount Returned</label>
                      <div className="relative">
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                          <input 
                              type="number" 
                              value={returned} 
                              onChange={(e) => setReturned(Number(e.target.value))}
                              className="w-full pl-6 pr-2 py-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 text-sm font-bold text-gray-800 bg-gray-50"
                          />
                      </div>
                  </div>

                  <div>
                      <label className="text-xs font-semibold text-gray-700 mb-1 block">Period (Years)</label>
                      <input 
                          type="number" 
                          value={period} 
                          onChange={(e) => setPeriod(Number(e.target.value))}
                          className="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 text-sm font-bold text-gray-800 bg-gray-50"
                      />
                  </div>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-1 gap-2.5 sm:gap-3">
                <div className="bg-violet-50 p-4 rounded-xl border border-violet-100 text-center">
                    <p className="text-violet-900 text-xs font-medium mb-0.5">Total ROI</p>
                    <div className="text-2xl sm:text-3xl font-extrabold text-violet-700 flex items-center justify-center gap-1 tabular-nums">
                        {roi.toFixed(2)}% <ArrowUpRight size={20} />
                    </div>
                    <p className="text-violet-600 text-xs mt-1">Net Profit: {formatCurrency(gain)}</p>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-gray-200 text-center shadow-2xs flex flex-col justify-center">
                    <p className="text-gray-500 text-xs font-medium mb-0.5">Annualized Return</p>
                    <p className="text-xl sm:text-2xl font-bold text-gray-800 tabular-nums">{annualizedRoi.toFixed(2)}%</p>
                </div>
            </div>
        </div>
    </CalculatorLayout>
  );
};

export default ROICalculator;