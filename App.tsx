import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import Layout from './components/Layout';
import Home from './pages/Home';
import ToolsHub from './pages/ToolsHub';
import Products from './pages/Products';
import StaticPage from './pages/StaticPage';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import ProductDetails from './pages/ProductDetails';
import Compare from './pages/Compare';
import AdminDashboard from './pages/AdminDashboard';
import Sitemap from './pages/Sitemap';

// Calculators
import EMICalculator from './pages/calculators/EMICalculator';
import SIPCalculator from './pages/calculators/SIPCalculator';
import GSTCalculator from './pages/calculators/GSTCalculator';
import FDCalculator from './pages/calculators/FDCalculator';
import RDCalculator from './pages/calculators/RDCalculator';
import LumpsumCalculator from './pages/calculators/LumpsumCalculator';
import InflationCalculator from './pages/calculators/InflationCalculator';
import IncomeTaxCalculator from './pages/calculators/IncomeTaxCalculator';
import RetirementCalculator from './pages/calculators/RetirementCalculator';
import ROICalculator from './pages/calculators/ROICalculator';
import GovernmentSchemeCalculator from './pages/calculators/GovernmentSchemeCalculator';
import BusinessCalculator from './pages/calculators/BusinessCalculator';
import PersonalPlanningCalculator from './pages/calculators/PersonalPlanningCalculator';
import SimpleInterestCalculator from './pages/calculators/SimpleInterestCalculator';
import MathCalculator from './pages/calculators/MathCalculator';
import HealthFitnessCalculator from './pages/calculators/HealthFitnessCalculator';
import OtherCalculator from './pages/calculators/OtherCalculator';
import DynamicCalculator from './pages/calculators/DynamicCalculator';
import ImportantCalculators from './pages/calculators/ImportantCalculators';
import ExtendedCalculators from './pages/calculators/ExtendedCalculators';
import Trending2026Calculators from './pages/calculators/Trending2026Calculators';

