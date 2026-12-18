import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import CalculatorLayout from '../../components/CalculatorLayout';
import { getCalculatorContent } from '../../data/content';

interface SIPCalculatorProps {
  variant?: 'normal' | 'step-up';
}

const SIPCalculator: React.FC<SIPCalculatorProps> = ({ variant = 'normal' }) => {
  const [monthlyInvest, setMonthlyInvest] = useState(5000);
  const [returnRate, setReturnRate] = useState(12);
  const [years, setYears] = useState(10);
  const [stepUp, setStepUp] = useState(10); // Percentage increase annually

  const isStepUp = variant === 'step-up';
  const contentKey = isStepUp ? 'step-up-sip-calculator' : 'sip-calculator';

  const { totalInvested, estimatedReturns, totalValue, graphData } = useMemo(() => {
    let currentInvest = monthlyInvest;
    let currentCorpus = 0;
    let totalInv = 0;
    
    const monthlyRate = returnRate / 100 / 12;
    const data = [];

    for (let y = 1; y <= years; y++) {
        // For each year
        for (let m = 1; m <= 12; m++) {
            currentCorpus = (currentCorpus + currentInvest) * (1 + monthlyRate);
            totalInv += currentInvest;
        }
        
        data.push({
            year: `Yr ${y}`,
            invested: Math.round(totalInv),
            value: Math.round(currentCorpus)
        });

        // Increase investment for next year if step-up
        if (isStepUp) {
            currentInvest = currentInvest + (currentInvest * stepUp / 100);
        }
    }

    return {
      totalInvested: Math.round(totalInv),
      totalValue: Math.round(currentCorpus),
      estimatedReturns: Math.round(currentCorpus - totalInv),
      graphData: data
    };
  }, [monthlyInvest, returnRate, years, stepUp, isStepUp]);

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <CalculatorLayout 
      title={isStepUp ? "Step-up SIP Calculator" : "SIP Calculator"}
      description={isStepUp ? "Calculate returns with an annually increasing investment amount." : "Estimate the future value of your Systematic Investment Plan."}
      seoContent={getCalculatorContent(contentKey)}
    >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 items-center">
            <div className="lg:col-span-1 space-y-3">
                 <div>
                    <div className="flex justify-between mb-1 items-center gap-2">
                    <label className="text-xs sm:text-sm font-semibold text-gray-700">Monthly Investment</label>
                    <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                        <input 
                            type="number" 
                            value={monthlyInvest} 
                            onChange={(e) => setMonthlyInvest(Number(e.target.value))}
                            className="w-28 pl-6 pr-2.5 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-gray-50"
                        />
                    </div>
                    </div>
                    <input 
                    type="range" min="500" max="100000" step="500" 
                    value={monthlyInvest} onChange={(e) => setMonthlyInvest(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600"
                    />
                </div>
                 <div>
                    <div className="flex justify-between mb-1 items-center gap-2">
                    <label className="text-xs sm:text-sm font-semibold text-gray-700">Expected Return (p.a)</label>
                    <div className="relative">
                        <input 
                            type="number" 
                            value={returnRate} 
                            step="0.5"
                            onChange={(e) => setReturnRate(Number(e.target.value))}
                            className="w-20 pl-2.5 pr-6 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-gray-50"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">%</span>
                    </div>
                    </div>
                    <input 
                    type="range" min="1" max="30" step="0.5" 
                    value={returnRate} onChange={(e) => setReturnRate(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600"
                    />
                </div>
                
                {isStepUp && (
                <div>
                    <div className="flex justify-between mb-1 items-center gap-2">
                    <label className="text-xs sm:text-sm font-semibold text-gray-700">Annual Step-up</label>
                    <div className="relative">
                        <input 
                            type="number" 
                            value={stepUp} 
                            onChange={(e) => setStepUp(Number(e.target.value))}
                            className="w-20 pl-2.5 pr-6 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-gray-50"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">%</span>
                    </div>
                    </div>
                    <input 
                    type="range" min="1" max="50" step="1" 
                    value={stepUp} onChange={(e) => setStepUp(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600"
                    />
                </div>
                )}

                 <div>
                    <div className="flex justify-between mb-1 items-center gap-2">
                    <label className="text-xs sm:text-sm font-semibold text-gray-700">Time Period</label>
                    <div className="relative">
                        <input 
                            type="number" 
                            value={years} 
                            onChange={(e) => setYears(Number(e.target.value))}
                            className="w-20 pl-2.5 pr-7 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-gray-50"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">Yr</span>
                    </div>
                    </div>
                    <input 
                    type="range" min="1" max="40" step="1" 
                    value={years} onChange={(e) => setYears(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600"
                    />
                </div>

                <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-xl space-y-1.5 text-xs sm:text-sm">
                    <div className="flex justify-between">
                        <span className="text-gray-600">Invested Amount</span>
                        <span className="font-semibold tabular-nums">{formatCurrency(totalInvested)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-600">Est. Returns</span>
                        <span className="font-semibold text-emerald-600 tabular-nums">{formatCurrency(estimatedReturns)}</span>
                    </div>
                    <div className="flex justify-between text-sm sm:text-base font-extrabold border-t pt-1.5 border-gray-200">
                        <span className="text-violet-800">Total Value</span>
                        <span className="text-violet-800 tabular-nums">{formatCurrency(totalValue)}</span>
                    </div>
                </div>
            </div>

            <div className="lg:col-span-2">
                <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={graphData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#cbd5e1" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#cbd5e1" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="year" tick={{ fontSize: 10 }} />
                        <YAxis tickFormatter={(val) => `₹${val/1000}k`} tick={{ fontSize: 10 }} width={52} />
                        <CartesianGrid strokeDasharray="3 3" />
                        <Tooltip formatter={(value: number) => formatCurrency(value)} />
                        <Area type="monotone" dataKey="value" stroke="#7c3aed" fillOpacity={1} fill="url(#colorValue)" name="Total Value" />
                        <Area type="monotone" dataKey="invested" stroke="#94a3b8" fillOpacity={1} fill="url(#colorInvested)" name="Invested Amount" />
                    </AreaChart>
                </ResponsiveContainer>
                <p className="text-center text-[11px] text-gray-500 mt-1">Projection based on constant annual return rate.</p>
            </div>
        </div>
    </CalculatorLayout>
  );
};

export default SIPCalculator;