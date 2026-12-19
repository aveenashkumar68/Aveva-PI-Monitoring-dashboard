import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import { SeverityBadge } from '../components/StatusBadge';

export function AlertsPage({ machines, onAlertAcknowledged }) {
  const [alerts, setAlerts] = useState([]);
  const [filterMachine, setFilterMachine] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('');
  const [filterAck, setFilterAck] = useState('false');
  const [loading, setLoading] = useState(true);

  const loadAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getAlerts({
        machineId: filterMachine || undefined,
        severity: filterSeverity || undefined,
        acknowledged: filterAck === '' ? undefined : filterAck === 'true',
      });
      setAlerts(data);
    } catch (err) {
      console.error('Failed to load alerts:', err);
    } finally {
      setLoading(false);
    }
  }, [filterMachine, filterSeverity, filterAck]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const handleAcknowledge = async (id) => {
    try {
      await api.acknowledgeAlert(id);
      await loadAlerts();
      onAlertAcknowledged?.();
    } catch (err) {
      console.error('Failed to acknowledge:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card-surface p-4 flex flex-wrap items-center gap-3 text-sm">
        <select
          value={filterAck}
          onChange={(e) => setFilterAck(e.target.value)}
          className="rounded-xl border border-slate-200 bg-[#F6F8FB] px-3 py-1.5 font-medium text-[#051D3B]"
        >
          <option value="false">Active (Unacknowledged)</option>
          <option value="true">Acknowledged</option>
          <option value="">All Alerts</option>
        </select>

        <select
          value={filterMachine}
          onChange={(e) => setFilterMachine(e.target.value)}
          className="rounded-xl border border-slate-200 bg-[#F6F8FB] px-3 py-1.5 font-medium text-[#051D3B]"
        >
          <option value="">All Machines</option>
          {(machines || []).map((m) => (
            <option key={m.machineId} value={m.machineId}>
              {m.machineId} — {m.machineName}
            </option>
          ))}
        </select>

        <select
          value={filterSeverity}
          onChange={(e) => setFilterSeverity(e.target.value)}
          className="rounded-xl border border-slate-200 bg-[#F6F8FB] px-3 py-1.5 font-medium text-[#051D3B]"
        >
          <option value="">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-slate-400">Loading alerts...</div>
        ) : alerts.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No alerts match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-[#F6F8FB] text-slate-500 uppercase">
                <tr>
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">Machine</th>
                  <th className="py-3.5 px-4">Severity</th>
                  <th className="py-3.5 px-4">Parameter</th>
                  <th className="py-3.5 px-4">Observed / Threshold</th>
                  <th className="py-3.5 px-4">Message</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {alerts.map((alert) => (
                  <tr key={alert.id} className="hover:bg-[#F6F8FB]/60">
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(alert.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <Link to={`/machines/${alert.machineId}`} className="font-mono font-semibold text-[#051D3B] hover:text-[#F97316]">
                        {alert.machineId}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4"><SeverityBadge severity={alert.severity} /></td>
                    <td className="py-3.5 px-4 uppercase text-slate-600">{alert.parameter}</td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#051D3B]">
                      {alert.observedValue} / {alert.thresholdValue}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{alert.message}</td>
                    <td className="py-3.5 px-4 text-right">
                      {alert.acknowledged ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#16A34A]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Acked
                        </span>
                      ) : (
                        <button
                          onClick={() => handleAcknowledge(alert.id)}
                          className="rounded-lg bg-[#051D3B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b2a52] cursor-pointer"
                        >
                          Acknowledge
                        </button>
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
