import React, { useState, useMemo } from 'react';
import CalculatorLayout from '../../components/CalculatorLayout';
import { getCalculatorContent } from '../../data/content';

interface OtherCalculatorProps {
  type: 'age' | 'date' | 'time' | 'hours' | 'gpa' | 'grade' | 'concrete' | 'subnet' | 'password' | 'conversion';
}

const OtherCalculator: React.FC<OtherCalculatorProps> = ({ type }) => {
  // Common states
  const [date1, setDate1] = useState(new Date().toISOString().split('T')[0]);
  const [date2, setDate2] = useState(new Date().toISOString().split('T')[0]);
  
  // Time/Hours
  const [time1, setTime1] = useState('09:00');
  const [time2, setTime2] = useState('17:00');
  
  // GPA
  const [grades, setGrades] = useState([{ grade: 'A', credits: 3 }, { grade: 'B', credits: 3 }]);
  
  // Grade
  const [currentGrade, setCurrentGrade] = useState(85);
  const [targetGrade, setTargetGrade] = useState(90);
  const [finalWeight, setFinalWeight] = useState(20);

  // Concrete
  const [length, setLength] = useState(10);
  const [width, setWidth] = useState(10);
  const [depth, setDepth] = useState(4); // inches

  // Password
  const [pwdLength, setPwdLength] = useState(16);
  const [pwdSeed, setPwdSeed] = useState(0);

  // Conversion
  const [convValue, setConvValue] = useState(1);
  const [convType, setConvType] = useState('length');

  const config = useMemo(() => {
    switch (type) {
      case 'age': return { title: 'Age Calculator', desc: 'Calculate your exact age.' };
      case 'date': return { title: 'Date Calculator', desc: 'Calculate days between dates.' };
      case 'time': return { title: 'Time Calculator', desc: 'Add or subtract time.' };
      case 'hours': return { title: 'Hours Calculator', desc: 'Calculate hours between times.' };
      case 'gpa': return { title: 'GPA Calculator', desc: 'Calculate your Grade Point Average.' };
      case 'grade': return { title: 'Grade Calculator', desc: 'Calculate needed final exam grade.' };
      case 'concrete': return { title: 'Concrete Calculator', desc: 'Calculate concrete volume.' };
      case 'subnet': return { title: 'Subnet Calculator', desc: 'Calculate network subnets.' };
      case 'password': return { title: 'Password Generator', desc: 'Generate secure passwords.' };
      case 'conversion': return { title: 'Conversion Calculator', desc: 'Convert units.' };
      default: return { title: 'Calculator', desc: 'Calculator' };
    }
  }, [type]);

  const results = useMemo(() => {
    let res: any = {};

    if (type === 'age' || type === 'date') {
      const d1 = new Date(date1);
      const d2 = new Date(date2);
      const diffTime = Math.abs(d2.getTime() - d1.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (type === 'age') {
        const ageDate = new Date(diffTime);
        res.years = Math.abs(ageDate.getUTCFullYear() - 1970);
        res.months = ageDate.getUTCMonth();
        res.days = ageDate.getUTCDate() - 1;
      } else {
        res.days = diffDays;
      }
    }

    if (type === 'hours' || type === 'time') {
      const [h1, m1] = time1.split(':').map(Number);
      const [h2, m2] = time2.split(':').map(Number);
      
      let totalMins1 = h1 * 60 + m1;
      let totalMins2 = h2 * 60 + m2;
      
      if (totalMins2 < totalMins1) totalMins2 += 24 * 60; // next day
      
      const diffMins = totalMins2 - totalMins1;
      res.hours = Math.floor(diffMins / 60);
      res.minutes = diffMins % 60;
    }

    if (type === 'gpa') {
      const gradePoints: Record<string, number> = { 'A': 4, 'B': 3, 'C': 2, 'D': 1, 'F': 0 };
      let totalPoints = 0;
      let totalCredits = 0;
      grades.forEach(g => {
        totalPoints += (gradePoints[g.grade] || 0) * g.credits;
        totalCredits += g.credits;
      });
      res.gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';
    }

    if (type === 'grade') {
      const w = finalWeight / 100;
      const needed = (targetGrade - currentGrade * (1 - w)) / w;
      res.needed = needed.toFixed(1);
    }

    if (type === 'concrete') {
      const depthFt = depth / 12;
      const cubicFeet = length * width * depthFt;
      const cubicYards = cubicFeet / 27;
      res.yards = cubicYards.toFixed(2);
      res.bags80 = Math.ceil(cubicFeet / 0.60);
    }

    if (type === 'password') {
      void pwdSeed;
      const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";
      let retVal = "";
      const clampedLen = Math.max(4, Math.min(128, pwdLength || 16));
      for (let i = 0, n = charset.length; i < clampedLen; ++i) {
        retVal += charset.charAt(Math.floor(Math.random() * n));
      }
      res.password = retVal;
    }

    if (type === 'conversion') {
      if (convType === 'length') {
        res.cm = (convValue * 2.54).toFixed(2);
        res.m = (convValue * 0.3048).toFixed(2);
        res.km = (convValue * 1.60934).toFixed(2);
      } else {
        res.kg = (convValue * 0.453592).toFixed(2);
        res.g = (convValue * 28.3495).toFixed(2);
      }
    }

    return res;
  }, [type, date1, date2, time1, time2, grades, currentGrade, targetGrade, finalWeight, length, width, depth, pwdLength, pwdSeed, convValue, convType]);

  return (
    <CalculatorLayout 
      title={config.title}
      description={config.desc}
      seoContent={getCalculatorContent(type + '-calculator')}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-start">
        {/* Inputs */}
        <div className="space-y-2.5">
          {(type === 'age' || type === 'date') && (
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{type === 'age' ? 'Date of Birth' : 'Start Date'}</label>
                <input 
                  type="date" 
                  value={date1} 
                  onChange={(e) => setDate1(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{type === 'age' ? 'Age At' : 'End Date'}</label>
                <input 
                  type="date" 
                  value={date2} 
                  onChange={(e) => setDate2(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none"
                />
              </div>
            </div>
          )}

          {(type === 'hours' || type === 'time') && (
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time</label>
                <input 
                  type="time" 
                  value={time1} 
                  onChange={(e) => setTime1(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">End Time</label>
                <input 
                  type="time" 
                  value={time2} 
                  onChange={(e) => setTime2(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none"
                />
              </div>
            </div>
          )}

          {type === 'gpa' && (
            <div className="space-y-2">
              {grades.map((g, i) => (
                <div key={i} className="flex gap-2">
                  <select 
                    value={g.grade}
                    onChange={(e) => {
                      const newGrades = [...grades];
                      newGrades[i].grade = e.target.value;
                      setGrades(newGrades);
                    }}
                    className="flex-1 px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                    <option value="F">F</option>
                  </select>
                  <input 
                    type="number" 
                    value={g.credits} 
                    onChange={(e) => {
                      const newGrades = [...grades];
                      newGrades[i].credits = Number(e.target.value);
                      setGrades(newGrades);
                    }}
                    className="w-20 px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                  />
                </div>
              ))}
              <button 
                onClick={() => setGrades([...grades, { grade: 'A', credits: 3 }])}
                className="text-xs text-violet-600 font-semibold hover:underline"
              >
                + Add Course
              </button>
            </div>
          )}

          {type === 'grade' && (
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Current (%)</label>
                <input 
                  type="number" 
                  value={currentGrade} 
                  onChange={(e) => setCurrentGrade(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Target (%)</label>
                <input 
                  type="number" 
                  value={targetGrade} 
                  onChange={(e) => setTargetGrade(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Weight (%)</label>
                <input 
                  type="number" 
                  value={finalWeight} 
                  onChange={(e) => setFinalWeight(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                />
              </div>
            </div>
          )}

          {type === 'concrete' && (
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Length (ft)</label>
                <input 
                  type="number" 
                  value={length} 
                  onChange={(e) => setLength(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Width (ft)</label>
                <input 
                  type="number" 
                  value={width} 
                  onChange={(e) => setWidth(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Depth (in)</label>
                <input 
                  type="number" 
                  value={depth} 
                  onChange={(e) => setDepth(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                />
              </div>
            </div>
          )}

          {type === 'password' && (
            <div className="space-y-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password Length</label>
                <input 
                  type="number" 
                  value={pwdLength} 
                  onChange={(e) => setPwdLength(Number(e.target.value))}
                  min="8" max="128"
                  className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                />
              </div>
              <button 
                onClick={() => setPwdSeed((s) => s + 1)}
                className="w-full bg-violet-600 text-white font-bold text-xs py-2 rounded-lg hover:bg-violet-700 transition-colors"
              >
                Generate New Password
              </button>
            </div>
          )}

          {type === 'conversion' && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => setConvType('length')}
                  className={`py-1.5 text-xs rounded-lg font-semibold transition-colors ${convType === 'length' ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  Length
                </button>
                <button 
                  onClick={() => setConvType('weight')}
                  className={`py-1.5 text-xs rounded-lg font-semibold transition-colors ${convType === 'weight' ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  Weight
                </button>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Value to Convert</label>
                <input 
                  type="number" 
                  value={convValue} 
                  onChange={(e) => setConvValue(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                />
              </div>
            </div>
          )}

          {type === 'subnet' && (
            <div className="p-3 bg-violet-50 text-violet-800 text-xs rounded-lg">
              Subnet calculator simplified view.
            </div>
          )}
        </div>

        {/* Results */}
        <div className="w-full space-y-2 bg-slate-50/80 p-3.5 sm:p-4 rounded-xl border border-slate-200/80">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1.5">Results</div>
          
          {type === 'age' && (
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-600">Exact Age</span>
              <span className="text-lg sm:text-xl font-extrabold text-violet-600 tabular-nums">{results.years}y {results.months}m {results.days}d</span>
            </div>
          )}

          {type === 'date' && (
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-600">Difference</span>
              <span className="text-lg sm:text-xl font-extrabold text-violet-600 tabular-nums">{results.days} days</span>
            </div>
          )}

          {(type === 'hours' || type === 'time') && (
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-600">Duration</span>
              <span className="text-lg sm:text-xl font-extrabold text-violet-600 tabular-nums">{results.hours}h {results.minutes}m</span>
            </div>
          )}

          {type === 'gpa' && (
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-600">Your GPA</span>
              <span className="text-xl sm:text-2xl font-extrabold text-violet-600 tabular-nums">{results.gpa}</span>
            </div>
          )}

          {type === 'grade' && (
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-600">Needed on Final</span>
              <span className="text-xl sm:text-2xl font-extrabold text-violet-600 tabular-nums">{results.needed}%</span>
            </div>
          )}

          {type === 'concrete' && (
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                <div className="text-[10px] text-slate-500">Volume</div>
                <div className="text-sm sm:text-base font-extrabold text-violet-600 tabular-nums">{results.yards} yd³</div>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                <div className="text-[10px] text-slate-500">80lb Bags</div>
                <div className="text-sm sm:text-base font-bold text-slate-900 tabular-nums">{results.bags80} bags</div>
              </div>
            </div>
          )}

          {type === 'password' && (
            <div className="flex flex-col">
              <span className="text-[11px] text-slate-500 mb-1">Generated Password</span>
              <span className="text-sm font-mono font-bold text-violet-600 break-all text-center bg-white border border-slate-200 p-2.5 rounded-lg w-full">{results.password}</span>
            </div>
          )}

          {type === 'conversion' && convType === 'length' && (
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white p-2 rounded-lg border border-slate-200 text-center">
                <div className="text-[10px] text-slate-500">in → cm</div>
                <div className="text-xs font-bold text-violet-600 tabular-nums">{results.cm} cm</div>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200 text-center">
                <div className="text-[10px] text-slate-500">ft → m</div>
                <div className="text-xs font-bold text-violet-600 tabular-nums">{results.m} m</div>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200 text-center">
                <div className="text-[10px] text-slate-500">mi → km</div>
                <div className="text-xs font-bold text-violet-600 tabular-nums">{results.km} km</div>
              </div>
            </div>
          )}

          {type === 'conversion' && convType === 'weight' && (
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white p-2 rounded-lg border border-slate-200 text-center">
                <div className="text-[10px] text-slate-500">lb → kg</div>
                <div className="text-xs font-bold text-violet-600 tabular-nums">{results.kg} kg</div>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200 text-center">
                <div className="text-[10px] text-slate-500">oz → g</div>
                <div className="text-xs font-bold text-violet-600 tabular-nums">{results.g} g</div>
              </div>
            </div>
          )}

          {type === 'subnet' && (
            <div className="text-center text-xs text-slate-500 italic py-2">
              Simplified view for quick reference.
            </div>
          )}
        </div>
      </div>
    </CalculatorLayout>
  );
};

export default OtherCalculator;
