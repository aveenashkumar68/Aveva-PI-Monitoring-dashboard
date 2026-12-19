import { useEffect, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../services/api';

const TIME_RANGES = [
  { id: '15m', label: 'Last 15 min', minutes: 15 },
  { id: '1h', label: 'Last 1 hour', minutes: 60 },
  { id: '24h', label: 'Last 24 hours', minutes: 1440 },
  { id: 'all', label: 'All Recent', minutes: null },
];

export function AnalyticsPage({ machines }) {
  const [selectedMachine, setSelectedMachine] = useState('');
  const [selectedParam, setSelectedParam] = useState('all');
  const [timeRange, setTimeRange] = useState('1h');
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedMachine && machines?.length > 0) {
      setSelectedMachine(machines[0].machineId);
    }
  }, [machines, selectedMachine]);

  useEffect(() => {
    if (!selectedMachine) return;
    let cancelled = false;
    setLoading(true);

    const rangeDef = TIME_RANGES.find((r) => r.id === timeRange);
    const from = rangeDef?.minutes
      ? new Date(Date.now() - rangeDef.minutes * 60 * 1000).toISOString()
      : undefined;

    api
      .getMachineReadings(selectedMachine, { from, limit: 200 })
      .then((data) => {
        if (!cancelled) setReadings(data);
      })
      .catch((err) => console.error('Analytics fetch failed:', err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedMachine, timeRange]);

  const chartData = readings.map((r) => ({
    ...r,
    timeLabel: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  }));

  return (
    <div className="space-y-6">
      <div className="card-surface p-4 flex flex-wrap items-center gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Machine</label>
          <select
            value={selectedMachine}
            onChange={(e) => setSelectedMachine(e.target.value)}
            className="rounded-xl border border-slate-200 bg-[#F6F8FB] px-3 py-1.5 text-sm font-medium text-[#051D3B]"
          >
            {(machines || []).map((m) => (
              <option key={m.machineId} value={m.machineId}>
                {m.machineId} — {m.machineName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Parameter</label>
          <select
            value={selectedParam}
            onChange={(e) => setSelectedParam(e.target.value)}
            className="rounded-xl border border-slate-200 bg-[#F6F8FB] px-3 py-1.5 text-sm font-medium text-[#051D3B]"
          >
            <option value="all">All Parameters</option>
            <option value="temperature">Temperature (°C)</option>
            <option value="pressure">Pressure (bar)</option>
            <option value="vibration">Vibration (mm/s)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Time Range</label>
          <div className="flex items-center gap-1 rounded-xl bg-[#F6F8FB] p-1">
            {TIME_RANGES.map((r) => (
              <button
                key={r.id}
                onClick={() => setTimeRange(r.id)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                  timeRange === r.id ? 'bg-[#051D3B] text-white' : 'text-slate-600 hover:bg-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card-surface p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-[#051D3B]">
            Telemetry Trend — {selectedMachine || 'Select a machine'}
          </h2>
          {loading && <span className="text-xs font-medium text-[#F97316]">Loading...</span>}
        </div>

        {chartData.length === 0 ? (
          <div className="h-72 flex items-center justify-center text-sm text-slate-400 rounded-xl bg-[#F6F8FB]">
            No readings in the selected time range. Start the Node.js sensor simulator to stream data.
          </div>
        ) : (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="timeLabel" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: 12, fontSize: 12 }} />
                <Legend />
                {(selectedParam === 'all' || selectedParam === 'temperature') && (
                  <Line type="monotone" dataKey="temperature" name="Temperature (°C)" stroke="#051D3B" strokeWidth={2.5} dot={false} />
                )}
                {(selectedParam === 'all' || selectedParam === 'pressure') && (
                  <Line type="monotone" dataKey="pressure" name="Pressure (bar)" stroke="#CBD5E1" strokeWidth={2.5} dot={false} />
                )}
                {(selectedParam === 'all' || selectedParam === 'vibration') && (
                  <Line type="monotone" dataKey="vibration" name="Vibration (mm/s)" stroke="#F97316" strokeWidth={2.5} dot={false} />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="card-surface p-6">
        <h2 className="text-base font-bold text-[#051D3B] mb-3">Recent Stored Readings ({readings.length})</h2>
        <div className="overflow-x-auto max-h-80">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 text-slate-500 uppercase sticky top-0 bg-white">
              <tr>
                <th className="py-2.5 pr-4">Timestamp</th>
                <th className="py-2.5 pr-4">Temperature</th>
                <th className="py-2.5 pr-4">Pressure</th>
                <th className="py-2.5 pr-4">Vibration</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...readings].reverse().slice(0, 50).map((r) => (
                <tr key={r.id || `${r.machineId}-${r.timestamp}`}>
                  <td className="py-2.5 pr-4 text-slate-500 whitespace-nowrap">{new Date(r.timestamp).toLocaleString()}</td>
                  <td className="py-2.5 pr-4 font-mono font-semibold text-[#051D3B]">{r.temperature.toFixed(2)} °C</td>
                  <td className="py-2.5 pr-4 font-mono text-slate-600">{r.pressure.toFixed(2)} bar</td>
                  <td className="py-2.5 pr-4 font-mono font-semibold text-[#F97316]">{r.vibration.toFixed(2)} mm/s</td>
                  <td className="py-2.5 pr-4 text-slate-700">{r.machineStatus}</td>
                  <td className="py-2.5 text-slate-400">{r.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
