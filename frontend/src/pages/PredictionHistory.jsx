import { useState, useEffect } from 'react';
import api from '../api/axios';
import { 
  History, 
  Trash2, 
  Eye, 
  Filter, 
  Calendar, 
  Sprout, 
  AlertCircle, 
  CheckCircle2, 
  XCircle,
  X,
  FileSpreadsheet,
  Printer,
  MapPin
} from 'lucide-react';

export default function PredictionHistory() {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');
  const [activeModal, setActiveModal] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const cropTypes = [
    'ALL', 'Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane',
    'Groundnut', 'Soybean', 'Chilli', 'Tomato', 'Potato',
    'Mustard', 'Sunflower', 'Chickpea (Gram)', 'Pigeon Pea (Tur)',
    'Onion', 'Garlic', 'Turmeric', 'Banana', 'Barley', 'Sorghum (Jowar)'
  ];

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const url = selectedCrop !== 'ALL' ? `/predictions/?crop=${selectedCrop}` : '/predictions/';
      const res = await api.get(url);
      setPredictions(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load prediction history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [selectedCrop]);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/predictions/${id}`);
      setPredictions((prev) => prev.filter((p) => p.id !== id));
      setDeleteId(null);
      if (activeModal && activeModal.id === id) {
        setActiveModal(null);
      }
    } catch (err) {
      alert('Failed to delete prediction record.');
    }
  };

  // Filter predictions further by date if dateFilter is provided
  const filteredPredictions = predictions.filter((p) => {
    if (!dateFilter) return true;
    const itemDate = new Date(p.created_at).toISOString().split('T')[0];
    return itemDate === dateFilter;
  });

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Prediction History</h1>
            <p className="text-sm text-gray-600 mt-1">Audit log of all saved farm profitability calculations</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-primary-100 text-primary-800 font-bold px-3 py-1.5 rounded-xl">
              {filteredPredictions.length} Records Found
            </span>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Filter Controls Bar */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <label className="text-xs font-bold text-gray-700 uppercase">Crop Filter:</label>
              <select
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
                className="text-xs font-semibold px-3 py-2 rounded-xl border border-gray-300 bg-gray-50 focus:ring-2 focus:ring-primary-500"
              >
                {cropTypes.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              <label className="text-xs font-bold text-gray-700 uppercase">Date Filter:</label>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-gray-300 bg-gray-50 focus:ring-2 focus:ring-primary-500"
              />
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter('')}
                  className="text-xs text-red-500 hover:underline font-semibold"
                >
                  Clear Date
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Records Table */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-500">
              <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-sm">Fetching your history records...</p>
            </div>
          ) : filteredPredictions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-gray-700 text-xs uppercase tracking-wider font-semibold border-b border-gray-100">
                  <tr>
                    <th className="py-3 px-6">ID / Date</th>
                    <th className="py-3 px-6">Farmer &amp; Location</th>
                    <th className="py-3 px-6">Crop / Season / Soil</th>
                    <th className="py-3 px-6">Land Area</th>
                    <th className="py-3 px-6">Total Expenses</th>
                    <th className="py-3 px-6">Expected Rev.</th>
                    <th className="py-3 px-6">Net Profit</th>
                    <th className="py-3 px-6">Status</th>
                    <th className="py-3 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredPredictions.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50/60">
                      <td className="py-4 px-6">
                        <div className="font-bold text-gray-900">#{p.id}</div>
                        <div className="text-xs text-gray-500">{new Date(p.created_at).toLocaleDateString()}</div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-semibold text-gray-900">{p.farmer_name}</div>
                        <div className="text-xs text-gray-500">
                          {p.state || p.location}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-semibold text-gray-900">{p.crop_type}</span>
                        <div className="text-xs text-gray-500">{p.season} • {p.soil_type}</div>
                      </td>
                      <td className="py-4 px-6 font-medium text-gray-700">{p.land_area} Acres</td>
                      <td className="py-4 px-6 font-medium text-gray-800">₹{p.total_cost.toLocaleString()}</td>
                      <td className="py-4 px-6 font-medium text-green-700">₹{p.expected_revenue.toLocaleString()}</td>
                      <td className="py-4 px-6">
                        <span className={`font-bold ${p.predicted_profit >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                          ₹{p.predicted_profit.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            p.profit_status === 'PROFIT'
                              ? 'bg-green-100 text-green-800'
                              : p.profit_status === 'LOSS'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {p.profit_status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveModal(p)}
                            title="View Full Itemized Breakdown"
                            className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteId(p.id)}
                            title="Delete Record"
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-gray-500">
              <Sprout className="w-10 h-10 text-gray-400 mx-auto mb-2" />
              <p className="text-base font-semibold text-gray-700">No prediction records match the criteria.</p>
              <p className="text-xs text-gray-400 mt-1">Adjust your filters or submit a new calculation.</p>
            </div>
          )}
        </div>

        {/* Detail Modal */}
        {activeModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-600 rounded-full bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="border-b border-gray-100 pb-4 mb-6">
                <span className="text-xs font-bold text-primary-600 uppercase">Record #{activeModal.id} Details</span>
                <h3 className="text-2xl font-black text-gray-900 mt-0.5">
                  {activeModal.crop_type} ({activeModal.season} Season)
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Farmer: {activeModal.farmer_name} | Date: {new Date(activeModal.created_at).toLocaleString()}
                </p>
                <p className="text-xs text-gray-700 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-primary-600" />
                  <strong>State / UT:</strong>{' '}
                  {activeModal.state || activeModal.location}
                </p>
              </div>

              {/* Financial Summary */}
              <div className="grid grid-cols-3 gap-4 mb-6 text-center">
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200">
                  <span className="text-xs text-gray-500 font-semibold uppercase">Total Cost</span>
                  <div className="text-lg font-black text-gray-900 mt-1">₹{activeModal.total_cost.toLocaleString()}</div>
                </div>
                <div className="p-4 bg-primary-50 rounded-2xl border border-primary-200">
                  <span className="text-xs text-primary-800 font-semibold uppercase">Expected Rev.</span>
                  <div className="text-lg font-black text-primary-900 mt-1">₹{activeModal.expected_revenue.toLocaleString()}</div>
                </div>
                <div className={`p-4 rounded-2xl border ${activeModal.predicted_profit >= 0 ? 'bg-green-50 border-green-200 text-green-900' : 'bg-red-50 border-red-200 text-red-900'}`}>
                  <span className="text-xs font-semibold uppercase">Net Profit</span>
                  <div className="text-lg font-black mt-1">₹{activeModal.predicted_profit.toLocaleString()}</div>
                </div>
              </div>

              {/* 7 Cost Parameters Breakdown */}
              <h4 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider">Itemized Cost Breakdown</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs mb-6">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="text-gray-500 block">Seed Cost</span>
                  <span className="font-bold text-gray-800 text-sm">₹{activeModal.seed_cost.toLocaleString()}</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="text-gray-500 block">Fertilizer Cost</span>
                  <span className="font-bold text-gray-800 text-sm">₹{activeModal.fertilizer_cost.toLocaleString()}</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="text-gray-500 block">Pesticide Cost</span>
                  <span className="font-bold text-gray-800 text-sm">₹{activeModal.pesticide_cost.toLocaleString()}</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="text-gray-500 block">Labor Cost</span>
                  <span className="font-bold text-gray-800 text-sm">₹{activeModal.labor_cost.toLocaleString()}</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="text-gray-500 block">Irrigation Cost</span>
                  <span className="font-bold text-gray-800 text-sm">₹{activeModal.irrigation_cost.toLocaleString()}</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="text-gray-500 block">Machinery Cost</span>
                  <span className="font-bold text-gray-800 text-sm">₹{activeModal.machinery_cost.toLocaleString()}</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="text-gray-500 block">Transportation</span>
                  <span className="font-bold text-gray-800 text-sm">₹{activeModal.transportation_cost.toLocaleString()}</span>
                </div>
                <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                  <span className="text-blue-600 block">Expected Yield</span>
                  <span className="font-bold text-blue-900 text-sm">{activeModal.expected_yield} Units</span>
                </div>
                <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                  <span className="text-blue-600 block">Market Price / Unit</span>
                  <span className="font-bold text-blue-900 text-sm">₹{activeModal.market_price.toLocaleString()}</span>
                </div>
              </div>

              {activeModal.ml_predicted_profit !== null && activeModal.ml_predicted_profit !== undefined && (
                <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl flex justify-between items-center text-xs">
                  <span className="font-semibold text-indigo-900">Machine Learning Random Forest Prediction:</span>
                  <span className="font-black text-indigo-900 text-sm">₹{Number(activeModal.ml_predicted_profit).toLocaleString()}</span>
                </div>
              )}

              <div className="mt-6 flex justify-end gap-3 print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  Print / Save PDF Report
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-5 py-2.5 bg-gray-800 hover:bg-gray-900 text-white rounded-xl text-xs font-bold"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteId && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center">
              <Trash2 className="w-10 h-10 text-red-500 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-gray-900">Delete Prediction Record?</h3>
              <p className="text-xs text-gray-500 mt-2">
                Are you sure you want to delete prediction #{deleteId}? This action cannot be reversed.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteId(null)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(deleteId)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
