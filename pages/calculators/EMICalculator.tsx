import React, { useState, useMemo, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import CalculatorLayout from '../../components/CalculatorLayout';
import { getCalculatorContent } from '../../data/content';

interface EMICalculatorProps {
    type?: 'home' | 'car' | 'personal' | 'education' | 'default';
}

const EMICalculator: React.FC<EMICalculatorProps> = ({ type = 'default' }) => {
  // Defaults based on type
  const defaults = {
      home: { amount: 5000000, rate: 8.5, tenure: 20, title: "Home Loan EMI Calculator" },
      car: { amount: 1000000, rate: 9.5, tenure: 5, title: "Car Loan EMI Calculator" },
      personal: { amount: 500000, rate: 11, tenure: 3, title: "Personal Loan EMI Calculator" },
      education: { amount: 2000000, rate: 10, tenure: 7, title: "Education Loan EMI Calculator" },
      default: { amount: 1000000, rate: 9, tenure: 5, title: "EMI Calculator" }
  };

  const config = defaults[type];
  const contentKey = type === 'default' ? 'emi-calculator' : `${type}-loan-calculator`;

  const [amount, setAmount] = useState(config.amount);
  const [rate, setRate] = useState(config.rate);
  const [tenure, setTenure] = useState(config.tenure);

  // Reset when type changes
  useEffect(() => {
      setAmount(config.amount);
      setRate(config.rate);
      setTenure(config.tenure);
  }, [type]);

  const { emi, totalInterest, totalAmount, safeAmount } = useMemo(() => {
    const cleanAmount = Math.max(0, Number(amount) || 0);
    const cleanRate = Math.max(0, Number(rate) || 0);
    const cleanTenure = Math.max(0, Number(tenure) || 0);
    const n = cleanTenure * 12;

    if (cleanAmount <= 0 || n <= 0) {
      return { emi: 0, totalInterest: 0, totalAmount: 0, safeAmount: cleanAmount };
    }

    if (cleanRate === 0) {
      return {
        emi: Math.round(cleanAmount / n),
        totalInterest: 0,
        totalAmount: Math.round(cleanAmount),
        safeAmount: cleanAmount
      };
    }

    const r = cleanRate / 12 / 100;
    const emiValue = (cleanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPayable = emiValue * n;
    const interest = Math.max(0, totalPayable - cleanAmount);

    return {
      emi: Number.isFinite(emiValue) ? Math.round(emiValue) : 0,
      totalInterest: Number.isFinite(interest) ? Math.round(interest) : 0,
      totalAmount: Number.isFinite(totalPayable) ? Math.round(totalPayable) : 0,
      safeAmount: cleanAmount
    };
  }, [amount, rate, tenure]);

  const chartData = [
    { name: 'Principal Amount', value: safeAmount },
    { name: 'Total Interest', value: totalInterest }
  ];

  const COLORS = ['#3b82f6', '#10b981'];

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  const formatShortValue = (val: number) => {
    if (val >= 10000000) return `${(val / 10000000).toFixed(0)}Cr`;
    if (val >= 100000) return `${(val / 100000).toFixed(0)}L`;
    if (val >= 1000) return `${(val / 1000).toFixed(0)}k`;
    return val.toString();
  };

  const minAmount = 50000;
  const maxAmount = type === 'home' ? 100000000 : 5000000;
  const minRate = 1;
  const maxRate = 25;
  const minTenure = 1;
  const maxTenure = type === 'home' ? 30 : 20;

  return (
    <CalculatorLayout 
      title={config.title}
      description={`Calculate your monthly EMI and plan your ${type === 'default' ? 'loan' : type + ' loan'} repayment.`}
      seoContent={getCalculatorContent(contentKey)}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-center">
        {/* Inputs */}
        <div className="space-y-3 sm:space-y-4">
          {/* Amount */}
          <div className="group">
            <div className="flex justify-between mb-1 items-center gap-2">
              <label className="text-xs sm:text-sm font-semibold text-gray-700 group-hover:text-violet-600 transition-colors">
                Loan Amount
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs font-medium">₹</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-28 sm:w-36 pl-6 pr-2.5 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-gray-50"
                />
              </div>
            </div>
            <input
              type="range"
              min={minAmount}
              max={maxAmount}
              step="10000"
              value={Math.min(maxAmount, Math.max(minAmount, Number(amount) || minAmount))}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600"
              style={{
                background: `linear-gradient(to right, #7c3aed 0%, #7c3aed ${Math.min(100, Math.max(0, ((amount - minAmount) / (maxAmount - minAmount)) * 100))}%, #e5e7eb ${Math.min(100, Math.max(0, ((amount - minAmount) / (maxAmount - minAmount)) * 100))}%, #e5e7eb 100%)`
              }}
            />
            <div className="flex justify-between mt-0.5 text-[10px] text-gray-400 font-semibold">
              <span>₹{formatShortValue(minAmount)}</span>
              <span>₹{formatShortValue(maxAmount)}</span>
            </div>
          </div>

          {/* Rate */}
          <div className="group">
            <div className="flex justify-between mb-1 items-center gap-2">
              <label className="text-xs sm:text-sm font-semibold text-gray-700 group-hover:text-violet-600 transition-colors">
                Interest Rate (% p.a)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={rate}
                  step="0.1"
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="w-24 sm:w-28 pl-2.5 pr-6 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-gray-50"
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs font-medium">%</span>
              </div>
            </div>
            <input
              type="range"
              min={minRate}
              max={maxRate}
              step="0.1"
              value={Math.min(maxRate, Math.max(minRate, Number(rate) || minRate))}
              onChange={(e) => setRate(Number(e.target.value))}
              className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600"
              style={{
                background: `linear-gradient(to right, #7c3aed 0%, #7c3aed ${Math.min(100, Math.max(0, ((rate - minRate) / (maxRate - minRate)) * 100))}%, #e5e7eb ${Math.min(100, Math.max(0, ((rate - minRate) / (maxRate - minRate)) * 100))}%, #e5e7eb 100%)`
              }}
            />
            <div className="flex justify-between mt-0.5 text-[10px] text-gray-400 font-semibold">
              <span>{minRate}%</span>
              <span>{maxRate}%</span>
            </div>
          </div>

          {/* Tenure */}
          <div className="group">
            <div className="flex justify-between mb-1 items-center gap-2">
              <label className="text-xs sm:text-sm font-semibold text-gray-700 group-hover:text-violet-600 transition-colors">
                Loan Tenure
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={tenure}
                  onChange={(e) => setTenure(Number(e.target.value))}
                  className="w-24 sm:w-28 pl-2.5 pr-9 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-right text-xs sm:text-sm font-bold text-gray-800 bg-gray-50"
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-[11px] font-medium">Yrs</span>
              </div>
            </div>
            <input
              type="range"
              min={minTenure}
              max={maxTenure}
              step="1"
              value={Math.min(maxTenure, Math.max(minTenure, Number(tenure) || minTenure))}
              onChange={(e) => setTenure(Number(e.target.value))}
              className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600"
              style={{
                background: `linear-gradient(to right, #7c3aed 0%, #7c3aed ${Math.min(100, Math.max(0, ((tenure - minTenure) / (maxTenure - minTenure)) * 100))}%, #e5e7eb ${Math.min(100, Math.max(0, ((tenure - minTenure) / (maxTenure - minTenure)) * 100))}%, #e5e7eb 100%)`
              }}
            />
            <div className="flex justify-between mt-0.5 text-[10px] text-gray-400 font-semibold">
              <span>{minTenure} Yr</span>
              <span>{maxTenure} Yr</span>
            </div>
          </div>

          <motion.div
            key={emi}
            initial={{ scale: 0.98, opacity: 0.9 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex justify-between items-center px-3.5 py-2.5 bg-violet-50 rounded-xl border border-violet-100"
          >
            <span className="text-violet-700 text-xs sm:text-sm font-bold">Monthly EMI</span>
            <span className="text-xl sm:text-2xl font-black text-violet-700 tabular-nums">{formatCurrency(emi)}</span>
          </motion.div>
        </div>

        {/* Results */}
        <div className="flex flex-col items-center justify-center space-y-2.5">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full h-36 sm:h-44"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={60}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend verticalAlign="bottom" height={24} wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          <div className="w-full grid grid-cols-3 gap-1.5 sm:gap-2">
            <div className="p-2 sm:p-2.5 bg-gray-50 rounded-xl border border-gray-100 text-center">
              <span className="text-gray-500 text-[10px] font-medium block">Principal</span>
              <span className="font-bold text-gray-800 text-xs sm:text-sm tabular-nums truncate block">
                {formatCurrency(safeAmount)}
              </span>
            </div>
            <div className="p-2 sm:p-2.5 bg-gray-50 rounded-xl border border-gray-100 text-center">
              <span className="text-gray-500 text-[10px] font-medium block">Interest</span>
              <span className="font-bold text-emerald-600 text-xs sm:text-sm tabular-nums truncate block">
                {formatCurrency(totalInterest)}
              </span>
            </div>
            <div className="p-2 sm:p-2.5 bg-slate-900 rounded-xl text-center">
              <span className="text-slate-400 text-[10px] font-medium block">Total</span>
              <span className="font-bold text-white text-xs sm:text-sm tabular-nums truncate block">
                {formatCurrency(totalAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorLayout>
  );
};

export default EMICalculator;