import React, { useState, useMemo } from 'react';
import CalculatorLayout from '../../components/CalculatorLayout';
import { getCalculatorContent } from '../../data/content';

const IncomeTaxCalculator = () => {
  const [income, setIncome] = useState(1200000);
  const [deductions, setDeductions] = useState(150000); // For Old Regime (80C, etc.)

  const calculateTax = (amount: number, regime: 'old' | 'new') => {
    let tax = 0;
    const taxableIncome = Math.max(0, amount);

    if (regime === 'new') {
      // New Regime Slabs (FY 2023-24 / 24-25 approx)
      // 0-3L: 0
      // 3-6L: 5%
      // 6-9L: 10%
      // 9-12L: 15%
      // 12-15L: 20%
      // >15L: 30%
      // Standard Deduction 50k
      
      const effectiveIncome = Math.max(0, taxableIncome - 50000); // Standard Deduction
      
      if (effectiveIncome <= 700000) return 0; // Rebate u/s 87A

      if (effectiveIncome > 1500000) tax += (effectiveIncome - 1500000) * 0.30;
      if (effectiveIncome > 1200000) tax += Math.min(effectiveIncome - 1200000, 300000) * 0.20;
      if (effectiveIncome > 900000) tax += Math.min(effectiveIncome - 900000, 300000) * 0.15;
      if (effectiveIncome > 600000) tax += Math.min(effectiveIncome - 600000, 300000) * 0.10;
      if (effectiveIncome > 300000) tax += Math.min(effectiveIncome - 300000, 300000) * 0.05;

    } else {
      // Old Regime Slabs
      // 0-2.5L: 0
      // 2.5-5L: 5%
      // 5-10L: 20%
      // >10L: 30%
      
      // Net Taxable Income after deductions
      const netIncome = Math.max(0, taxableIncome - deductions);
      
      if (netIncome <= 500000) return 0; // Rebate u/s 87A

      if (netIncome > 1000000) tax += (netIncome - 1000000) * 0.30;
      if (netIncome > 500000) tax += Math.min(netIncome - 500000, 500000) * 0.20;
      if (netIncome > 250000) tax += Math.min(netIncome - 250000, 250000) * 0.05;
    }
    
    // Health & Education Cess 4%
    return tax * 1.04;
  };

  const taxOld = useMemo(() => calculateTax(income, 'old'), [income, deductions]);
  const taxNew = useMemo(() => calculateTax(income, 'new'), [income]);

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <CalculatorLayout 
      title="Income Tax Calculator" 
      description="Compare your tax liability under the Old and New Tax Regimes."
      seoContent={getCalculatorContent('income-tax-calculator')}
    >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-center">
            <div className="space-y-3">
                 <div>
                    <label className="text-xs sm:text-sm font-semibold text-gray-700 mb-1 block">Gross Annual Income</label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                        <input 
                            type="number" 
                            value={income} 
                            onChange={(e) => setIncome(Number(e.target.value))}
                            className="w-full pl-7 pr-3 py-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 text-xs sm:text-sm font-bold text-gray-800 bg-gray-50"
                        />
                    </div>
                    <input type="range" min="500000" max="5000000" step="10000" value={income} onChange={e => setIncome(Number(e.target.value))} className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600 mt-1.5" />
                </div>

                <div>
                    <label className="text-xs sm:text-sm font-semibold text-gray-700 mb-1 block">Total Deductions (80C, 80D, HRA) <span className="text-[10px] text-gray-400 font-normal">(Old Regime)</span></label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                        <input 
                            type="number" 
                            value={deductions} 
                            onChange={(e) => setDeductions(Number(e.target.value))}
                            className="w-full pl-7 pr-3 py-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 text-xs sm:text-sm font-bold text-gray-800 bg-gray-50"
                        />
                    </div>
                    <input type="range" min="0" max="500000" step="5000" value={deductions} onChange={e => setDeductions(Number(e.target.value))} className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600 mt-1.5" />
                </div>

                <div className="bg-violet-50 px-3 py-2 rounded-lg text-[11px] text-violet-900">
                    <strong>Note:</strong> Includes ₹50,000 standard deduction for New Regime.
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-1 gap-2.5 sm:gap-3">
                <div className={`p-3 sm:p-4 rounded-xl border-2 transition-all ${taxNew <= taxOld ? 'border-emerald-500 bg-emerald-50/70' : 'border-gray-200 bg-gray-50'}`}>
                    <div className="flex justify-between items-center mb-1 gap-1">
                        <h3 className="font-bold text-xs sm:text-base text-gray-800">New Regime</h3>
                        {taxNew <= taxOld && <span className="bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">Best</span>}
                    </div>
                    <p className="text-lg sm:text-2xl font-extrabold text-violet-700 tabular-nums">{formatCurrency(taxNew)}</p>
                    <p className="text-[11px] text-gray-500">Tax Payable (incl. Cess)</p>
                </div>

                <div className={`p-3 sm:p-4 rounded-xl border-2 transition-all ${taxOld < taxNew ? 'border-emerald-500 bg-emerald-50/70' : 'border-gray-200 bg-gray-50'}`}>
                    <div className="flex justify-between items-center mb-1 gap-1">
                        <h3 className="font-bold text-xs sm:text-base text-gray-800">Old Regime</h3>
                         {taxOld < taxNew && <span className="bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">Best</span>}
                    </div>
                    <p className="text-lg sm:text-2xl font-extrabold text-violet-700 tabular-nums">{formatCurrency(taxOld)}</p>
                    <p className="text-[11px] text-gray-500">Tax Payable (incl. Cess)</p>
                </div>
            </div>
        </div>
    </CalculatorLayout>
  );
};

export default IncomeTaxCalculator;