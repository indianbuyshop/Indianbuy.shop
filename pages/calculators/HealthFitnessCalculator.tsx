import React, { useState, useMemo } from 'react';
import CalculatorLayout from '../../components/CalculatorLayout';
import { getCalculatorContent } from '../../data/content';

interface HealthFitnessCalculatorProps {
  type: 'bmi' | 'calorie' | 'body-fat' | 'bmr' | 'ideal-weight' | 'pace' | 'pregnancy' | 'conception' | 'due-date';
}

const HealthFitnessCalculator: React.FC<HealthFitnessCalculatorProps> = ({ type }) => {
  const [age, setAge] = useState(25);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [heightCm, setHeightCm] = useState(170);
  const [weightKg, setWeightKg] = useState(70);
  const [activityLevel, setActivityLevel] = useState(1.2); // For BMR/Calorie
  
  // For Pace
  const [distanceKm, setDistanceKm] = useState(5);
  const [timeMinutes, setTimeMinutes] = useState(30);

  // For Pregnancy
  const [lmpDate, setLmpDate] = useState(new Date().toISOString().split('T')[0]);

  const config = useMemo(() => {
    switch (type) {
      case 'bmi': return { title: 'BMI Calculator', desc: 'Calculate your Body Mass Index.' };
      case 'calorie': return { title: 'Calorie Calculator', desc: 'Estimate your daily calorie needs.' };
      case 'body-fat': return { title: 'Body Fat Calculator', desc: 'Estimate your body fat percentage.' };
      case 'bmr': return { title: 'BMR Calculator', desc: 'Calculate your Basal Metabolic Rate.' };
      case 'ideal-weight': return { title: 'Ideal Weight Calculator', desc: 'Find your ideal body weight.' };
      case 'pace': return { title: 'Pace Calculator', desc: 'Calculate your running or walking pace.' };
      case 'pregnancy': return { title: 'Pregnancy Calculator', desc: 'Track your pregnancy milestones.' };
      case 'conception': return { title: 'Conception Calculator', desc: 'Estimate your conception date.' };
      case 'due-date': return { title: 'Due Date Calculator', desc: 'Calculate your estimated due date.' };
      default: return { title: 'Health Calculator', desc: 'Health & Fitness Calculator' };
    }
  }, [type]);

  const results = useMemo(() => {
    let res: any = {};
    
    // BMI
    const heightM = heightCm / 100;
    const bmi = weightKg / (heightM * heightM);
    
    // BMR (Mifflin-St Jeor)
    const bmr = gender === 'male' 
      ? (10 * weightKg) + (6.25 * heightCm) - (5 * age) + 5
      : (10 * weightKg) + (6.25 * heightCm) - (5 * age) - 161;

    if (type === 'bmi') {
      res.bmi = bmi.toFixed(1);
      if (bmi < 18.5) res.status = 'Underweight';
      else if (bmi < 25) res.status = 'Normal weight';
      else if (bmi < 30) res.status = 'Overweight';
      else res.status = 'Obese';
    }

    if (type === 'bmr') {
      res.bmr = Math.round(bmr);
    }

    if (type === 'calorie') {
      res.maintain = Math.round(bmr * activityLevel);
      res.lose = Math.round((bmr * activityLevel) - 500);
      res.gain = Math.round((bmr * activityLevel) + 500);
    }

    if (type === 'ideal-weight') {
      // Devine formula
      const heightInches = heightCm / 2.54;
      const baseWeight = gender === 'male' ? 50 : 45.5;
      const extraInches = Math.max(0, heightInches - 60);
      res.ideal = (baseWeight + (2.3 * extraInches)).toFixed(1);
    }

    if (type === 'body-fat') {
      // Simple BMI-based estimate
      const fat = (1.20 * bmi) + (0.23 * age) - (gender === 'male' ? 16.2 : 5.4);
      res.fat = Math.max(5, fat).toFixed(1); // floor at 5%
    }

    if (type === 'pace') {
      const paceMinPerKm = timeMinutes / distanceKm;
      const mins = Math.floor(paceMinPerKm);
      const secs = Math.round((paceMinPerKm - mins) * 60);
      res.pace = `${mins}:${secs.toString().padStart(2, '0')} min/km`;
      res.speed = (distanceKm / (timeMinutes / 60)).toFixed(2) + ' km/h';
    }

    if (type === 'pregnancy' || type === 'due-date' || type === 'conception') {
      const lmp = new Date(lmpDate);
      const dueDate = new Date(lmp);
      dueDate.setDate(dueDate.getDate() + 280); // 40 weeks
      
      const conception = new Date(lmp);
      conception.setDate(conception.getDate() + 14); // approx 2 weeks after LMP
      
      res.dueDate = dueDate.toLocaleDateString('en-US', { dateStyle: 'long' });
      res.conception = conception.toLocaleDateString('en-US', { dateStyle: 'long' });
      
      const today = new Date();
      const diffTime = Math.abs(today.getTime() - lmp.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const weeks = Math.floor(diffDays / 7);
      const days = diffDays % 7;
      
      if (today > dueDate) {
         res.current = "Past due date";
      } else if (today < conception) {
         res.current = "Not conceived yet (based on LMP)";
      } else {
         res.current = `Week ${weeks}, Day ${days}`;
      }
    }

    return res;
  }, [type, age, gender, heightCm, weightKg, activityLevel, distanceKm, timeMinutes, lmpDate]);

  const needsBodyStats = ['bmi', 'calorie', 'body-fat', 'bmr', 'ideal-weight'].includes(type);
  const needsPaceStats = type === 'pace';
  const needsPregnancyStats = ['pregnancy', 'conception', 'due-date'].includes(type);

  return (
    <CalculatorLayout 
      title={config.title}
      description={config.desc}
      seoContent={getCalculatorContent(type + '-calculator')}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-start">
        {/* Inputs */}
        <div className="space-y-3">
          {needsBodyStats && (
            <>
              <div className="flex gap-2">
                <button 
                  onClick={() => setGender('male')}
                  className={`flex-1 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${gender === 'male' ? 'bg-violet-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  Male
                </button>
                <button 
                  onClick={() => setGender('female')}
                  className={`flex-1 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${gender === 'female' ? 'bg-violet-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  Female
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Age (yrs)</label>
                  <input 
                    type="number" 
                    value={age} 
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm font-bold focus:ring-2 focus:ring-violet-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Height (cm)</label>
                  <input 
                    type="number" 
                    value={heightCm} 
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm font-bold focus:ring-2 focus:ring-violet-500 outline-none"
                  />
                </div>
              </div>

              {type !== 'ideal-weight' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Weight (kg)</label>
                  <input 
                    type="number" 
                    value={weightKg} 
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm font-bold focus:ring-2 focus:ring-violet-500 outline-none"
                  />
                </div>
              )}

              {type === 'calorie' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Activity Level</label>
                  <select 
                    value={activityLevel}
                    onChange={(e) => setActivityLevel(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs sm:text-sm font-semibold focus:ring-2 focus:ring-violet-500 outline-none"
                  >
                    <option value={1.2}>Sedentary (little to no exercise)</option>
                    <option value={1.375}>Lightly active (1-3 days/week)</option>
                    <option value={1.55}>Moderately active (3-5 days/week)</option>
                    <option value={1.725}>Very active (6-7 days/week)</option>
                    <option value={1.9}>Extra active (physical job)</option>
                  </select>
                </div>
              )}
            </>
          )}

          {needsPaceStats && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Distance (km)</label>
                <input 
                  type="number" 
                  value={distanceKm} 
                  onChange={(e) => setDistanceKm(Number(e.target.value))}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm font-bold focus:ring-2 focus:ring-violet-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Time (mins)</label>
                <input 
                  type="number" 
                  value={timeMinutes} 
                  onChange={(e) => setTimeMinutes(Number(e.target.value))}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm font-bold focus:ring-2 focus:ring-violet-500 outline-none"
                />
              </div>
            </div>
          )}

          {needsPregnancyStats && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Last Menstrual Period (LMP)</label>
              <input 
                type="date" 
                value={lmpDate} 
                onChange={(e) => setLmpDate(e.target.value)}
                className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm font-bold focus:ring-2 focus:ring-violet-500 outline-none"
              />
            </div>
          )}
        </div>

        {/* Results */}
        <div className="flex flex-col justify-center">
            <div className="w-full space-y-2.5 bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-sm">
                <h3 className="text-sm font-extrabold text-slate-800 border-b border-slate-200 pb-1.5">Results</h3>
                
                {type === 'bmi' && (
                  <>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-600">Your BMI</span>
                        <span className="text-3xl font-bold text-blue-600">{results.bmi}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-600">Status</span>
                        <span className="font-semibold text-gray-800">{results.status}</span>
                    </div>
                  </>
                )}

                {type === 'bmr' && (
                  <div className="flex justify-between items-center">
                      <span className="text-gray-600">BMR (Calories/day)</span>
                      <span className="text-3xl font-bold text-blue-600">{results.bmr}</span>
                  </div>
                )}

                {type === 'calorie' && (
                  <>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-600">Maintain Weight</span>
                        <span className="font-bold text-gray-800">{results.maintain} kcal/day</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-600">Mild Weight Loss</span>
                        <span className="font-bold text-green-600">{results.lose} kcal/day</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-600">Weight Gain</span>
                        <span className="font-bold text-blue-600">{results.gain} kcal/day</span>
                    </div>
                  </>
                )}

                {type === 'ideal-weight' && (
                  <div className="flex justify-between items-center">
                      <span className="text-gray-600">Ideal Weight</span>
                      <span className="text-3xl font-bold text-blue-600">{results.ideal} kg</span>
                  </div>
                )}

                {type === 'body-fat' && (
                  <div className="flex justify-between items-center">
                      <span className="text-gray-600">Estimated Body Fat</span>
                      <span className="text-3xl font-bold text-blue-600">{results.fat}%</span>
                  </div>
                )}

                {type === 'pace' && (
                  <>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-600">Pace</span>
                        <span className="text-2xl font-bold text-blue-600">{results.pace}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-600">Speed</span>
                        <span className="font-semibold text-gray-800">{results.speed}</span>
                    </div>
                  </>
                )}

                {needsPregnancyStats && (
                  <>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-600">Estimated Due Date</span>
                        <span className="font-bold text-blue-600 text-right">{results.dueDate}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-600">Estimated Conception</span>
                        <span className="font-semibold text-gray-800 text-right">{results.conception}</span>
                    </div>
                    <div className="flex justify-between items-center border-t pt-4 mt-2">
                        <span className="text-gray-600">Current Progress</span>
                        <span className="font-bold text-green-600 text-right">{results.current}</span>
                    </div>
                  </>
                )}
            </div>
        </div>
      </div>
    </CalculatorLayout>
  );
};

export default HealthFitnessCalculator;
