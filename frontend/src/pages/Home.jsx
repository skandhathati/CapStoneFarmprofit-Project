import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Sprout, 
  TrendingUp, 
  BarChart3, 
  Cpu, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  DollarSign, 
  Scale, 
  History 
} from 'lucide-react';

export default function Home() {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: <TrendingUp className="w-8 h-8 text-primary-600" />,
      title: "Accurate Profit & Loss Prediction",
      desc: "Calculate precise financial outcomes considering seed, fertilizer, labor, machinery, irrigation, and transit costs against expected yield."
    },
    {
      icon: <Cpu className="w-8 h-8 text-primary-600" />,
      title: "AI & Machine Learning Engine",
      desc: "Trained regressors (Random Forest, Decision Trees, Linear Regression) providing data-backed profitability projections."
    },
    {
      icon: <Scale className="w-8 h-8 text-primary-600" />,
      title: "Multi-Crop Comparison",
      desc: "Compare profitability metrics across rice, wheat, maize, cotton, and more to identify the most lucrative crop before planting."
    },
    {
      icon: <BarChart3 className="w-8 h-8 text-primary-600" />,
      title: "Dynamic Farm Analytics",
      desc: "Visualize your revenue vs. expense breakdowns, crop-wise performance, and monthly trends using live interactive charts."
    },
    {
      icon: <History className="w-8 h-8 text-primary-600" />,
      title: "Prediction History",
      desc: "Maintain a complete audit log of all season predictions with detailed itemized breakdowns and instant record management."
    },
    {
      icon: <ShieldCheck className="w-8 h-8 text-primary-600" />,
      title: "Secure & Reliable",
      desc: "JWT-authenticated personal workspace ensuring your agricultural financial data stays confidential and persistent."
    }
  ];

  const steps = [
    { step: "01", title: "Input Farm Parameters", desc: "Enter soil type, land area, season, and detailed cost estimates." },
    { step: "02", title: "Dual-Engine Evaluation", desc: "System runs rigorous financial formulas alongside ML model predictions." },
    { step: "03", title: "Instant Decision Support", desc: "Review revenue, net profit/loss status, and crop comparison recommendations." }
  ];

  return (
    <div className="bg-gradient-to-b from-primary-50 via-white to-gray-50 min-h-screen">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 text-primary-800 font-semibold text-sm mb-6 border border-primary-200 shadow-sm">
          <Sprout className="w-4 h-4 text-primary-600" />
          Next-Gen Agricultural Decision Support
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight">
          Smart Farming, <span className="text-primary-600">Guaranteed Profitability</span>
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          High crop production doesn't always translate to high profits. FarmProfit empowers farmers to analyze expenses, predict yields, and forecast exact financial profit or loss before cultivation.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to={isAuthenticated ? "/predict" : "/register"}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-base shadow-lg shadow-primary-600/30 transition-all transform hover:-translate-y-0.5"
          >
            Start Predicting Now
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to="/about"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-white hover:bg-gray-50 text-gray-700 font-semibold text-base border border-gray-300 shadow-sm transition-all"
          >
            Learn About Model & Methodology
          </Link>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="bg-primary-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-primary-300">10+</div>
            <div className="text-sm sm:text-base text-primary-100 mt-1">Crops Supported</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-primary-300">6</div>
            <div className="text-sm sm:text-base text-primary-100 mt-1">Soil Types Analyzed</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-primary-300">3</div>
            <div className="text-sm sm:text-base text-primary-100 mt-1">Evaluated ML Models</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-primary-300">100%</div>
            <div className="text-sm sm:text-base text-primary-100 mt-1">Transparent Calculations</div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-gray-900">Comprehensive Pre-Cultivation Analytics</h2>
          <p className="mt-4 text-gray-600 text-base">
            Every input cost matters. FarmProfit considers real farming operational parameters so you never risk uncalculated losses.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <div key={i} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="p-3 bg-primary-50 rounded-xl w-fit mb-5">
                {f.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow Section */}
      <section className="bg-gray-100 py-20 border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-gray-900">How FarmProfit Works</h2>
            <p className="mt-4 text-gray-600">Three simple steps to protect your farming margins.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <div key={i} className="bg-white p-8 rounded-2xl relative shadow-sm">
                <div className="text-5xl font-black text-primary-200 mb-4">{s.step}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-gray-600 text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="max-w-5xl mx-auto px-4 py-20 text-center">
        <div className="bg-gradient-to-r from-primary-700 to-primary-900 text-white rounded-3xl p-10 sm:p-14 shadow-xl">
          <h2 className="text-3xl sm:text-4xl font-bold">Ready to Maximize Your Crop Yield & Profits?</h2>
          <p className="mt-4 text-primary-100 max-w-xl mx-auto text-base">
            Join FarmProfit today to plan your next harvest with data-backed financial certainty.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              to={isAuthenticated ? "/dashboard" : "/register"}
              className="px-8 py-3.5 rounded-xl bg-white text-primary-800 font-bold hover:bg-primary-50 shadow-md transition-all"
            >
              {isAuthenticated ? "Go to Dashboard" : "Create Free Account"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
