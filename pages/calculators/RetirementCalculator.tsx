import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import CalculatorLayout from '../../components/CalculatorLayout';
import { getCalculatorContent } from '../../data/content';

const RetirementCalculator = () => {
  const [currentAge, setCurrentAge] = useState(30);
  const [retirementAge, setRetirementAge] = useState(60);
  const [currentExpense, setCurrentExpense] = useState(50000);
  const [inflation, setInflation] = useState(6);
  const [currentSavings, setCurrentSavings] = useState(500000);

  const { corpusRequired, monthlyExpenseAtRetirement, data } = useMemo(() => {
    const cleanCurrentAge = Math.max(0, Number(currentAge) || 0);
    const cleanRetirementAge = Math.max(0, Number(retirementAge) || 0);
    const cleanExpense = Math.max(0, Number(currentExpense) || 0);
    const cleanInflation = Math.max(0, Number(inflation) || 0);
    const cleanSavings = Math.max(0, Number(currentSavings) || 0);

    const yearsToRetire = Math.max(0, cleanRetirementAge - cleanCurrentAge);
    const futureMonthlyExpense = cleanExpense * Math.pow(1 + cleanInflation / 100, yearsToRetire);

    const realRate = 0.02;
    const corpus = (futureMonthlyExpense * 12) * ((1 - Math.pow(1 + realRate, -20)) / realRate);

    const chartData = [];
    for (let i = 0; i <= yearsToRetire; i++) {
      chartData.push({
        age: cleanCurrentAge + i,
        savings: Math.round(cleanSavings * Math.pow(1.1, i))
      });
    }

    return {
      monthlyExpenseAtRetirement: Number.isFinite(futureMonthlyExpense) ? Math.round(futureMonthlyExpense) : 0,
      corpusRequired: Number.isFinite(corpus) ? Math.round(corpus) : 0,
      data: chartData
    };
  }, [currentAge, retirementAge, currentExpense, inflation, currentSavings]);

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <CalculatorLayout 
      title="Retirement Planner" 
      description="Plan your retirement corpus to maintain your lifestyle."
      seoContent={getCalculatorContent('retirement-calculator')}
    >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 items-center">
            <div className="space-y-2.5 sm:space-y-3">
                <div className="grid grid-cols-2 gap-3">
                     <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-1">Current Age</label>
                        <input 
                            type="number" 
                            value={currentAge} 
                            onChange={(e) => setCurrentAge(Number(e.target.value))}
                            className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 text-xs sm:text-sm font-bold"
                        />
                    </div>
                     <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-1">Retirement Age</label>
                        <input 
                            type="number" 
                            value={retirementAge} 
                            onChange={(e) => setRetirementAge(Number(e.target.value))}
                            className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 text-xs sm:text-sm font-bold"
                        />
                    </div>
                </div>

                <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-semibold text-gray-700">Monthly Expense</label>
                      <div className="relative">
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                          <input 
                              type="number" 
                              value={currentExpense} 
                              onChange={(e) => setCurrentExpense(Number(e.target.value))}
                              className="w-28 pl-6 pr-2 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 text-xs sm:text-sm font-bold text-right text-gray-800"
                          />
                      </div>
                    </div>
                    <input type="range" min="10000" max="500000" step="5000" value={currentExpense} onChange={e => setCurrentExpense(Number(e.target.value))} className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600" />
                </div>

                <div className="grid grid-cols-2 gap-3 items-center">
                    <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-1">Inflation (%)</label>
                        <input 
                            type="number" 
                            value={inflation} 
                            step="0.5"
                            onChange={(e) => setInflation(Number(e.target.value))}
                            className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 text-xs sm:text-sm font-bold"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-1">Current Savings</label>
                        <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                            <input 
                                type="number" 
                                value={currentSavings} 
                                onChange={(e) => setCurrentSavings(Number(e.target.value))}
                                className="w-full pl-6 pr-2 py-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 text-xs sm:text-sm font-bold text-gray-800"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200/80 flex flex-col justify-center space-y-3">
                <div>
                    <p className="text-gray-500 text-xs font-medium">Monthly Expense at Retirement</p>
                    <p className="text-lg sm:text-xl font-bold text-gray-800 tabular-nums">{formatCurrency(monthlyExpenseAtRetirement)}</p>
                </div>
                <div className="border-t border-slate-200 pt-2.5">
                    <p className="text-gray-500 text-xs font-medium">Target Corpus Required</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 tabular-nums">{formatCurrency(corpusRequired)}</p>
                    <p className="text-[11px] text-gray-400 mt-1">Assuming 20 years post-retirement horizon</p>
                </div>
            </div>
        </div>
    </CalculatorLayout>
  );
};

export default RetirementCalculator;