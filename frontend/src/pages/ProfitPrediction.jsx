import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import SearchableSelect from '../components/SearchableSelect';
import {
  Calculator,
  Cpu,
  AlertCircle,
  RotateCcw,
  Sparkles,
  MapPin,
  Printer,
  Sprout,
  Droplets
} from 'lucide-react';

export default function ProfitPrediction() {
  const navigate = useNavigate();

  const initialForm = {
    farmer_name: '',
    state_id: '',
    state: '',
    land_area: '',
    soil_type: 'Alluvial',
    season: 'Kharif',
    water_availability: 'Moderate',
    crop_type: 'Rice',
    seed_cost: '',
    fertilizer_cost: '',
    pesticide_cost: '',
    labor_cost: '',
    irrigation_cost: '',
    machinery_cost: '',
    transportation_cost: '',
    expected_yield: '',
    market_price: '',
  };

  const [form, setForm] = useState(initialForm);
  const [statesList, setStatesList] = useState([]);
  const [loadingStates, setLoadingStates] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const soilTypes = ['Alluvial', 'Black', 'Red', 'Clay', 'Sandy', 'Loamy'];
  const seasons = ['Kharif', 'Rabi', 'Zaid'];
  const waterOptions = ['Low', 'Moderate', 'High'];
  const cropTypes = [
    'Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane',
    'Groundnut', 'Soybean', 'Chilli', 'Tomato', 'Potato',
    'Mustard', 'Sunflower', 'Chickpea (Gram)', 'Pigeon Pea (Tur)',
    'Onion', 'Garlic', 'Turmeric', 'Banana', 'Barley', 'Sorghum (Jowar)'
  ];

  // Fetch all 28 States + 8 Union Territories on mount
  useEffect(() => {
    const fetchStates = async () => {
      try {
        setLoadingStates(true);
        const res = await api.get('/api/locations/states');
        setStatesList(res.data.states || []);
      } catch {
        setError('Failed to load Indian States & Union Territories.');
      } finally {
        setLoadingStates(false);
      }
    };
    fetchStates();
  }, []);

  const handleStateChange = (selectedStateId, option) => {
    setForm((prev) => ({
      ...prev,
      state_id: selectedStateId,
      state: option ? option.label : '',
    }));
    setFieldErrors((prev) => ({ ...prev, state: '' }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const loadSample = () => {
    setForm({
      farmer_name: 'Rajesh Kumar',
      state_id: 'punjab',
      state: 'Punjab',
      land_area: '5',
      soil_type: 'Alluvial',
      season: 'Rabi',
      water_availability: 'Moderate',
      crop_type: 'Wheat',
      seed_cost: '4500',
      fertilizer_cost: '8000',
      pesticide_cost: '3500',
      labor_cost: '12000',
      irrigation_cost: '4000',
      machinery_cost: '15000',
      transportation_cost: '3000',
      expected_yield: '40',
      market_price: '2275',
    });
    setFieldErrors({});
    setResult(null);
    setError('');
  };

  const handleReset = () => {
    setForm(initialForm);
    setFieldErrors({});
    setResult(null);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    const errors = {};

    if (!form.farmer_name.trim()) {
      errors.farmer_name = 'Farmer name is required.';
    }
    if (!form.state_id || !form.state) {
      errors.state = 'Please select a State or Union Territory.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError('Please complete all required fields including State / Union Territory.');
      return;
    }

    const numericFields = [
      'land_area', 'seed_cost', 'fertilizer_cost', 'pesticide_cost',
      'labor_cost', 'irrigation_cost', 'machinery_cost',
      'transportation_cost', 'expected_yield', 'market_price'
    ];

    for (const field of numericFields) {
      const val = parseFloat(form[field]);
      if (isNaN(val) || val < 0) {
        setError(`Please enter a valid non-negative number for ${field.replace('_', ' ')}.`);
        return;
      }
    }

    if (parseFloat(form.land_area) <= 0) {
      setError('Land Area must be greater than 0.');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        farmer_name: form.farmer_name.trim(),
        location: form.state,
        country: 'India',
        state: form.state,
        water_availability: form.water_availability,
        land_area: parseFloat(form.land_area),
        soil_type: form.soil_type,
        season: form.season,
        crop_type: form.crop_type,
        seed_cost: parseFloat(form.seed_cost),
        fertilizer_cost: parseFloat(form.fertilizer_cost),
        pesticide_cost: parseFloat(form.pesticide_cost),
        labor_cost: parseFloat(form.labor_cost),
        irrigation_cost: parseFloat(form.irrigation_cost),
        machinery_cost: parseFloat(form.machinery_cost),
        transportation_cost: parseFloat(form.transportation_cost),
        expected_yield: parseFloat(form.expected_yield),
        market_price: parseFloat(form.market_price),
      };

      const res = await api.post('/api/predict', payload);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to submit prediction. Please check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  const stateOptions = statesList.map((s) => ({
    value: s.id,
    label: s.name,
    badge: s.type,
  }));

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 print:hidden">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Crop Profitability Prediction</h1>
            <p className="text-sm text-gray-600 mt-1">
              Select your State / Union Territory, farm parameters, and expenses to compute profit/loss &amp; ML projections
            </p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={loadSample}
              className="px-4 py-2 bg-primary-50 text-primary-700 hover:bg-primary-100 border border-primary-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-primary-600" />
              Fill Sample Wheat Data
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 bg-white text-gray-700 hover:bg-gray-100 border border-gray-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Form
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-xl flex items-center gap-3 print:hidden">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Prediction Results Banner */}
        {result && (
          <div className="mb-10 bg-white rounded-3xl p-8 border border-primary-200 shadow-xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-5 mb-6 gap-4">
              <div>
                <span className="text-xs font-semibold uppercase text-primary-600 tracking-wider">
                  FarmProfit Profitability Report
                </span>
                <h2 className="text-2xl font-black text-gray-900 mt-0.5">
                  {result.crop_type} Evaluation ({result.season} Season, {result.land_area} Acres)
                </h2>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600 mt-1.5">
                  <span><strong>Farmer:</strong> {result.farmer_name}</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-primary-600" />
                    <strong>State / UT:</strong> {result.state || result.location}
                  </span>
                  <span><strong>Water:</strong> {result.water_availability}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-4 py-2 rounded-2xl text-sm font-black tracking-wide ${
                    result.profit_status === 'PROFIT'
                      ? 'bg-green-100 text-green-800 border border-green-300'
                      : result.profit_status === 'LOSS'
                      ? 'bg-red-100 text-red-800 border border-red-300'
                      : 'bg-gray-100 text-gray-800 border border-gray-300'
                  }`}
                >
                  STATUS: {result.profit_status}
                </span>
              </div>
            </div>

            {/* Calculations Breakdown Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
              <div className="p-5 bg-gray-50 rounded-2xl border border-gray-200">
                <div className="text-xs font-semibold text-gray-500 uppercase">Total Farming Expenses</div>
                <div className="text-2xl font-black text-gray-900 mt-2">
                  ₹{result.total_cost.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </div>
                <div className="text-xs text-gray-500 mt-1">Sum of all 7 operational cost parameters</div>
              </div>

              <div className="p-5 bg-primary-50 rounded-2xl border border-primary-200">
                <div className="text-xs font-semibold text-primary-800 uppercase">Expected Revenue</div>
                <div className="text-2xl font-black text-primary-900 mt-2">
                  ₹{result.expected_revenue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </div>
                <div className="text-xs text-primary-700 mt-1">
                  {result.expected_yield} units × ₹{result.market_price}
                </div>
              </div>

              <div
                className={`p-5 rounded-2xl border ${
                  result.predicted_profit >= 0
                    ? 'bg-green-50 border-green-200 text-green-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                <div className="text-xs font-semibold uppercase">
                  Net Authoritative {result.predicted_profit >= 0 ? 'Profit' : 'Loss'}
                </div>
                <div className="text-3xl font-black mt-2">
                  ₹{result.predicted_profit.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </div>
                <div className="text-xs mt-1">Formula: Expected Revenue − Total Cost</div>
              </div>
            </div>

            {/* Machine Learning Model Estimate Comparison */}
            {result.ml_predicted_profit !== null && result.ml_predicted_profit !== undefined && (
              <div className="p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-100 text-blue-700 rounded-xl">
                    <Cpu className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 text-sm">
                      Machine Learning Engine Projection
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5">
                      Evaluated using trained Scikit-learn Random Forest model on numeric farm &amp; cost features.
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-semibold text-blue-700 uppercase">ML Predicted Profit</div>
                  <div className="text-xl font-black text-blue-900">
                    ₹{Number(result.ml_predicted_profit).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </div>
                </div>
              </div>
            )}

            {/* State-based Crop Recommendations */}
            {result.recommended_crops && result.recommended_crops.length > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Sprout className="w-4 h-4 text-primary-600" />
                  Recommended Crops for {result.state || result.location} ({result.soil_type} Soil • {result.season} • {result.water_availability} Water)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {result.recommended_crops.map((rec, idx) => (
                    <div key={idx} className="p-3.5 bg-primary-50/50 rounded-2xl border border-primary-200 text-xs">
                      <div className="font-bold text-gray-900 text-sm">{rec.crop_type}</div>
                      <div className="text-primary-700 font-semibold mt-0.5">
                        Est. Baseline Profit: ₹{Number(rec.estimated_baseline_profit).toLocaleString()}
                      </div>
                      <div className="text-gray-500 mt-1 text-[11px]">{rec.reason}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-3 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold text-xs hover:bg-gray-100 flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                Save / Print PDF Report
              </button>
              <button
                type="button"
                onClick={() => navigate('/history')}
                className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold text-xs hover:bg-gray-100"
              >
                View in History
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="px-5 py-2.5 rounded-xl bg-primary-600 text-white font-semibold text-xs hover:bg-primary-700 shadow-sm"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-8 sm:p-10 border border-gray-200 shadow-sm space-y-8 print:hidden">

          {/* Section 1: Farmer & State / UT Location */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3 mb-5 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary-600" />
              1. Farmer &amp; Location Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Farmer Name *
                </label>
                <input
                  type="text"
                  required
                  name="farmer_name"
                  value={form.farmer_name}
                  onChange={handleChange}
                  placeholder="e.g. Ramesh Patel"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              {/* Single Location Field: State / Union Territory Searchable Dropdown */}
              <SearchableSelect
                label="State / Union Territory"
                required
                options={stateOptions}
                value={form.state_id}
                onChange={handleStateChange}
                loading={loadingStates}
                placeholder="Search & select State or UT..."
                searchPlaceholder="Search all 28 States & 8 UTs..."
                error={fieldErrors.state}
              />

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Land Area (Acres) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  name="land_area"
                  value={form.land_area}
                  onChange={handleChange}
                  placeholder="e.g. 5"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Crop, Soil, Season & Water */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3 mb-5">
              2. Crop, Soil, Season &amp; Water Availability
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Crop Type *
                </label>
                <select
                  name="crop_type"
                  value={form.crop_type}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                >
                  {cropTypes.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Soil Type *
                </label>
                <select
                  name="soil_type"
                  value={form.soil_type}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                >
                  {soilTypes.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Cultivation Season *
                </label>
                <select
                  name="season"
                  value={form.season}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                >
                  {seasons.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5 text-blue-600" />
                  Water Availability *
                </label>
                <select
                  name="water_availability"
                  value={form.water_availability}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                >
                  {waterOptions.map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Cost Breakdown (7 Parameters) */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3 mb-5">
              3. Itemized Farming Expenses (₹ INR)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Seed Cost (₹) *
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  required
                  name="seed_cost"
                  value={form.seed_cost}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Fertilizer Cost (₹) *
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  required
                  name="fertilizer_cost"
                  value={form.fertilizer_cost}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Pesticide Cost (₹) *
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  required
                  name="pesticide_cost"
                  value={form.pesticide_cost}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Labor Cost (₹) *
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  required
                  name="labor_cost"
                  value={form.labor_cost}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Irrigation Cost (₹) *
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  required
                  name="irrigation_cost"
                  value={form.irrigation_cost}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Machinery Cost (₹) *
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  required
                  name="machinery_cost"
                  value={form.machinery_cost}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Transportation Cost (₹) *
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  required
                  name="transportation_cost"
                  value={form.transportation_cost}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Harvest & Market Returns */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3 mb-5">
              4. Expected Yield &amp; Market Price
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Expected Harvest Yield (Units / Quintals / Tons) *
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  required
                  name="expected_yield"
                  value={form.expected_yield}
                  onChange={handleChange}
                  placeholder="e.g. 50"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Market Selling Price per Unit (₹) *
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  required
                  name="market_price"
                  value={form.market_price}
                  onChange={handleChange}
                  placeholder="e.g. 2100"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3.5 bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-primary-600/30 flex items-center gap-2 disabled:opacity-50 transition-all"
            >
              <Calculator className="w-4 h-4" />
              {loading ? 'Evaluating Formulas & ML Models...' : 'Calculate Predicted Profit & Loss'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
