import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Gauge, Save, Settings2, Thermometer, Waves } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../services/api';
import { HealthBadge, SeverityBadge } from '../components/StatusBadge';

export function MachineDetailsPage({ autoRefresh }) {
  const { machineId } = useParams();
  const [machine, setMachine] = useState(null);
  const [readings, setReadings] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingThresholds, setEditingThresholds] = useState(false);
  const [thresholdForm, setThresholdForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [m, r, a] = await Promise.all([
        api.getMachine(machineId),
        api.getMachineReadings(machineId, { limit: 60 }),
        api.getAlerts({ machineId, limit: 30 }),
      ]);
      setMachine(m);
      setReadings(r);
      setAlerts(a);
      setThresholdForm((prev) => prev || m.thresholds);
    } catch (err) {
      console.error('Failed to load machine details:', err);
    } finally {
      setLoading(false);
    }
  }, [machineId]);

  useEffect(() => {
    setThresholdForm(null);
    loadData();
    if (!autoRefresh) return undefined;
    const id = setInterval(loadData, 4000);
    return () => clearInterval(id);
  }, [loadData, autoRefresh]);

  const handleSaveThresholds = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateMachine(machineId, { thresholds: thresholdForm });
      setMachine(updated);
      setEditingThresholds(false);
    } catch (err) {
      console.error('Failed to update thresholds:', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-slate-500">Loading machine telemetry...</div>;
  }

  if (!machine) {
    return (
      <div className="space-y-4">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#051D3B] hover:text-[#F97316]">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
        <div className="card-surface p-6 text-[#DC2626]">
          Machine "{machineId}" was not found.
        </div>
      </div>
    );
  }

  const latest = readings[readings.length - 1];
  const chartData = readings.map((r) => ({
    ...r,
    timeLabel: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#051D3B] mb-2">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-[#051D3B]">{machine.machineName}</h2>
            <span className="font-mono text-xs font-semibold text-[#051D3B] bg-[#EEF2F6] px-2.5 py-1 rounded-full">
              {machine.machineId}
            </span>
            <HealthBadge state={machine.healthState} />
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {machine.machineType} • {machine.location} • Status: <strong className="text-[#051D3B]">{machine.status}</strong>
          </p>
        </div>

        <button
          onClick={() => setEditingThresholds((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#051D3B] hover:bg-slate-50 cursor-pointer shadow-sm"
        >
          <Settings2 className="h-4 w-4 text-[#F97316]" />
          {editingThresholds ? 'Close Thresholds' : 'Configure Thresholds'}
        </button>
      </div>

      {editingThresholds && thresholdForm && (
        <form onSubmit={handleSaveThresholds} className="card-surface p-6 space-y-4">
          <h3 className="text-sm font-bold text-[#051D3B]">Alert Threshold Configuration</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="space-y-2 rounded-xl bg-[#F6F8FB] p-4">
              <div className="font-semibold text-[#051D3B]">Temperature (°C)</div>
              <label className="block">
                <span className="text-slate-500">Warning</span>
                <input
                  type="number"
                  step="0.5"
                  value={thresholdForm.temperature.warning}
                  onChange={(e) =>
                    setThresholdForm({
                      ...thresholdForm,
                      temperature: { ...thresholdForm.temperature, warning: Number(e.target.value) },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[#051D3B]"
                />
              </label>
              <label className="block">
                <span className="text-slate-500">Critical</span>
                <input
                  type="number"
                  step="0.5"
                  value={thresholdForm.temperature.critical}
                  onChange={(e) =>
                    setThresholdForm({
                      ...thresholdForm,
                      temperature: { ...thresholdForm.temperature, critical: Number(e.target.value) },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[#051D3B]"
                />
              </label>
            </div>

            <div className="space-y-2 rounded-xl bg-[#F6F8FB] p-4">
              <div className="font-semibold text-[#051D3B]">Pressure (bar)</div>
              <label className="block">
                <span className="text-slate-500">Minimum</span>
                <input
                  type="number"
                  step="0.1"
                  value={thresholdForm.pressure.minimum}
                  onChange={(e) =>
                    setThresholdForm({
                      ...thresholdForm,
                      pressure: { ...thresholdForm.pressure, minimum: Number(e.target.value) },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[#051D3B]"
                />
              </label>
              <label className="block">
                <span className="text-slate-500">Maximum</span>
                <input
                  type="number"
                  step="0.1"
                  value={thresholdForm.pressure.maximum}
                  onChange={(e) =>
                    setThresholdForm({
                      ...thresholdForm,
                      pressure: { ...thresholdForm.pressure, maximum: Number(e.target.value) },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[#051D3B]"
                />
              </label>
            </div>

            <div className="space-y-2 rounded-xl bg-[#F6F8FB] p-4">
              <div className="font-semibold text-[#051D3B]">Vibration (mm/s)</div>
              <label className="block">
                <span className="text-slate-500">Warning</span>
                <input
                  type="number"
                  step="0.1"
                  value={thresholdForm.vibration.warning}
                  onChange={(e) =>
                    setThresholdForm({
                      ...thresholdForm,
                      vibration: { ...thresholdForm.vibration, warning: Number(e.target.value) },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[#051D3B]"
                />
              </label>
              <label className="block">
                <span className="text-slate-500">Critical</span>
                <input
                  type="number"
                  step="0.1"
                  value={thresholdForm.vibration.critical}
                  onChange={(e) =>
                    setThresholdForm({
                      ...thresholdForm,
                      vibration: { ...thresholdForm.vibration, critical: Number(e.target.value) },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[#051D3B]"
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#051D3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0b2a52] disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Thresholds'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card-navy p-5">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="flex items-center gap-1.5"><Thermometer className="h-4 w-4 text-[#F97316]" /> Temperature</span>
            <span>Warn {machine.thresholds.temperature.warning}°C / Crit {machine.thresholds.temperature.critical}°C</span>
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums">
            {latest ? `${latest.temperature.toFixed(1)} °C` : 'No readings yet'}
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><Gauge className="h-4 w-4 text-[#051D3B]" /> Pressure</span>
            <span>Range {machine.thresholds.pressure.minimum}–{machine.thresholds.pressure.maximum} bar</span>
          </div>
          <div className="mt-2 text-2xl font-bold text-[#051D3B] tabular-nums">
            {latest ? `${latest.pressure.toFixed(2)} bar` : 'No readings yet'}
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><Waves className="h-4 w-4 text-[#F97316]" /> Vibration</span>
            <span>Warn {machine.thresholds.vibration.warning} / Crit {machine.thresholds.vibration.critical} mm/s</span>
          </div>
          <div className="mt-2 text-2xl font-bold text-[#051D3B] tabular-nums">
            {latest ? `${latest.vibration.toFixed(2)} mm/s` : 'No readings yet'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card-surface p-5">
          <h3 className="text-sm font-bold text-[#051D3B] mb-3">Temperature Trend (°C)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="timeLabel" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: 12, fontSize: 12 }} />
                <ReferenceLine y={machine.thresholds.temperature.warning} stroke="#F97316" strokeDasharray="4 4" />
                <ReferenceLine y={machine.thresholds.temperature.critical} stroke="#DC2626" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="temperature" stroke="#051D3B" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="text-sm font-bold text-[#051D3B] mb-3">Pressure Trend (bar)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="timeLabel" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: 12, fontSize: 12 }} />
                <ReferenceLine y={machine.thresholds.pressure.minimum} stroke="#94A3B8" strokeDasharray="4 4" />
                <ReferenceLine y={machine.thresholds.pressure.maximum} stroke="#DC2626" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="pressure" stroke="#94A3B8" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="text-sm font-bold text-[#051D3B] mb-3">Vibration Trend (mm/s)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="timeLabel" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: 12, fontSize: 12 }} />
                <ReferenceLine y={machine.thresholds.vibration.warning} stroke="#F97316" strokeDasharray="4 4" />
                <ReferenceLine y={machine.thresholds.vibration.critical} stroke="#DC2626" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="vibration" stroke="#F97316" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card-surface p-6 space-y-3">
        <h3 className="text-base font-bold text-[#051D3B]">Machine Alert History</h3>
        {alerts.length === 0 ? (
          <p className="text-sm text-slate-400">No alerts recorded for this machine.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 text-slate-500 uppercase">
                <tr>
                  <th className="py-2.5 pr-4">Timestamp</th>
                  <th className="py-2.5 pr-4">Severity</th>
                  <th className="py-2.5 pr-4">Parameter</th>
                  <th className="py-2.5 pr-4">Observed</th>
                  <th className="py-2.5 pr-4">Message</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {alerts.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 pr-4 text-slate-500 whitespace-nowrap">{new Date(a.timestamp).toLocaleString()}</td>
                    <td className="py-3 pr-4"><SeverityBadge severity={a.severity} /></td>
                    <td className="py-3 pr-4 uppercase text-slate-600">{a.parameter}</td>
                    <td className="py-3 pr-4 font-mono font-semibold text-[#051D3B]">{a.observedValue}</td>
                    <td className="py-3 pr-4 text-slate-700">{a.message}</td>
                    <td className="py-3">
                      {a.acknowledged ? (
                        <span className="text-[#16A34A] font-semibold">Acknowledged</span>
                      ) : (
                        <span className="text-[#D97706] font-semibold">Active</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
