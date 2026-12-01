import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, X, Loader2 } from 'lucide-react';

export default function SearchableSelect({
  label,
  required = false,
  options = [],
  value = '',
  onChange,
  placeholder = 'Select an option...',
  searchPlaceholder = 'Search...',
  loading = false,
  disabled = false,
  error = '',
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
    if (!open) {
      setQuery('');
    }
  }, [open]);

  const selectedOption = options.find((o) => o.value === value || o.label === value);

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(query.trim().toLowerCase()) ||
    (o.badge && o.badge.toLowerCase().includes(query.trim().toLowerCase()))
  );

  const handleSelect = (opt) => {
    onChange(opt.value, opt);
    setOpen(false);
    setQuery('');
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('', null);
  };

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <button
        type="button"
        disabled={disabled || loading}
        onClick={() => !disabled && !loading && setOpen((prev) => !prev)}
        className={`w-full px-4 py-2.5 rounded-xl border text-sm text-left flex items-center justify-between gap-2 bg-white transition-all ${
          disabled
            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
            : error
            ? 'border-red-400 ring-1 ring-red-400'
            : open
            ? 'border-primary-500 ring-2 ring-primary-500'
            : 'border-gray-300 hover:border-primary-400'
        }`}
      >
        <span className={`truncate ${selectedOption ? 'text-gray-900 font-medium' : 'text-gray-400'}`}>
          {loading ? 'Loading...' : selectedOption ? selectedOption.label : placeholder}
        </span>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {loading ? (
            <Loader2 className="w-4 h-4 text-primary-600 animate-spin" />
          ) : (
            <>
              {selectedOption && !disabled && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={handleClear}
                  onKeyDown={(e) => e.key === 'Enter' && handleClear(e)}
                  title="Clear selection"
                  className="p-0.5 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50"
                >
                  <X className="w-3.5 h-3.5" />
                </span>
              )}
              <ChevronDown
                className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180 text-primary-600' : ''}`}
              />
            </>
          )}
        </div>
      </button>

      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}

      {open && !disabled && (
        <div className="absolute z-50 mt-1.5 w-full bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden">
          {/* Search box */}
          <div className="p-2 border-b border-gray-100 bg-gray-50">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              />
            </div>
          </div>

          {/* Options list */}
          <ul className="max-h-60 overflow-y-auto divide-y divide-gray-50 py-1">
            {filtered.length > 0 ? (
              filtered.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <li key={opt.value}>
                    <button
                      type="button"
                      onClick={() => handleSelect(opt)}
                      className={`w-full px-4 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-primary-50 transition-colors ${
                        isSelected ? 'bg-primary-50 text-primary-800 font-bold' : 'text-gray-700'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {opt.badge && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold flex-shrink-0 ${
                            opt.badge === 'Union Territory'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-green-50 text-green-700 border border-green-200'
                          }`}
                        >
                          {opt.badge === 'Union Territory' ? 'UT' : 'State'}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })
            ) : (
              <li className="px-4 py-4 text-center text-xs text-gray-400">
                No matching results found.
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
