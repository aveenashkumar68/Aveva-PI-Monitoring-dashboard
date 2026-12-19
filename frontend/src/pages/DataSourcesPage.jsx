import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Database, Layers } from 'lucide-react';
import { api } from '../services/api';

export function DataSourcesPage({ onSourceChanged }) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await api.getDataSourceStatus();
      setStatus(res);
    } catch (err) {
      console.error('Failed to load data source status:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSelect = async (name) => {
    try {
      const updated = await api.setActiveDataSource(name);
      setStatus(updated);
      onSourceChanged?.();
    } catch (err) {
      console.error('Failed to switch data source:', err);
    }
  };

  return (
    <div className="space-y-6">
      {loading ? (
        <div className="text-sm text-slate-400">Loading data sources...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(status?.availableSources || []).map((src) => {
            const isActive = status.activeSource === src.name;
            return (
              <div
                key={src.name}
                className={`p-6 space-y-4 ${isActive ? 'card-navy' : 'card-surface'}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`rounded-xl p-2.5 ${isActive ? 'bg-white/10 text-[#F97316]' : 'bg-[#F6F8FB] text-[#051D3B]'}`}>
                      {src.name === 'Simulator' ? <Database className="h-5 w-5" /> : <Layers className="h-5 w-5" />}
                    </div>
                    <div>
                      <h2 className="text-base font-bold">{src.name}</h2>
                      <span className={`text-xs ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>{src.status}</span>
                    </div>
                  </div>
                  {isActive && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F97316] px-2.5 py-0.5 text-xs font-semibold text-white">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Active
                    </span>
                  )}
                </div>

                <p className={`text-xs leading-relaxed ${isActive ? 'text-slate-200' : 'text-slate-600'}`}>
                  {src.description}
                </p>

                <div className="pt-1">
                  <button
                    onClick={() => handleSelect(src.name)}
                    disabled={isActive}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                      isActive
                        ? 'bg-white/15 text-white/60 cursor-default'
                        : 'bg-[#051D3B] text-white hover:bg-[#0b2a52]'
                    }`}
                  >
                    {isActive ? 'Currently Active' : `Select ${src.name}`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
