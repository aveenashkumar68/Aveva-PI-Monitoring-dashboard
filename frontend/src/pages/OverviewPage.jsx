import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Gauge,
  Server,
  Thermometer,
  Waves,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { HealthBadge } from '../components/StatusBadge';
import { api } from '../services/api';

function TelemetryTrackCard({ machine, featured = false }) {
  const reading = machine.latestReading;
  const tempPct = reading
    ? Math.min(100, Math.round((reading.temperature / (machine.thresholds?.temperature?.critical || 100)) * 100))
    : 0;

  return (
    <Link
      to={`/machines/${machine.machineId}`}
      className={`block p-5 transition-transform hover:-translate-y-0.5 ${
        featured ? 'card-navy' : 'card-surface'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`text-sm font-semibold ${featured ? 'text-white' : 'text-[#051D3B]'}`}>
          {machine.machineName}
        </span>
        <span
          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
            featured ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600'
          }`}
        >
          {machine.machineId}
        </span>
      </div>

      {/* Segmented Pipeline / Telemetry Track matching screenshot */}
      <div className="mt-4 flex items-center gap-2">
        <div className="flex-1 h-1.5 rounded-full bg-slate-200/40 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#F97316] transition-all duration-500"
            style={{ width: `${tempPct}%` }}
          />
        </div>
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F97316] text-white shrink-0">
          <Thermometer className="h-3.5 w-3.5" />
        </div>
        <div
          className={`flex h-7 w-7 items-center justify-center rounded-full shrink-0 ${
            featured ? 'bg-white text-[#051D3B]' : 'bg-[#F97316]/15 text-[#F97316]'
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs">
        <div>
          <div className={featured ? 'text-slate-300' : 'text-slate-400'}>
            {reading ? `${reading.temperature.toFixed(1)} °C • ${reading.pressure.toFixed(1)} bar` : 'Awaiting data'}
          </div>
          <div className={`font-semibold mt-0.5 ${featured ? 'text-white' : 'text-[#051D3B]'}`}>
            {machine.location}
          </div>
        </div>
        <div className="text-right">
          <div className={featured ? 'text-slate-300' : 'text-slate-400'}>Vibration</div>
          <div className={`font-semibold mt-0.5 tabular-nums ${featured ? 'text-white' : 'text-[#051D3B]'}`}>
            {reading ? `${reading.vibration.toFixed(2)} mm/s` : '—'}
          </div>
        </div>
      </div>
    </Link>
  );
}

export function OverviewPage({ summary, machines, searchQuery = '', error }) {
  const [chartMachineId, setChartMachineId] = useState('M001');
  const [chartReadings, setChartReadings] = useState([]);

  const filteredMachines = (machines || []).filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.machineName.toLowerCase().includes(q) ||
      m.machineId.toLowerCase().includes(q) ||
      m.location.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    if (!chartMachineId) return;
    api
      .getMachineReadings(chartMachineId, { limit: 20 })
      .then((data) => setChartReadings(data))
      .catch(() => {});
  }, [chartMachineId, summary?.generatedAt]);

  const chartData = chartReadings.map((r) => ({
    ...r,
    timeLabel: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  }));

  const total = summary?.totalMachines || 0;
  const pct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0);

  const healthBreakdown = [
    { label: 'Healthy', count: summary?.healthyMachines || 0, color: 'bg-[#051D3B]' },
    { label: 'Warning', count: summary?.warningMachines || 0, color: 'bg-[#F97316]' },
    { label: 'Critical', count: summary?.criticalMachines || 0, color: 'bg-[#94A3B8]' },
    { label: 'Offline', count: summary?.offlineMachines || 0, color: 'bg-[#E2E8F0]' },
  ];

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-2xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#DC2626]">
          Backend connection error: {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Column (~65%) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Top 3 KPI Cards (first card solid Deep Navy) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card-navy p-5 flex items-start justify-between">
              <div>
                <div className="text-3xl font-bold tabular-nums">{summary?.totalMachines ?? '—'}</div>
                <div className="mt-1 text-xs text-slate-300">Total Machines</div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
                <Server className="h-5 w-5" />
              </div>
            </div>

            <div className="card-surface p-5 flex items-start justify-between">
              <div>
                <div className="text-3xl font-bold text-[#051D3B] tabular-nums">
                  {summary?.healthyMachines ?? '—'}
                </div>
                <div className="mt-1 text-xs text-slate-400">Healthy Machines</div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#16A34A]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>

            <div className="card-surface p-5 flex items-start justify-between">
              <div>
                <div className="text-3xl font-bold text-[#051D3B] tabular-nums">
                  {summary?.activeAlertsCount ?? '—'}
                </div>
                <div className="mt-1 text-xs text-slate-400">Active Alerts</div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#F97316]">
                <AlertTriangle className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* Smooth Multi-Curve Telemetry Chart */}
          <div className="card-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-bold text-[#051D3B]">Sensor Telemetry Performance</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Temperature (°C), Vibration (mm/s), and Pressure (bar)
                </p>
              </div>
              <select
                value={chartMachineId}
                onChange={(e) => setChartMachineId(e.target.value)}
                className="rounded-xl border border-slate-200 bg-[#F6F8FB] px-3 py-1.5 text-xs font-semibold text-[#051D3B] focus:outline-none"
              >
                {(machines || []).map((m) => (
                  <option key={m.machineId} value={m.machineId}>
                    {m.machineId} — {m.machineName}
                  </option>
                ))}
              </select>
            </div>

            <div className="h-72">
              {chartData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-slate-400">
                  Start the Node.js sensor simulator to view live telemetry curves.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                    <XAxis dataKey="timeLabel" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E8F0',
                        borderRadius: '12px',
                        fontSize: '12px',
                        boxShadow: '0 10px 25px -5px rgba(5, 29, 59, 0.1)',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="temperature"
                      name="Temperature (°C)"
                      stroke="#051D3B"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: '#051D3B' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="vibration"
                      name="Vibration (mm/s)"
                      stroke="#F97316"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: '#F97316' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="pressure"
                      name="Pressure (bar)"
                      stroke="#CBD5E1"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: '#CBD5E1' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Machine Health & Alert Status Table */}
          <div className="card-surface p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#051D3B]">Machine Health &amp; Status</h2>
              <span className="text-xs text-slate-400">Click a machine to inspect thresholds</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                    <th className="pb-3 pr-4">Machine Name</th>
                    <th className="pb-3 pr-4">Last Reading</th>
                    <th className="pb-3 pr-4">Health Status</th>
                    <th className="pb-3">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMachines.map((m) => (
                    <tr key={m.machineId} className="hover:bg-[#F6F8FB]/70 transition-colors">
                      <td className="py-3.5 pr-4">
                        <Link
                          to={`/machines/${m.machineId}`}
                          className="font-semibold text-[#051D3B] hover:text-[#F97316] transition-colors flex items-center gap-2"
                        >
                          <Cpu className="h-4 w-4 text-slate-400" />
                          {m.machineName}
                        </Link>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-slate-500 tabular-nums">
                        {m.latestReading
                          ? `${m.latestReading.temperature.toFixed(1)}°C • ${m.latestReading.pressure.toFixed(1)} bar`
                          : 'No readings yet'}
                      </td>
                      <td className="py-3.5 pr-4">
                        <HealthBadge state={m.healthState} />
                      </td>
                      <td className="py-3.5 text-xs font-medium text-slate-600">{m.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column (~35%) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#051D3B]">Live Machine Telemetry</h2>
              <span className="text-xs font-medium text-slate-400">
                {summary?.activeDataSource || 'Simulator'}
              </span>
            </div>

            {filteredMachines.slice(0, 3).map((m, idx) => (
              <TelemetryTrackCard key={m.machineId} machine={m} featured={idx === 0} />
            ))}
          </div>

          {/* Equipment Health Breakdown (horizontal pill bars on dotted tracks) */}
          <div className="card-surface p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#051D3B]">Equipment Health</h2>

            <div className="space-y-4">
              {healthBreakdown.map((item) => {
                const percentage = pct(item.count);
                return (
                  <div key={item.label} className="grid grid-cols-12 items-center gap-3">
                    <span className="col-span-3 text-xs font-medium text-slate-500">{item.label}</span>
                    <div className="col-span-7 h-3 flex items-center dotted-track">
                      <div
                        className={`h-2.5 rounded-full transition-all duration-500 ${item.color}`}
                        style={{ width: `${Math.max(percentage, item.count > 0 ? 12 : 4)}%` }}
                      />
                    </div>
                    <span className="col-span-2 text-right text-xs font-bold text-[#051D3B] tabular-nums">
                      {percentage}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
