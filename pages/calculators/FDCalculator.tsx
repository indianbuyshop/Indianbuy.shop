import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import CalculatorLayout from '../../components/CalculatorLayout';
import { getCalculatorContent } from '../../data/content';

const FDCalculator = () => {
  const [investment, setInvestment] = useState(100000);
  const [rate, setRate] = useState(7.5);
  const [years, setYears] = useState(5);

  const { totalInterest, maturityAmount } = useMemo(() => {
    // Formula for FD (Quarterly compounding usually)
    // A = P * (1 + r/400)^(4*n)
    const n = 4; // Quarterly
    const r = rate;
    const t = years;
    
    const amount = investment * Math.pow((1 + r/(100*n)), (n*t));
    
    return {
        maturityAmount: Math.round(amount),
        totalInterest: Math.round(amount - investment)
    };
  }, [investment, rate, years]);

  const chartData = [
    { name: 'Invested', value: investment },
    { name: 'Interest', value: totalInterest },
    { name: 'Total', value: maturityAmount }
  ];

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <CalculatorLayout 
        title="Fixed Deposit Calculator" 
        description="Calculate returns on your Fixed Deposits with quarterly compounding."
        seoContent={getCalculatorContent('fd-calculator')}
    >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-center">
            <div className="space-y-3 sm:space-y-4">
                 <div>
                    <div className="flex justify-between mb-1 items-center">
                        <label className="text-xs sm:text-sm font-semibold text-gray-700">Total Investment</label>
                        <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                            <input 
                                type="number" 
                                value={investment} 
                                onChange={(e) => setInvestment(Number(e.target.value))}
                                className="w-28 sm:w-32 pl-6 pr-2.5 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-gray-50"
                            />
                        </div>
                    </div>
                    <input type="range" min="10000" max="10000000" step="10000" value={investment} onChange={e => setInvestment(Number(e.target.value))} className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600" />
                </div>
                <div>
                    <div className="flex justify-between mb-1 items-center">
                        <label className="text-xs sm:text-sm font-semibold text-gray-700">Interest Rate (% p.a)</label>
                        <div className="relative">
                            <input 
                                type="number" 
                                value={rate} 
                                step="0.1"
                                onChange={(e) => setRate(Number(e.target.value))}
                                className="w-20 sm:w-24 pl-2.5 pr-6 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-gray-50"
                            />
                            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">%</span>
                        </div>
                    </div>
                    <input type="range" min="4" max="15" step="0.1" value={rate} onChange={e => setRate(Number(e.target.value))} className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600" />
                </div>
                <div>
                    <div className="flex justify-between mb-1 items-center">
                        <label className="text-xs sm:text-sm font-semibold text-gray-700">Duration</label>
                         <div className="relative">
                            <input 
                                type="number" 
                                value={years} 
                                onChange={(e) => setYears(Number(e.target.value))}
                                className="w-20 sm:w-24 pl-2.5 pr-7 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-gray-50"
                            />
                            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">Yr</span>
                        </div>
                    </div>
                    <input type="range" min="1" max="25" step="1" value={years} onChange={e => setYears(Number(e.target.value))} className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600" />
                </div>
            </div>

            <div className="flex flex-col justify-center">
                <div className="h-40 sm:h-44 w-full">
                     <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} layout="vertical">
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" width={68} tick={{ fontSize: 11 }} />
                            <Tooltip formatter={(value:number) => formatCurrency(value)} cursor={{fill: 'transparent'}} />
                            <Bar dataKey="value" barSize={22} radius={[0, 4, 4, 0]}>
                                <Cell fill="#94a3b8" />
                                <Cell fill="#10b981" />
                                <Cell fill="#7c3aed" />
                            </Bar>
                        </BarChart>
                     </ResponsiveContainer>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                    <div className="bg-slate-50 border border-slate-200/80 p-2.5 rounded-xl text-center">
                        <p className="text-gray-500 text-[10px] uppercase font-bold">Total Interest</p>
                        <p className="text-base sm:text-lg font-bold text-emerald-600 tabular-nums">{formatCurrency(totalInterest)}</p>
                    </div>
                    <div className="bg-violet-50 border border-violet-200/80 p-2.5 rounded-xl text-center">
                        <p className="text-violet-700 text-[10px] uppercase font-bold">Maturity Value</p>
                        <p className="text-base sm:text-lg font-bold text-violet-700 tabular-nums">{formatCurrency(maturityAmount)}</p>
                    </div>
                </div>
            </div>
        </div>
    </CalculatorLayout>
  );
};

export default FDCalculator;