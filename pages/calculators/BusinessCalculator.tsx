import React, { useState } from 'react';
import CalculatorLayout from '../../components/CalculatorLayout';
import { getCalculatorContent } from '../../data/content';

interface BusinessCalcProps {
    type: 'margin' | 'break-even';
}

const BusinessCalculator: React.FC<BusinessCalcProps> = ({ type }) => {
  // Margin State
  const [cost, setCost] = useState(100);
  const [revenue, setRevenue] = useState(150);
  
  // Break Even State
  const [fixedCost, setFixedCost] = useState(50000);
  const [varCost, setVarCost] = useState(20);
  const [price, setPrice] = useState(50);

  const calculateMargin = () => {
    const safeCost = Number(cost) || 0;
    const safeRevenue = Number(revenue) || 0;
    const profit = safeRevenue - safeCost;
    const margin = safeRevenue > 0 ? (profit / safeRevenue) * 100 : 0;
    const markup = safeCost > 0 ? (profit / safeCost) * 100 : 0;
    return { profit, margin, markup };
  };

  const calculateBreakEven = () => {
    const contributionMargin = price - varCost;
    const units = contributionMargin > 0 ? fixedCost / contributionMargin : 0;
    const salesValue = units * price;
    return { units: Math.ceil(units), salesValue };
  };

  const marginResults = calculateMargin();
  const beResults = calculateBreakEven();

  const isMargin = type === 'margin';
  const config = {
      margin: { title: "Margin Calculator", key: "margin-calculator" },
      'break-even': { title: "Break-Even Calculator", key: "break-even-calculator" }
  }[type];

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <CalculatorLayout 
        title={config.title} 
        description={isMargin ? "Calculate Profit Margin and Markup." : "Calculate Break-Even point in units and revenue."}
        seoContent={getCalculatorContent(config.key)}
    >
        <div className="max-w-2xl mx-auto space-y-4">
            {isMargin ? (
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <div>
                        <label className="block text-xs font-semibold mb-1">Cost (₹)</label>
                        <input type="number" value={cost} onChange={e => setCost(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg text-sm font-bold" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold mb-1">Revenue (₹)</label>
                        <input type="number" value={revenue} onChange={e => setRevenue(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg text-sm font-bold" />
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                     <div>
                        <label className="block text-xs font-semibold mb-1">Fixed Costs (₹)</label>
                        <input type="number" value={fixedCost} onChange={e => setFixedCost(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg text-sm font-bold" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold mb-1">Price / Unit (₹)</label>
                        <input type="number" value={price} onChange={e => setPrice(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg text-sm font-bold" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold mb-1">Var. Cost (₹)</label>
                        <input type="number" value={varCost} onChange={e => setVarCost(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg text-sm font-bold" />
                    </div>
                </div>
            )}

            <div className="bg-slate-900 text-white p-4 sm:p-5 rounded-xl shadow">
                {isMargin ? (
                    <div className="grid grid-cols-3 gap-3 text-center">
                        <div>
                            <p className="text-gray-400 text-[11px]">Gross Margin</p>
                            <p className="text-lg sm:text-2xl font-bold text-emerald-400 tabular-nums">{marginResults.margin.toFixed(2)}%</p>
                        </div>
                        <div>
                            <p className="text-gray-400 text-[11px]">Markup</p>
                            <p className="text-lg sm:text-2xl font-bold text-violet-300 tabular-nums">{marginResults.markup.toFixed(2)}%</p>
                        </div>
                        <div>
                            <p className="text-gray-400 text-[11px]">Profit</p>
                            <p className="text-lg sm:text-2xl font-bold text-white tabular-nums">{formatCurrency(marginResults.profit)}</p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-3 text-center">
                        <div>
                            <p className="text-gray-400 text-[11px]">Break-Even Units</p>
                            <p className="text-xl sm:text-2xl font-bold text-amber-400 tabular-nums">{beResults.units}</p>
                        </div>
                        <div>
                            <p className="text-gray-400 text-[11px]">Sales Value</p>
                            <p className="text-xl sm:text-2xl font-bold text-white tabular-nums">{formatCurrency(beResults.salesValue)}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    </CalculatorLayout>
  );
};

export default BusinessCalculator;