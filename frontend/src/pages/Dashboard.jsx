import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  ArrowRight,
  PlusCircle,
  AlertCircle,
  Sprout,
  CheckCircle2,
  XCircle,
  Layers,
  Palette
} from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

const DASHBOARD_THEMES = {
  ivory: {
    id: 'ivory',
    label: 'Classic Ivory',
    swatch: '#f8faf7',
    wrapper: 'bg-[#f8faf7]',
    card: 'bg-white border-stone-200/90',
    tableHead: 'bg-stone-50 text-stone-600',
    divider: 'divide-stone-100',
  },
  sage: {
    id: 'sage',
    label: 'Soft Sage',
    swatch: '#edf4ef',
    wrapper: 'bg-[#edf4ef]',
    card: 'bg-white border-emerald-200/70',
    tableHead: 'bg-emerald-50/60 text-emerald-900/70',
    divider: 'divide-emerald-50',
  },
  sand: {
    id: 'sand',
    label: 'Warm Linen',
    swatch: '#f7f4ed',
    wrapper: 'bg-[#f7f4ed]',
    card: 'bg-white border-amber-200/70',
    tableHead: 'bg-amber-50/50 text-stone-600',
    divider: 'divide-stone-100',
  },
  slate: {
    id: 'slate',
    label: 'Slate Mist',
    swatch: '#f1f5f9',
    wrapper: 'bg-[#f1f5f9]',
    card: 'bg-white border-slate-200',
    tableHead: 'bg-slate-50 text-slate-600',
    divider: 'divide-slate-100',
  },
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [themeKey, setThemeKey] = useState(() => {
    return localStorage.getItem('farmprofit_dashboard_theme') || 'ivory';
  });

  const activeTheme = DASHBOARD_THEMES[themeKey] || DASHBOARD_THEMES.ivory;

  const handleThemeChange = (key) => {
    setThemeKey(key);
    localStorage.setItem('farmprofit_dashboard_theme', key);
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [resStats, resCharts] = await Promise.all([
        api.get('/dashboard/analytics'),
        api.get('/dashboard/charts'),
      ]);
      setStats(resStats.data);
      setCharts(resCharts.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Classic muted agricultural & financial chart palette
  const COLORS = ['#15803d', '#1e40af', '#b45309', '#0f766e', '#4338ca', '#b91c1c', '#0369a1', '#4d7c0f', '#9a3412', '#475569'];

  if (loading) {
    return (
      <div className={`${activeTheme.wrapper} min-h-[75vh] flex flex-col items-center justify-center text-stone-500 transition-colors duration-300`}>
        <div className="w-10 h-10 border-4 border-emerald-700 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-medium">Loading your farm analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${activeTheme.wrapper} min-h-screen py-12`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="p-6 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-4 text-red-800">
            <AlertCircle className="w-7 h-7 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-base">Unable to load dashboard</h3>
              <p className="text-sm mt-1">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const hasData = stats && stats.total_predictions > 0;

  return (
    <div className={`${activeTheme.wrapper} min-h-screen py-8 transition-colors duration-300`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Classic Header + Background Theme Switcher + Quick Actions */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8 pb-6 border-b border-stone-200/80">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
              Agricultural Overview
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mt-0.5">
              Farmer Dashboard
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              Clear financial summary and crop profitability insights from your saved records
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Overall Dashboard Background Theme Switcher */}
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-stone-200 shadow-sm">
              <Palette className="w-4 h-4 text-stone-500" />
              <span className="text-xs font-medium text-stone-600 hidden sm:inline">Theme:</span>
              <div className="flex items-center gap-1.5">
                {Object.values(DASHBOARD_THEMES).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleThemeChange(t.id)}
                    title={t.label}
                    className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-medium transition-all ${
                      themeKey === t.id
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 font-semibold'
                        : 'text-stone-600 hover:bg-stone-100 border border-transparent'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-stone-300 inline-block"
                      style={{ backgroundColor: t.swatch }}
                    />
                    <span className="hidden md:inline">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <Link
              to="/compare"
              className="px-4 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-xs sm:text-sm font-semibold shadow-sm flex items-center gap-2"
            >
              <Layers className="w-4 h-4 text-stone-500" />
              Compare Crops
            </Link>
            <Link
              to="/predict"
              className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold shadow-sm flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              New Prediction
            </Link>
          </div>
        </div>

        {/* Classic 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className={`${activeTheme.card} p-6 rounded-2xl border shadow-sm hover:shadow transition-shadow`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Total Predictions
              </span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
                <FileText className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-stone-900">
              {stats?.total_predictions || 0}
            </div>
            <p className="text-xs text-stone-500 mt-2">Saved farm evaluations</p>
          </div>

          <div className={`${activeTheme.card} p-6 rounded-2xl border shadow-sm hover:shadow transition-shadow`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Estimated Revenue
              </span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-emerald-800">
              ₹{(stats?.total_revenue || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-emerald-700/80 mt-2">Cumulative expected returns</p>
          </div>

          <div className={`${activeTheme.card} p-6 rounded-2xl border shadow-sm hover:shadow transition-shadow`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Farming Expenses
              </span>
              <div className="p-2 rounded-lg bg-rose-50 text-rose-700">
                <TrendingDown className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-stone-900">
              ₹{(stats?.total_expenses || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-rose-700/80 mt-2">Total input costs allocated</p>
          </div>

          <div className={`${activeTheme.card} p-6 rounded-2xl border shadow-sm hover:shadow transition-shadow`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Avg Predicted Profit
              </span>
              <div className="p-2 rounded-lg bg-blue-50 text-blue-800">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className={`text-2xl sm:text-3xl font-bold ${(stats?.average_profit || 0) >= 0 ? 'text-emerald-800' : 'text-rose-700'}`}>
              ₹{(stats?.average_profit || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-stone-500 mt-2">Per prediction average margin</p>
          </div>
        </div>

        {/* Profitable vs Loss-Making Crop Tags */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          <div className={`${activeTheme.card} p-5 rounded-2xl border shadow-sm`}>
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <h3 className="font-semibold text-sm text-stone-800">Profitable Crops</h3>
            </div>
            {stats?.profitable_crops && stats.profitable_crops.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {stats.profitable_crops.map((crop, idx) => (
                  <span key={idx} className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-xs font-medium">
                    {crop}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-400">No profitable crops recorded yet.</p>
            )}
          </div>

          <div className={`${activeTheme.card} p-5 rounded-2xl border shadow-sm`}>
            <div className="flex items-center gap-2 mb-3">
              <XCircle className="w-4 h-4 text-rose-600" />
              <h3 className="font-semibold text-sm text-stone-800">Loss-Making Crops</h3>
            </div>
            {stats?.loss_making_crops && stats.loss_making_crops.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {stats.loss_making_crops.map((crop, idx) => (
                  <span key={idx} className="px-3 py-1 bg-rose-50 text-rose-800 border border-rose-200 rounded-full text-xs font-medium">
                    {crop}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-400">No loss-making crops recorded.</p>
            )}
          </div>
        </div>

        {/* Dynamic Charts Section */}
        {hasData ? (
          <div className="space-y-6 mb-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* Chart 1: Crop-wise Profit Comparison */}
              <div className={`${activeTheme.card} p-6 rounded-2xl border shadow-sm`}>
                <h3 className="text-base font-bold text-stone-900 mb-4">Crop-wise Profit Comparison</h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={charts?.crop_profit_comparison || []}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e5e4" />
                      <XAxis dataKey="crop" stroke="#78716c" fontSize={12} />
                      <YAxis stroke="#78716c" fontSize={12} tickFormatter={(val) => `₹${val}`} />
                      <Tooltip formatter={(value) => `₹${Number(value).toLocaleString()}`} />
                      <Legend />
                      <Bar dataKey="profit" name="Net Profit (₹)" fill="#15803d" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 2: Revenue vs Expenses Breakdown */}
              <div className={`${activeTheme.card} p-6 rounded-2xl border shadow-sm`}>
                <h3 className="text-base font-bold text-stone-900 mb-4">Revenue vs Expenses by Crop</h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={charts?.crop_profit_comparison || []}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e5e4" />
                      <XAxis dataKey="crop" stroke="#78716c" fontSize={12} />
                      <YAxis stroke="#78716c" fontSize={12} tickFormatter={(val) => `₹${val}`} />
                      <Tooltip formatter={(value) => `₹${Number(value).toLocaleString()}`} />
                      <Legend />
                      <Bar dataKey="revenue" name="Revenue (₹)" fill="#1e40af" radius={[5, 5, 0, 0]} />
                      <Bar dataKey="expenses" name="Expenses (₹)" fill="#b91c1c" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* Chart 3: Monthly Profit Trends */}
              <div className={`${activeTheme.card} p-6 rounded-2xl border shadow-sm`}>
                <h3 className="text-base font-bold text-stone-900 mb-4">Monthly Profit Trends</h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={charts?.monthly_trends || []}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e5e4" />
                      <XAxis dataKey="month" stroke="#78716c" fontSize={12} />
                      <YAxis stroke="#78716c" fontSize={12} tickFormatter={(val) => `₹${val}`} />
                      <Tooltip formatter={(value) => `₹${Number(value).toLocaleString()}`} />
                      <Legend />
                      <Line type="monotone" dataKey="profit" name="Profit Trend (₹)" stroke="#15803d" strokeWidth={2.5} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="revenue" name="Revenue Trend (₹)" stroke="#1e40af" strokeWidth={2} strokeDasharray="4 4" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 4: Crop Selection Analytics */}
              <div className={`${activeTheme.card} p-6 rounded-2xl border shadow-sm`}>
                <h3 className="text-base font-bold text-stone-900 mb-4">Crop Selection Analytics</h3>
                <div className="h-72 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={charts?.crop_profit_comparison || []}
                        dataKey="count"
                        nameKey="crop"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {(charts?.crop_profit_comparison || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </div>
        ) : (
          <div className={`${activeTheme.card} p-12 rounded-2xl border border-dashed text-center mb-8`}>
            <Sprout className="w-11 h-11 text-emerald-700 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-stone-800">No Predictions Recorded Yet</h3>
            <p className="text-sm text-stone-500 max-w-md mx-auto mt-1 mb-6">
              Create your first crop prediction to generate real-time charts, revenue comparisons, and profit analytics.
            </p>
            <Link
              to="/predict"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-700 text-white font-semibold text-sm hover:bg-emerald-800 shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              Make Your First Prediction
            </Link>
          </div>
        )}

        {/* Recent Predictions Table */}
        <div className={`${activeTheme.card} rounded-2xl border shadow-sm overflow-hidden`}>
          <div className="p-6 flex justify-between items-center border-b border-stone-100">
            <div>
              <h3 className="text-base font-bold text-stone-900">Recent Predictions</h3>
              <p className="text-xs text-stone-500 mt-0.5">Last 5 evaluations generated</p>
            </div>
            {hasData && (
              <Link to="/history" className="text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1">
                View All History
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-stone-600">
              <thead className={`${activeTheme.tableHead} text-xs uppercase tracking-wider font-semibold`}>
                <tr>
                  <th className="py-3 px-6">Farmer &amp; State</th>
                  <th className="py-3 px-6">Crop / Season</th>
                  <th className="py-3 px-6">Area</th>
                  <th className="py-3 px-6">Total Cost</th>
                  <th className="py-3 px-6">Expected Rev.</th>
                  <th className="py-3 px-6">Net Profit</th>
                  <th className="py-3 px-6">Status</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${activeTheme.divider}`}>
                {stats?.recent_predictions && stats.recent_predictions.length > 0 ? (
                  stats.recent_predictions.map((p) => (
                    <tr key={p.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-semibold text-stone-900">{p.farmer_name}</div>
                        <div className="text-xs text-stone-500">{p.state || p.location}</div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-semibold text-stone-800">{p.crop_type}</span>
                        <div className="text-xs text-stone-500">{p.season} ({p.soil_type})</div>
                      </td>
                      <td className="py-4 px-6 font-medium text-stone-700">{p.land_area} Acres</td>
                      <td className="py-4 px-6 text-stone-800 font-medium">₹{p.total_cost.toLocaleString()}</td>
                      <td className="py-4 px-6 text-emerald-800 font-medium">₹{p.expected_revenue.toLocaleString()}</td>
                      <td className="py-4 px-6">
                        <span className={`font-bold ${p.predicted_profit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                          ₹{p.predicted_profit.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            p.profit_status === 'PROFIT'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : p.profit_status === 'LOSS'
                              ? 'bg-rose-50 text-rose-800 border border-rose-200'
                              : 'bg-stone-100 text-stone-700 border border-stone-200'
                          }`}
                        >
                          {p.profit_status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-stone-400 text-sm">
                      No records found. Complete a prediction form to populate your history.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
