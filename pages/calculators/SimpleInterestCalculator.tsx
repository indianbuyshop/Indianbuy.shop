import React, { useState } from 'react';
import CalculatorLayout from '../../components/CalculatorLayout';
import { getCalculatorContent } from '../../data/content';

const SimpleInterestCalculator = () => {
  const [principal, setPrincipal] = useState(10000);
  const [rate, setRate] = useState(5);
  const [time, setTime] = useState(1);

  const interest = (principal * rate * time) / 100;
  const total = principal + interest;

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <CalculatorLayout 
      title="Simple Interest Calculator" 
      description="Calculate simple interest on your principal."
      seoContent={getCalculatorContent('simple-interest-calculator')}
    >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-center">
            <div className="space-y-3">
                <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">Principal Amount</label>
                    <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                        <input type="number" value={principal} onChange={e => setPrincipal(Number(e.target.value))} className="w-full pl-6 pr-3 py-1.5 border rounded-lg text-sm font-bold" />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                      <label className="text-xs font-semibold text-gray-700 block mb-1">Rate (% p.a)</label>
                      <input type="number" value={rate} step="0.1" onChange={e => setRate(Number(e.target.value))} className="w-full px-3 py-1.5 border rounded-lg text-sm font-bold" />
                  </div>
                  <div>
                      <label className="text-xs font-semibold text-gray-700 block mb-1">Time (Years)</label>
                      <input type="number" value={time} onChange={e => setTime(Number(e.target.value))} className="w-full px-3 py-1.5 border rounded-lg text-sm font-bold" />
                  </div>
                </div>
            </div>

            <div className="bg-slate-100 p-4 sm:p-5 rounded-xl flex flex-col justify-center text-center space-y-3">
                <div>
                    <p className="text-gray-500 font-bold uppercase text-[10px]">Interest Earned</p>
                    <p className="text-xl sm:text-2xl font-bold text-emerald-600 tabular-nums">{formatCurrency(interest)}</p>
                </div>
                <div className="border-t border-gray-300 pt-2.5">
                    <p className="text-gray-500 font-bold uppercase text-[10px]">Total Amount</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-slate-800 tabular-nums">{formatCurrency(total)}</p>
                </div>
            </div>
        </div>
    </CalculatorLayout>
  );
};

export default SimpleInterestCalculator;