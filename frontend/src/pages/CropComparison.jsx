import { useState, useEffect } from 'react';
import api from '../api/axios';
import { TWENTY_CROPS_DATA } from '../data/cropsData';
import {
  Scale,
  Plus,
  Trash2,
  Trophy,
  AlertCircle,
  Sparkles,
  Droplets,
  Clock,
  Layers,
  Search
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

export default function CropComparison() {
  const [allCropsData, setAllCropsData] = useState(TWENTY_CROPS_DATA);
  const [crops, setCrops] = useState(TWENTY_CROPS_DATA.slice(0, 4));
  const [comparisonResults, setComparisonResults] = useState(null);
  const [bestCrop, setBestCrop] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCatalog, setShowCatalog] = useState(true);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [seasonFilter, setSeasonFilter] = useState('ALL');

  useEffect(() => {
    const loadCropsFromDb = async () => {
      try {
        const res = await api.get('/crops/');
        if (Array.isArray(res.data) && res.data.length > 0) {
          setAllCropsData(res.data);
          setCrops(res.data.slice(0, 4));
        }
      } catch {
        // Fallback to local 20-crop reference if request fails
      }
    };
    loadCropsFromDb();
  }, []);

  const getCropMeta = (cropName) =>
    allCropsData.find((c) => c.crop_type === cropName) || allCropsData[0];

  const handleSelectCropChange = (index, newCropType) => {
    const template = getCropMeta(newCropType);
    setCrops((prev) => {
      const updated = [...prev];
      updated[index] = { ...template };
      return updated;
    });
  };

  const addCrop = () => {
    if (crops.length >= allCropsData.length) {
      alert(`All ${allCropsData.length} crops are already added.`);
      return;
    }
    const unused =
      allCropsData.find((c) => !crops.some((x) => x.crop_type === c.crop_type)) ||
      allCropsData[0];
    setCrops((prev) => [...prev, { ...unused }]);
  };

  const removeCrop = (index) => {
    if (crops.length <= 1) {
      alert('At least one crop is required for evaluation.');
      return;
    }
    setCrops((prev) => prev.filter((_, i) => i !== index));
  };

  const updateCropField = (index, field, value) => {
    setCrops((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const runComparisonAPI = async (cropList) => {
    setError('');
    setLoading(true);
    try {
      const formatted = cropList.map((c) => ({
        crop_type: c.crop_type,
        seed_cost: parseFloat(c.seed_cost) || 0,
        fertilizer_cost: parseFloat(c.fertilizer_cost) || 0,
        pesticide_cost: parseFloat(c.pesticide_cost) || 0,
        labor_cost: parseFloat(c.labor_cost) || 0,
        irrigation_cost: parseFloat(c.irrigation_cost) || 0,
        machinery_cost: parseFloat(c.machinery_cost) || 0,
        transportation_cost: parseFloat(c.transportation_cost) || 0,
        expected_yield: parseFloat(c.expected_yield) || 0,
        market_price: parseFloat(c.market_price) || 0,
      }));

      const res = await api.post('/ml/compare', { crops: formatted });
      setComparisonResults(res.data.results);
      setBestCrop(res.data.best_crop);
    } catch (err) {
      setError(err.response?.data?.detail || 'Comparison failed. Verify your cost parameters.');
    } finally {
      setLoading(false);
    }
  };

  const handleCompare = async (e) => {
    e.preventDefault();
    await runComparisonAPI(crops);
  };

  const handleCompareAll20 = async () => {
    const all20 = allCropsData.map((c) => ({ ...c }));
    setCrops(all20);
    await runComparisonAPI(all20);
  };

  const handlePresetSeason = async (seasonKey) => {
    const filtered = allCropsData.filter((c) =>
      c.season.toLowerCase().includes(seasonKey.toLowerCase())
    ).slice(0, 6);
    setCrops(filtered);
    await runComparisonAPI(filtered);
  };

  const filteredCatalog = allCropsData.filter((c) => {
    const matchesSearch =
      c.crop_type.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      c.ideal_soil.toLowerCase().includes(catalogSearch.toLowerCase());
    const matchesSeason =
      seasonFilter === 'ALL' || c.season.toLowerCase().includes(seasonFilter.toLowerCase());
    return matchesSearch && matchesSeason;
  });

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary-600">
              20-Crop Decision Support
            </span>
            <h1 className="text-3xl font-extrabold text-gray-900 mt-0.5">
              20-Crop Profitability Comparison
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Compare up to 20 crops with full agronomic profiles, baseline input costs, and net profit projections
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCompareAll20}
              disabled={loading}
              className="px-4 py-2 bg-primary-700 text-white hover:bg-primary-800 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md"
            >
              <Sparkles className="w-4 h-4" />
              Compare All 20 Crops
            </button>
            <button
              type="button"
              onClick={() => handlePresetSeason('Kharif')}
              disabled={loading}
              className="px-3.5 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl text-xs font-semibold shadow-sm"
            >
              Kharif Preset
            </button>
            <button
              type="button"
              onClick={() => handlePresetSeason('Rabi')}
              disabled={loading}
              className="px-3.5 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl text-xs font-semibold shadow-sm"
            >
              Rabi Preset
            </button>
            <button
              type="button"
              onClick={addCrop}
              className="px-4 py-2 bg-primary-600 text-white hover:bg-primary-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md"
            >
              <Plus className="w-4 h-4" />
              Add Crop ({crops.length}/20)
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Comparison Results Section */}
        {comparisonResults && (
          <div className="mb-10 bg-white rounded-3xl p-6 sm:p-8 border border-primary-200 shadow-xl">
            <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-500 text-white rounded-2xl shadow-md">
                  <Trophy className="w-8 h-8" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase text-green-700 tracking-wider">
                    Highest Estimated Profit ({comparisonResults.length} Crops Evaluated)
                  </span>
                  <h3 className="text-2xl font-black text-gray-900 mt-0.5">
                    {bestCrop} yields the highest estimated profit
                  </h3>
                  <p className="text-xs text-gray-600 mt-1">
                    {getCropMeta(bestCrop).notes}
                  </p>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-xs font-semibold text-gray-500 block">Ideal Season &amp; Soil</span>
                <span className="text-sm font-bold text-green-800">
                  {getCropMeta(bestCrop).season} • {getCropMeta(bestCrop).ideal_soil}
                </span>
              </div>
            </div>

            {/* Chart */}
            <div className="mb-8">
              <h4 className="text-lg font-bold text-gray-900 mb-4">
                Profit, Revenue &amp; Cost Comparison Chart
              </h4>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={comparisonResults}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="crop_type" stroke="#6b7280" fontSize={11} angle={comparisonResults.length > 8 ? -25 : 0} textAnchor={comparisonResults.length > 8 ? 'end' : 'middle'} height={comparisonResults.length > 8 ? 60 : 30} />
                    <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(val) => `₹${val}`} />
                    <Tooltip formatter={(value) => `₹${Number(value).toLocaleString()}`} />
                    <Legend />
                    <Bar dataKey="estimated_profit" name="Estimated Profit (₹)" fill="#16a34a" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expected_revenue" name="Expected Revenue (₹)" fill="#2563eb" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="total_cost" name="Total Cost (₹)" fill="#dc2626" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Comparison Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-gray-700 text-xs uppercase tracking-wider font-semibold border-b border-gray-100">
                  <tr>
                    <th className="py-3 px-4">Crop Name</th>
                    <th className="py-3 px-4">Season / Soil</th>
                    <th className="py-3 px-4">Expected Yield</th>
                    <th className="py-3 px-4">Total Cost</th>
                    <th className="py-3 px-4">Expected Revenue</th>
                    <th className="py-3 px-4">Estimated Profit</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {[...comparisonResults]
                    .sort((a, b) => b.estimated_profit - a.estimated_profit)
                    .map((r, i) => {
                      const meta = getCropMeta(r.crop_type);
                      return (
                        <tr
                          key={i}
                          className={
                            r.crop_type === bestCrop
                              ? 'bg-green-50/70 font-semibold'
                              : 'hover:bg-gray-50/60'
                          }
                        >
                          <td className="py-3.5 px-4 text-gray-900 flex items-center gap-2">
                            {r.crop_type}
                            {r.crop_type === bestCrop && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] bg-green-600 text-white font-bold">
                                #1 BEST
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-gray-500">
                            <div>{meta.season}</div>
                            <div>{meta.ideal_soil}</div>
                          </td>
                          <td className="py-3.5 px-4 text-gray-800">
                            {r.expected_yield} {meta.yield_unit}
                          </td>
                          <td className="py-3.5 px-4 text-gray-800">
                            ₹{r.total_cost.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 text-blue-700">
                            ₹{r.expected_revenue.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`font-bold ${
                                r.estimated_profit >= 0 ? 'text-green-700' : 'text-red-600'
                              }`}
                            >
                              ₹{r.estimated_profit.toLocaleString()}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                r.profitability_status === 'PROFIT'
                                  ? 'bg-green-100 text-green-800'
                                  : r.profitability_status === 'LOSS'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {r.profitability_status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Custom Scenario Inputs */}
        <form onSubmit={handleCompare} className="space-y-6 mb-14">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              Active Comparison Cards ({crops.length} Selected)
            </h2>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 transition-all disabled:opacity-50"
            >
              <Scale className="w-4 h-4" />
              {loading ? 'Comparing...' : 'Run Comparative Analysis'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {crops.map((crop, idx) => {
              const meta = getCropMeta(crop.crop_type);
              return (
                <div
                  key={idx}
                  className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm relative"
                >
                  <div className="flex justify-between items-center pb-3 border-b border-gray-100 mb-4">
                    <span className="text-xs font-bold text-primary-600 uppercase">
                      Crop #{idx + 1} • {meta.season}
                    </span>
                    {crops.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCrop(idx)}
                        className="p-1 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50"
                        title="Remove Crop"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Agronomic summary pill */}
                  <div className="mb-3 p-2.5 bg-primary-50/70 rounded-xl border border-primary-100 text-[11px] text-primary-900 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-primary-600" />
                      <span><strong>Soil:</strong> {meta.ideal_soil}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-primary-600" /> {meta.duration_days}
                      </span>
                      <span className="flex items-center gap-1">
                        <Droplets className="w-3 h-3 text-blue-600" /> {meta.water_requirement}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Crop Selection</label>
                      <select
                        value={crop.crop_type}
                        onChange={(e) => handleSelectCropChange(idx, e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold text-gray-900 bg-white"
                      >
                        {allCropsData.map((c) => (
                          <option key={c.crop_type} value={c.crop_type}>
                            {c.crop_type} ({c.season})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-gray-600 mb-1">Seed Cost (₹)</label>
                        <input
                          type="number"
                          min="0"
                          value={crop.seed_cost}
                          onChange={(e) => updateCropField(idx, 'seed_cost', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-xl border border-gray-300 font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-600 mb-1">Fertilizer (₹)</label>
                        <input
                          type="number"
                          min="0"
                          value={crop.fertilizer_cost}
                          onChange={(e) => updateCropField(idx, 'fertilizer_cost', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-xl border border-gray-300 font-medium"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-gray-600 mb-1">Pesticide (₹)</label>
                        <input
                          type="number"
                          min="0"
                          value={crop.pesticide_cost}
                          onChange={(e) => updateCropField(idx, 'pesticide_cost', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-xl border border-gray-300 font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-600 mb-1">Labor (₹)</label>
                        <input
                          type="number"
                          min="0"
                          value={crop.labor_cost}
                          onChange={(e) => updateCropField(idx, 'labor_cost', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-xl border border-gray-300 font-medium"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-gray-600 mb-1">Irrigation</label>
                        <input
                          type="number"
                          min="0"
                          value={crop.irrigation_cost}
                          onChange={(e) => updateCropField(idx, 'irrigation_cost', e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-xl border border-gray-300 font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-600 mb-1">Machinery</label>
                        <input
                          type="number"
                          min="0"
                          value={crop.machinery_cost}
                          onChange={(e) => updateCropField(idx, 'machinery_cost', e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-xl border border-gray-300 font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-600 mb-1">Transport</label>
                        <input
                          type="number"
                          min="0"
                          value={crop.transportation_cost}
                          onChange={(e) =>
                            updateCropField(idx, 'transportation_cost', e.target.value)
                          }
                          className="w-full px-2.5 py-1.5 rounded-xl border border-gray-300 font-medium"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100">
                      <div>
                        <label className="block font-bold text-primary-700 mb-1">
                          Yield ({meta.yield_unit})
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={crop.expected_yield}
                          onChange={(e) => updateCropField(idx, 'expected_yield', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-xl border border-primary-300 bg-primary-50/50 font-bold"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-primary-700 mb-1">
                          Price / Unit (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={crop.market_price}
                          onChange={(e) => updateCropField(idx, 'market_price', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-xl border border-primary-300 bg-primary-50/50 font-bold"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </form>

        {/* Complete 20-Crop Reference Catalog */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b border-gray-100">
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900">
                Complete 20-Crop Agronomic &amp; Economic Directory
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Reference guide with ideal soil, season, growth duration, water requirements, and baseline economics
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCatalog(!showCatalog)}
              className="text-xs font-bold text-primary-600 hover:underline"
            >
              {showCatalog ? 'Hide Directory' : 'Show Directory'}
            </button>
          </div>

          {showCatalog && (
            <>
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Search crop name or soil type..."
                    className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <select
                  value={seasonFilter}
                  onChange={(e) => setSeasonFilter(e.target.value)}
                  className="px-3 py-2 text-xs font-semibold rounded-xl border border-gray-300 bg-gray-50"
                >
                  <option value="ALL">All Seasons</option>
                  <option value="Kharif">Kharif</option>
                  <option value="Rabi">Rabi</option>
                  <option value="Zaid">Zaid</option>
                  <option value="Annual">Annual</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-gray-600">
                  <thead className="bg-gray-50 text-gray-700 uppercase font-bold border-b border-gray-200">
                    <tr>
                      <th className="py-3 px-4">#</th>
                      <th className="py-3 px-4">Crop</th>
                      <th className="py-3 px-4">Season</th>
                      <th className="py-3 px-4">Ideal Soil</th>
                      <th className="py-3 px-4">Duration</th>
                      <th className="py-3 px-4">Water Req.</th>
                      <th className="py-3 px-4">Baseline Cost</th>
                      <th className="py-3 px-4">Baseline Yield &amp; Price</th>
                      <th className="py-3 px-4">Agronomic Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredCatalog.map((c, idx) => {
                      const totalCost =
                        c.seed_cost +
                        c.fertilizer_cost +
                        c.pesticide_cost +
                        c.labor_cost +
                        c.irrigation_cost +
                        c.machinery_cost +
                        c.transportation_cost;
                      return (
                        <tr key={c.crop_type} className="hover:bg-primary-50/30">
                          <td className="py-3 px-4 font-bold text-gray-400">{idx + 1}</td>
                          <td className="py-3 px-4 font-bold text-gray-900">{c.crop_type}</td>
                          <td className="py-3 px-4">{c.season}</td>
                          <td className="py-3 px-4">{c.ideal_soil}</td>
                          <td className="py-3 px-4 whitespace-nowrap">{c.duration_days}</td>
                          <td className="py-3 px-4">{c.water_requirement}</td>
                          <td className="py-3 px-4 font-semibold text-gray-800">
                            ₹{totalCost.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {c.expected_yield} {c.yield_unit} @ ₹{c.market_price.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-gray-500 max-w-xs">{c.notes}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