const App = () => {
  return (
    <BrowserRouter>
      <Toaster position="top-center" richColors />
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tools" element={<ToolsHub />} />
          <Route path="/tools/:categorySlug" element={<ToolsHub />} />
          <Route path="/sitemap" element={<Sitemap />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/admin" element={<AdminDashboard />} />

          {/* Product Routes for SEO */}
          <Route path="/products" element={<Products />} />
          <Route path="/products/:categorySlug" element={<Products />} />
          <Route path="/product/:productSlug" element={<ProductDetails />} />
          <Route path="/links" element={<Navigate to="/admin" replace />} />
          <Route path="/cuelinks" element={<Navigate to="/admin" replace />} />

          {/* Blog Routes */}
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />

          {/* Loan Calculators */}
          <Route path="/calculator/emi-calculator" element={<EMICalculator type="default" />} />
          <Route path="/calculator/home-loan-calculator" element={<EMICalculator type="home" />} />
          <Route path="/calculator/car-loan-calculator" element={<EMICalculator type="car" />} />
          <Route path="/calculator/personal-loan-calculator" element={<EMICalculator type="personal" />} />
          <Route path="/calculator/education-loan-calculator" element={<EMICalculator type="education" />} />
          <Route path="/calculator/loan-prepayment-calculator" element={<ImportantCalculators type="loan-prepayment" />} />
          <Route path="/calculator/loan-balance-transfer-calculator" element={<ExtendedCalculators type="loan-balance-transfer" />} />
          <Route path="/calculator/loan-affordability-calculator" element={<ExtendedCalculators type="loan-affordability" />} />

          <Route path="/calculator/mortgage-calculator" element={<EMICalculator type="home" />} />
          <Route path="/calculator/loan-calculator" element={<EMICalculator type="default" />} />
          <Route path="/calculator/auto-loan-calculator" element={<EMICalculator type="car" />} />
          <Route path="/calculator/payment-calculator" element={<EMICalculator type="default" />} />
          <Route path="/calculator/amortization-calculator" element={<EMICalculator type="default" />} />

          {/* Investment Calculators */}
          <Route path="/calculator/sip-calculator" element={<SIPCalculator variant="normal" />} />
          <Route path="/calculator/step-up-sip-calculator" element={<SIPCalculator variant="step-up" />} />
          <Route path="/calculator/investment-calculator" element={<SIPCalculator variant="normal" />} />
          <Route path="/calculator/lumpsum-calculator" element={<LumpsumCalculator />} />
          <Route path="/calculator/swp-calculator" element={<ImportantCalculators type="swp" />} />
          <Route path="/calculator/fd-calculator" element={<FDCalculator />} />
          <Route path="/calculator/rd-calculator" element={<RDCalculator />} />
          <Route path="/calculator/ppf-calculator" element={<GovernmentSchemeCalculator type="ppf" />} />
          <Route path="/calculator/ssy-calculator" element={<GovernmentSchemeCalculator type="ssy" />} />
          <Route path="/calculator/nps-calculator" element={<ImportantCalculators type="nps" />} />
          <Route path="/calculator/epf-calculator" element={<ImportantCalculators type="epf" />} />
          <Route path="/calculator/retirement-calculator" element={<RetirementCalculator />} />
          <Route path="/calculator/compound-interest-calculator" element={<ExtendedCalculators type="compound-interest" />} />
          <Route path="/calculator/simple-interest-calculator" element={<SimpleInterestCalculator />} />
          <Route path="/calculator/interest-calculator" element={<SimpleInterestCalculator />} />
          <Route path="/calculator/cagr-calculator" element={<ExtendedCalculators type="cagr" />} />
          <Route path="/calculator/inflation-calculator" element={<InflationCalculator />} />

          {/* Tax & Salary Calculators */}
          <Route path="/calculator/income-tax-calculator" element={<IncomeTaxCalculator />} />
          <Route path="/calculator/gst-calculator" element={<GSTCalculator />} />
          <Route path="/calculator/sales-tax-calculator" element={<GSTCalculator />} />
          <Route path="/calculator/hra-calculator" element={<ImportantCalculators type="hra" />} />
          <Route path="/calculator/salary-calculator" element={<ExtendedCalculators type="salary" />} />
          <Route path="/calculator/gratuity-calculator" element={<ImportantCalculators type="gratuity" />} />
          <Route path="/calculator/tds-calculator" element={<ExtendedCalculators type="tds" />} />
          <Route path="/calculator/advance-tax-calculator" element={<ExtendedCalculators type="advance-tax" />} />

          {/* Shopping, Card & Personal Planning Calculators */}
          <Route path="/calculator/cashback-calculator" element={<ImportantCalculators type="cashback" />} />
          <Route path="/calculator/discount-calculator" element={<ImportantCalculators type="discount" />} />
          <Route path="/calculator/discount-gst-calculator" element={<ExtendedCalculators type="discount-gst" />} />
          <Route path="/calculator/unit-price-calculator" element={<ImportantCalculators type="unit-price" />} />
          <Route path="/calculator/split-bill-calculator" element={<ImportantCalculators type="split-bill" />} />
          <Route path="/calculator/forex-markup-calculator" element={<ImportantCalculators type="forex-markup" />} />
          <Route path="/calculator/savings-goal-calculator" element={<ExtendedCalculators type="savings-goal" />} />
          <Route path="/calculator/emergency-fund-calculator" element={<PersonalPlanningCalculator type="emergency-fund" />} />
          <Route path="/calculator/credit-card-payoff-calculator" element={<ImportantCalculators type="credit-card-payoff" />} />

          {/* Business & Wealth Calculators */}
          <Route path="/calculator/roi-calculator" element={<ROICalculator />} />
          <Route path="/calculator/interest-rate-calculator" element={<ROICalculator />} />
          <Route path="/calculator/profit-loss-calculator" element={<ExtendedCalculators type="profit-loss" />} />
          <Route path="/calculator/margin-calculator" element={<BusinessCalculator type="margin" />} />
          <Route path="/calculator/markup-calculator" element={<ExtendedCalculators type="markup" />} />
          <Route path="/calculator/break-even-calculator" element={<BusinessCalculator type="break-even" />} />
          <Route path="/calculator/brokerage-calculator" element={<ExtendedCalculators type="brokerage" />} />
          <Route path="/calculator/stamp-duty-calculator" element={<ExtendedCalculators type="stamp-duty" />} />
          <Route path="/calculator/gold-investment-calculator" element={<ExtendedCalculators type="gold-investment" />} />
          <Route path="/calculator/fuel-cost-calculator" element={<ExtendedCalculators type="fuel-cost" />} />
          <Route path="/calculator/percentage-calculator" element={<ExtendedCalculators type="percentage" />} />
          <Route path="/calculator/net-worth-calculator" element={<PersonalPlanningCalculator type="net-worth" />} />
          <Route path="/calculator/rent-vs-buy-calculator" element={<ExtendedCalculators type="rent-vs-buy" />} />
          <Route path="/calculator/math-calculator" element={<MathCalculator />} />
          <Route path="/calculator/finance-calculator" element={<MathCalculator />} />

          {/* Health & Fitness Calculators */}
          <Route path="/calculator/bmi-calculator" element={<HealthFitnessCalculator type="bmi" />} />
          <Route path="/calculator/calorie-calculator" element={<HealthFitnessCalculator type="calorie" />} />
          <Route path="/calculator/body-fat-calculator" element={<HealthFitnessCalculator type="body-fat" />} />
          <Route path="/calculator/bmr-calculator" element={<HealthFitnessCalculator type="bmr" />} />
          <Route path="/calculator/ideal-weight-calculator" element={<HealthFitnessCalculator type="ideal-weight" />} />
          <Route path="/calculator/pace-calculator" element={<HealthFitnessCalculator type="pace" />} />
          <Route path="/calculator/pregnancy-calculator" element={<HealthFitnessCalculator type="pregnancy" />} />
          <Route path="/calculator/pregnancy-conception-calculator" element={<HealthFitnessCalculator type="conception" />} />
          <Route path="/calculator/due-date-calculator" element={<HealthFitnessCalculator type="due-date" />} />

          {/* Other Utility Calculators */}
          <Route path="/calculator/age-calculator" element={<OtherCalculator type="age" />} />
          <Route path="/calculator/date-calculator" element={<OtherCalculator type="date" />} />
          <Route path="/calculator/time-calculator" element={<OtherCalculator type="time" />} />
          <Route path="/calculator/hours-calculator" element={<OtherCalculator type="hours" />} />
          <Route path="/calculator/gpa-calculator" element={<OtherCalculator type="gpa" />} />
          <Route path="/calculator/grade-calculator" element={<OtherCalculator type="grade" />} />
          <Route path="/calculator/concrete-calculator" element={<OtherCalculator type="concrete" />} />
          <Route path="/calculator/subnet-calculator" element={<OtherCalculator type="subnet" />} />
          <Route path="/calculator/password-generator" element={<OtherCalculator type="password" />} />
          <Route path="/calculator/conversion-calculator" element={<OtherCalculator type="conversion" />} />

          {/* Trending 2026 SEO Calculators & Tools */}
          <Route path="/calculator/new-tax-regime-2026-calculator" element={<Trending2026Calculators type="new-tax-regime-2026" />} />
          <Route path="/calculator/crypto-tax-india-calculator" element={<Trending2026Calculators type="crypto-tax-india" />} />
          <Route path="/calculator/freelancer-44ada-tax-calculator" element={<Trending2026Calculators type="freelancer-44ada-tax" />} />
          <Route path="/calculator/salary-hike-calculator" element={<Trending2026Calculators type="salary-hike" />} />
          <Route path="/calculator/ai-token-cost-calculator" element={<Trending2026Calculators type="ai-token-cost" />} />
          <Route path="/calculator/youtube-earnings-calculator" element={<Trending2026Calculators type="youtube-earnings" />} />
          <Route path="/calculator/saas-roi-calculator" element={<Trending2026Calculators type="saas-roi" />} />
          <Route path="/calculator/ecommerce-profit-calculator" element={<Trending2026Calculators type="ecommerce-profit" />} />
          <Route path="/calculator/gst-itc-calculator" element={<Trending2026Calculators type="gst-itc" />} />
          <Route path="/calculator/fire-number-calculator" element={<Trending2026Calculators type="fire-number" />} />
          <Route path="/calculator/sip-delay-cost-calculator" element={<Trending2026Calculators type="sip-delay-cost" />} />
          <Route path="/calculator/no-cost-emi-calculator" element={<Trending2026Calculators type="no-cost-emi" />} />
          <Route path="/calculator/credit-card-rewards-calculator" element={<Trending2026Calculators type="credit-card-rewards" />} />
          <Route path="/calculator/ev-vs-petrol-calculator" element={<Trending2026Calculators type="ev-vs-petrol" />} />
          <Route path="/calculator/solar-rooftop-roi-calculator" element={<Trending2026Calculators type="solar-rooftop-roi" />} />
          <Route path="/calculator/protein-macro-calculator" element={<Trending2026Calculators type="protein-macro" />} />

          {/* Fallback for any additional dynamic calculator slugs */}
          <Route path="/calculator/:slug" element={<DynamicCalculator />} />

          {/* Company, Trust & Legal Pages */}
          <Route path="/about" element={<StaticPage type="about" />} />
          <Route path="/faq" element={<StaticPage type="faq" />} />
          <Route path="/contact" element={<StaticPage type="contact" />} />
          <Route path="/privacy" element={<StaticPage type="privacy" />} />
          <Route path="/terms" element={<StaticPage type="terms" />} />
          <Route path="/disclaimer" element={<StaticPage type="disclaimer" />} />
          <Route path="/affiliate-disclosure" element={<StaticPage type="affiliate-disclosure" />} />
          <Route path="/cookie-policy" element={<StaticPage type="cookie-policy" />} />

          {/* Fallbacks */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
};

export default App;