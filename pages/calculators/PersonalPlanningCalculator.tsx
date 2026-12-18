import React, { useState } from 'react';
import CalculatorLayout from '../../components/CalculatorLayout';
import { getCalculatorContent } from '../../data/content';

interface PersonalCalcProps {
    type: 'net-worth' | 'emergency-fund';
}

const PersonalPlanningCalculator: React.FC<PersonalCalcProps> = ({ type }) => {
  // Emergency Fund State
  const [monthlyExpense, setMonthlyExpense] = useState(40000);
  const [months, setMonths] = useState(6);

  // Net Worth State
  const [assets, setAssets] = useState(5000000); // Simple single input for demo complexity limits
  const [liabilities, setLiabilities] = useState(2000000);

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  const isNetWorth = type === 'net-worth';
  const config = {
      'net-worth': { title: "Net Worth Calculator", key: "net-worth-calculator" },
      'emergency-fund': { title: "Emergency Fund Calculator", key: "emergency-fund-calculator" }
  }[type];

  return (
    <CalculatorLayout 
        title={config.title} 
        description={isNetWorth ? "Assess your financial health." : "Calculate safety net required."}
        seoContent={getCalculatorContent(config.key)}
    >
        <div className="max-w-2xl mx-auto space-y-4">
            {isNetWorth ? (
                 <div className="grid grid-cols-2 gap-3 sm:gap-5">
                    <div>
                        <label className="block text-xs font-semibold mb-1 text-emerald-700">Total Assets</label>
                        <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                            <input type="number" value={assets} onChange={e => setAssets(Number(e.target.value))} className="w-full pl-6 pr-2 py-2 border border-emerald-200 rounded-lg text-sm font-bold focus:border-emerald-500 outline-none" />
                        </div>
                        <p className="text-[10px] text-gray-400 mt-0.5">Cash, Investments, Property, Gold</p>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold mb-1 text-rose-700">Total Liabilities</label>
                         <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                            <input type="number" value={liabilities} onChange={e => setLiabilities(Number(e.target.value))} className="w-full pl-6 pr-2 py-2 border border-rose-200 rounded-lg text-sm font-bold focus:border-rose-500 outline-none" />
                        </div>
                         <p className="text-[10px] text-gray-400 mt-0.5">Loans, Credit Card Dues</p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-3 sm:gap-5">
                    <div>
                        <label className="block text-xs font-semibold mb-1">Monthly Expense</label>
                        <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                            <input type="number" value={monthlyExpense} onChange={e => setMonthlyExpense(Number(e.target.value))} className="w-full pl-6 pr-2 py-2 border rounded-lg text-sm font-bold" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold mb-1">Months of Coverage</label>
                        <input type="number" value={months} onChange={e => setMonths(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg text-sm font-bold" />
                        <input type="range" min="3" max="24" value={months} onChange={e => setMonths(Number(e.target.value))} className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600 mt-1.5" />
                    </div>
                </div>
            )}

            <div className={`p-4 sm:p-5 rounded-xl text-center border-2 ${isNetWorth ? (assets >= liabilities ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200') : 'bg-violet-50 border-violet-200'}`}>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">{isNetWorth ? "Your Net Worth" : "Required Emergency Fund"}</p>
                <p className={`text-2xl sm:text-3xl font-extrabold tabular-nums ${isNetWorth ? (assets >= liabilities ? 'text-emerald-600' : 'text-rose-600') : 'text-violet-700'}`}>
                    {isNetWorth ? formatCurrency(assets - liabilities) : formatCurrency(monthlyExpense * months)}
                </p>
                {isNetWorth && <p className="text-xs mt-1 text-gray-500">{assets >= liabilities ? "Great! You are financially positive." : "Focus on reducing liabilities."}</p>}
            </div>
        </div>
    </CalculatorLayout>
  );
};

export default PersonalPlanningCalculator;