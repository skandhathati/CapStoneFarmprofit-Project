import { Calculator, Cpu, Target, Award, Database, Layers, CheckCircle } from 'lucide-react';

export default function About() {
  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-primary-600 font-semibold tracking-wide uppercase text-sm">About FarmProfit</span>
          <h1 className="text-4xl font-extrabold text-gray-900 mt-2">
            AI-Based Agricultural Profitability Prediction & Decision Support System
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Bridging financial accuracy with modern machine learning to protect farmers against unexpected operational losses.
          </p>
        </div>

        {/* Mission Card */}
        <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm mb-12">
          <div className="flex items-center gap-3 mb-4">
            <Target className="w-7 h-7 text-primary-600" />
            <h2 className="text-2xl font-bold text-gray-900">Project Mission & Objectives</h2>
          </div>
          <p className="text-gray-700 leading-relaxed">
            Agricultural profitability is frequently compromised because cultivation decisions are based solely on expected harvest yield rather than comprehensive cost analysis. Fluctuating seed costs, machinery rentals, irrigation power tariffs, manual labor rates, and volatile commodity market prices create unseen deficits.
          </p>
          <p className="mt-3 text-gray-700 leading-relaxed">
            <strong>FarmProfit</strong> was engineered to provide clear, actionable pre-cultivation intelligence. By gathering exhaustive input costs, applying authoritative arithmetic formulas, and evaluating trends using trained Machine Learning models, FarmProfit equips farmers to choose the right crops and minimize financial risks before planting a single seed.
          </p>
        </div>

        {/* Authoritative Financial Formulas */}
        <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm mb-12">
          <div className="flex items-center gap-3 mb-6">
            <Calculator className="w-7 h-7 text-primary-600" />
            <h2 className="text-2xl font-bold text-gray-900">Authoritative Financial Formulas</h2>
          </div>
          <p className="text-gray-600 mb-6">
            Unlike opaque systems that output arbitrary figures, FarmProfit uses exact financial models as the primary authoritative source of truth:
          </p>

          <div className="space-y-4">
            <div className="p-4 bg-primary-50 rounded-xl border border-primary-200">
              <span className="font-bold text-primary-900 block text-base mb-1">1. Total Farming Expenses (Cost)</span>
              <code className="text-sm text-primary-800 bg-white px-3 py-1.5 rounded-lg border border-primary-300 block font-mono">
                Total Farming Cost = Seed Cost + Fertilizer Cost + Pesticide Cost + Labor Cost + Irrigation Cost + Machinery Cost + Transportation Cost
              </code>
            </div>

            <div className="p-4 bg-primary-50 rounded-xl border border-primary-200">
              <span className="font-bold text-primary-900 block text-base mb-1">2. Expected Revenue</span>
              <code className="text-sm text-primary-800 bg-white px-3 py-1.5 rounded-lg border border-primary-300 block font-mono">
                Expected Revenue = Expected Yield × Market Price per Unit
              </code>
            </div>

            <div className="p-4 bg-primary-50 rounded-xl border border-primary-200">
              <span className="font-bold text-primary-900 block text-base mb-1">3. Net Predicted Profit / Loss</span>
              <code className="text-sm text-primary-800 bg-white px-3 py-1.5 rounded-lg border border-primary-300 block font-mono">
                Predicted Profit = Expected Revenue − Total Farming Cost
              </code>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="p-4 bg-green-50 border border-green-200 rounded-xl text-center">
              <div className="text-green-800 font-bold text-lg">PROFIT</div>
              <div className="text-xs text-green-700 mt-1">When Expected Revenue &gt; Total Cost</div>
            </div>
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-center">
              <div className="text-red-800 font-bold text-lg">LOSS</div>
              <div className="text-xs text-red-700 mt-1">When Expected Revenue &lt; Total Cost</div>
            </div>
            <div className="p-4 bg-gray-100 border border-gray-300 rounded-xl text-center">
              <div className="text-gray-800 font-bold text-lg">BREAK-EVEN</div>
              <div className="text-xs text-gray-700 mt-1">When Expected Revenue = Total Cost</div>
            </div>
          </div>
        </div>

        {/* Machine Learning Pipeline */}
        <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm mb-12">
          <div className="flex items-center gap-3 mb-6">
            <Cpu className="w-7 h-7 text-primary-600" />
            <h2 className="text-2xl font-bold text-gray-900">Machine Learning Architecture</h2>
          </div>
          <p className="text-gray-700 leading-relaxed mb-6">
            FarmProfit integrates actual Scikit-learn regression models to provide an additional estimate and capture complex interactions between farm land area, cost proportions, and commodity market prices.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="p-5 border border-gray-200 rounded-xl bg-gray-50">
              <div className="font-bold text-gray-900 text-lg mb-2">Linear Regression</div>
              <p className="text-sm text-gray-600">
                Models linear baselines and relationships between input expenses and final revenue yield.
              </p>
            </div>
            <div className="p-5 border border-gray-200 rounded-xl bg-gray-50">
              <div className="font-bold text-gray-900 text-lg mb-2">Decision Tree Regressor</div>
              <p className="text-sm text-gray-600">
                Captures non-linear thresholds and step-wise variations across diverse land sizes and expense bands.
              </p>
            </div>
            <div className="p-5 border border-primary-300 bg-primary-50 rounded-xl">
              <div className="font-bold text-primary-900 text-lg mb-2 flex items-center justify-between">
                Random Forest
                <span className="text-xs bg-primary-600 text-white px-2 py-0.5 rounded-full">Top Performer</span>
              </div>
              <p className="text-sm text-primary-800">
                Ensemble of 100 decision trees mitigating overfitting with robust variance reduction.
              </p>
            </div>
          </div>

          <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl mb-6">
            <div className="font-semibold text-amber-800 text-sm">Transparent Synthetic Dataset Disclaimer</div>
            <p className="text-xs text-amber-700 mt-1">
              In accordance with academic rigor, the ML pipeline initial training leverages a 2,000-sample synthetic agricultural dataset generated strictly from our authoritative mathematical formulas with Gaussian noise. Models are saved via Joblib and continuously evaluated on MAE, MSE, RMSE, and R² Score.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <div className="text-xs text-gray-500 font-semibold uppercase">MAE</div>
              <div className="text-sm font-bold text-gray-800 mt-1">Mean Absolute Error</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <div className="text-xs text-gray-500 font-semibold uppercase">MSE</div>
              <div className="text-sm font-bold text-gray-800 mt-1">Mean Squared Error</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <div className="text-xs text-gray-500 font-semibold uppercase">RMSE</div>
              <div className="text-sm font-bold text-gray-800 mt-1">Root Mean Squared</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <div className="text-xs text-gray-500 font-semibold uppercase">R² Score</div>
              <div className="text-sm font-bold text-gray-800 mt-1">Coefficient of Determ.</div>
            </div>
          </div>
        </div>

        {/* Technology Stack Grid */}
        <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <Layers className="w-7 h-7 text-primary-600" />
            <h2 className="text-2xl font-bold text-gray-900">Full-Stack Technology Stack</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="space-y-3">
              <h3 className="font-bold text-gray-900 border-b pb-1">Frontend Layer</h3>
              <p className="text-gray-600"><strong>React.js &amp; Vite:</strong> High-performance reactive interface.</p>
              <p className="text-gray-600"><strong>Tailwind CSS:</strong> Modern, responsive green-and-white theme.</p>
              <p className="text-gray-600"><strong>Recharts:</strong> Interactive SVG visualization charts.</p>
              <p className="text-gray-600"><strong>Axios &amp; React Router:</strong> REST communication and protected routing.</p>
            </div>
            <div className="space-y-3">
              <h3 className="font-bold text-gray-900 border-b pb-1">Backend &amp; ML Layer</h3>
              <p className="text-gray-600"><strong>Python &amp; FastAPI:</strong> High-throughput asynchronous REST APIs.</p>
              <p className="text-gray-600"><strong>SQLAlchemy ORM &amp; SQLite:</strong> Structured local relational persistence.</p>
              <p className="text-gray-600"><strong>Scikit-learn, Pandas &amp; NumPy:</strong> Regressors, pipeline preprocessing.</p>
              <p className="text-gray-600"><strong>Passlib &amp; PyJWT:</strong> Secure password hashing and token management.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
