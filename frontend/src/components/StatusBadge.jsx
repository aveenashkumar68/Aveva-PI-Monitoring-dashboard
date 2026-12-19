const HEALTH_STYLES = {
  Healthy: 'bg-[#DCFCE7] text-[#16A34A]',
  Warning: 'bg-[#FEF3C7] text-[#D97706]',
  Critical: 'bg-[#FEE2E2] text-[#DC2626]',
  Offline: 'bg-slate-100 text-slate-500',
};

const SEVERITY_STYLES = {
  Low: 'bg-sky-100 text-sky-700',
  Medium: 'bg-[#FEF3C7] text-[#D97706]',
  High: 'bg-orange-100 text-orange-700',
  Critical: 'bg-[#FEE2E2] text-[#DC2626]',
};

export function HealthBadge({ state }) {
  const style = HEALTH_STYLES[state] || HEALTH_STYLES.Offline;
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${style}`}>
      {state || 'Unknown'}
    </span>
  );
}

export function SeverityBadge({ severity }) {
  const style = SEVERITY_STYLES[severity] || SEVERITY_STYLES.Medium;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${style}`}>
      {severity}
    </span>
  );
}
