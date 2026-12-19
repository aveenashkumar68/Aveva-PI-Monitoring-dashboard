import { NavLink, useLocation } from 'react-router-dom';
import {
  Bell,
  Cpu,
  Database,
  LayoutGrid,
  LineChart,
  LogOut,
  Pause,
  Play,
  Search,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid },
  { to: '/analytics', label: 'Sensor Analytics', icon: LineChart },
  { to: '/alerts', label: 'Alert Center', icon: Bell },
  { to: '/data-sources', label: 'Data Sources', icon: Database },
];

export function Layout({
  children,
  autoRefresh,
  onToggleAutoRefresh,
  onLogout,
  activeAlertsCount,
  searchQuery,
  onSearchChange,
}) {
  const location = useLocation();
  const currentTitle =
    NAV_ITEMS.find((item) => item.to === location.pathname)?.label ||
    (location.pathname.startsWith('/machines/') ? 'Machine Details' : 'Dashboard');

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F6F8FB] text-[#051D3B]">
      {/* Narrow Icon-Only Sidebar (locked to viewport height) */}
      <aside className="w-full md:w-20 md:sticky md:top-0 md:h-screen shrink-0 bg-white border-b md:border-b-0 md:border-r border-slate-100 flex md:flex-col items-center justify-between px-4 py-3 md:py-6 z-30">
        <div className="flex md:flex-col items-center gap-6 md:gap-8">
          <NavLink to="/" className="flex flex-col items-center gap-1 group">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#051D3B] text-white shadow-sm">
              <Cpu className="h-5 w-5" />
            </div>
            <span className="hidden md:block text-[10px] font-bold tracking-tight text-[#051D3B]">
              PlantPulse
            </span>
          </NavLink>

          <nav className="flex md:flex-col items-center gap-2 md:gap-4">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                title={label}
                className={({ isActive }) =>
                  `relative flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                    isActive
                      ? 'bg-[#EEF2F6] text-[#051D3B]'
                      : 'text-slate-400 hover:bg-slate-100 hover:text-[#051D3B]'
                  }`
                }
              >
                <Icon className="h-5 w-5" />
                {label === 'Alert Center' && activeAlertsCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F97316] px-1 text-[10px] font-bold text-white">
                    {activeAlertsCount}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <button
          onClick={onLogout}
          title="Sign Out"
          className="flex h-10 w-10 items-center justify-center rounded-full text-slate-400 hover:bg-rose-50 hover:text-[#DC2626] transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-4 px-6 pt-6 pb-2 max-w-[1440px] w-full mx-auto">
          <h1 className="text-2xl font-bold tracking-tight text-[#051D3B]">{currentTitle}</h1>

          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search machines..."
                className="w-56 lg:w-72 rounded-full bg-[#EEF2F6] pl-10 pr-4 py-2 text-sm text-[#051D3B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#051D3B]/15"
              />
            </div>

            <button
              onClick={onToggleAutoRefresh}
              title={autoRefresh ? 'Pause Live Stream' : 'Resume Live Stream'}
              className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                autoRefresh
                  ? 'border-slate-200 bg-white text-[#051D3B] hover:bg-slate-50'
                  : 'border-orange-200 bg-orange-50 text-[#F97316]'
              }`}
            >
              {autoRefresh ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>

            <NavLink
              to="/alerts"
              title="Active Alerts"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#051D3B] hover:bg-slate-50 transition-colors"
            >
              <Bell className="h-4 w-4" />
              {activeAlertsCount > 0 && (
                <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-[#F97316]" />
              )}
            </NavLink>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
