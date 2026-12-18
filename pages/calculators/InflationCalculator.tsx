import React, { useState, useMemo } from 'react';
import CalculatorLayout from '../../components/CalculatorLayout';
import { getCalculatorContent } from '../../data/content';
import { TrendingUp, ArrowRight } from 'lucide-react';

const InflationCalculator = () => {
  const [amount, setAmount] = useState(100000);
  const [inflation, setInflation] = useState(6);
  const [years, setYears] = useState(10);

  const futureValue = useMemo(() => {
    return Math.round(amount * Math.pow((1 + inflation / 100), years));
  }, [amount, inflation, years]);

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <CalculatorLayout 
        title="Inflation Calculator" 
        description="Calculate the future cost of your current expenses."
        seoContent={getCalculatorContent('inflation-calculator')}
    >
        <div className="max-w-3xl mx-auto">
            <div className="bg-orange-50 px-3.5 py-2.5 rounded-xl border border-orange-200 mb-4 flex items-center gap-2.5">
                <TrendingUp className="text-orange-500 flex-shrink-0" size={16} />
                <p className="text-orange-900 text-xs">
                    Expense of <strong>{formatCurrency(amount)}</strong> today will need <strong>{formatCurrency(futureValue)}</strong> after {years} years at {inflation}% inflation.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-center">
                <div className="space-y-3">
                     <div>
                        <div className="flex justify-between mb-1 items-center">
                            <label className="text-xs sm:text-sm font-semibold text-gray-700">Current Cost</label>
                            <div className="relative">
                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                                <input 
                                    type="number" 
                                    value={amount} 
                                    onChange={(e) => setAmount(Number(e.target.value))}
                                    className="w-28 pl-6 pr-2.5 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-orange-50"
                                />
                            </div>
                        </div>
                        <input type="range" min="10000" max="1000000" step="5000" value={amount} onChange={e => setAmount(Number(e.target.value))} className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500" />
                    </div>
                    <div>
                        <div className="flex justify-between mb-1 items-center">
                            <label className="text-xs sm:text-sm font-semibold text-gray-700">Inflation Rate (%)</label>
                            <div className="relative">
                                <input 
                                    type="number" 
                                    value={inflation} 
                                    step="0.5"
                                    onChange={(e) => setInflation(Number(e.target.value))}
                                    className="w-20 pl-2.5 pr-6 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-orange-50"
                                />
                                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">%</span>
                            </div>
                        </div>
                        <input type="range" min="1" max="15" step="0.5" value={inflation} onChange={e => setInflation(Number(e.target.value))} className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500" />
                    </div>
                    <div>
                        <div className="flex justify-between mb-1 items-center">
                            <label className="text-xs sm:text-sm font-semibold text-gray-700">Time Period</label>
                            <div className="relative">
                                <input 
                                    type="number" 
                                    value={years} 
                                    onChange={(e) => setYears(Number(e.target.value))}
                                    className="w-20 pl-2.5 pr-7 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-orange-50"
                                />
                                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">Yr</span>
                            </div>
                        </div>
                        <input type="range" min="1" max="50" step="1" value={years} onChange={e => setYears(Number(e.target.value))} className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500" />
                    </div>
                </div>

                <div className="text-center space-y-2 bg-slate-50 border border-slate-200/80 rounded-xl p-4 sm:p-5">
                    <div className="text-gray-500 text-xs font-medium">Future Value will be</div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 tabular-nums">{formatCurrency(futureValue)}</div>
                    <div className="inline-flex items-center gap-1.5 text-xs text-rose-600 font-semibold bg-rose-50 px-2.5 py-1 rounded-full">
                        <TrendingUp size={13} /> Increase of {amount > 0 ? Math.round(((futureValue - amount) / amount) * 100) : 0}%
                    </div>
                </div>
            </div>
        </div>
    </CalculatorLayout>
  );
};

export default InflationCalculator;