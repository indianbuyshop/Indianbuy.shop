import React, { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import CalculatorLayout from '../../components/CalculatorLayout';
import { getCalculatorContent } from '../../data/content';

const RDCalculator = () => {
  const [monthlyDeposit, setMonthlyDeposit] = useState(5000);
  const [rate, setRate] = useState(7);
  const [years, setYears] = useState(5);

  const { invested, interest, total } = useMemo(() => {
    const safeDeposit = Math.max(0, Number(monthlyDeposit) || 0);
    const safeRate = Math.max(0, Number(rate) || 0);
    const safeYears = Math.max(0, Number(years) || 0);
    const months = safeYears * 12;

    if (safeDeposit <= 0 || months <= 0) {
      return { invested: 0, interest: 0, total: 0 };
    }

    const invest = safeDeposit * months;
    if (safeRate === 0) {
      return { invested: Math.round(invest), interest: 0, total: Math.round(invest) };
    }

    const i = safeRate / 100 / 12;
    const maturity = safeDeposit * ((Math.pow(1 + i, months) - 1) / i) * (1 + i);

    return {
      invested: Math.round(invest),
      interest: Number.isFinite(maturity - invest) ? Math.max(0, Math.round(maturity - invest)) : 0,
      total: Number.isFinite(maturity) ? Math.round(maturity) : 0
    };
  }, [monthlyDeposit, rate, years]);

  const chartData = [
    { name: 'Invested', value: invested },
    { name: 'Interest', value: interest }
  ];
  const COLORS = ['#cbd5e1', '#8b5cf6'];

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <CalculatorLayout 
        title="RD Calculator" 
        description="Calculate maturity amount for Recurring Deposits."
        seoContent={getCalculatorContent('rd-calculator')}
    >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-center">
            <div className="space-y-3">
                 <div>
                    <div className="flex justify-between mb-1 items-center">
                        <label className="text-xs sm:text-sm font-semibold text-gray-700">Monthly Deposit</label>
                        <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                            <input 
                                type="number" 
                                value={monthlyDeposit} 
                                onChange={(e) => setMonthlyDeposit(Number(e.target.value))}
                                className="w-28 pl-6 pr-2.5 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-purple-50"
                            />
                        </div>
                    </div>
                    <input type="range" min="500" max="100000" step="500" value={monthlyDeposit} onChange={e => setMonthlyDeposit(Number(e.target.value))} className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600" />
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
                                className="w-20 pl-2.5 pr-6 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-purple-50"
                            />
                            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">%</span>
                        </div>
                    </div>
                    <input type="range" min="4" max="12" step="0.1" value={rate} onChange={e => setRate(Number(e.target.value))} className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600" />
                </div>
                <div>
                    <div className="flex justify-between mb-1 items-center">
                        <label className="text-xs sm:text-sm font-semibold text-gray-700">Duration</label>
                        <div className="relative">
                            <input 
                                type="number" 
                                value={years} 
                                onChange={(e) => setYears(Number(e.target.value))}
                                className="w-20 pl-2.5 pr-7 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-purple-50"
                            />
                            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">Yr</span>
                        </div>
                    </div>
                    <input type="range" min="1" max="10" step="1" value={years} onChange={e => setYears(Number(e.target.value))} className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600" />
                </div>

                <div className="flex justify-between items-center p-2.5 sm:p-3 bg-purple-50 rounded-xl border border-purple-100">
                    <span className="text-gray-700 text-xs sm:text-sm font-medium">Maturity Amount</span>
                    <span className="text-lg sm:text-xl font-bold text-purple-700 tabular-nums">{formatCurrency(total)}</span>
                </div>
            </div>

            <div className="flex justify-center">
                 <div className="w-48 h-44 sm:w-56 sm:h-48">
                    <ResponsiveContainer>
                        <PieChart>
                            <Pie data={chartData} innerRadius={42} outerRadius={62} dataKey="value" paddingAngle={4}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value: number) => formatCurrency(value)} />
                            <Legend verticalAlign="bottom" height={24} wrapperStyle={{ fontSize: '11px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                 </div>
            </div>
        </div>
    </CalculatorLayout>
  );
};

export default RDCalculator;