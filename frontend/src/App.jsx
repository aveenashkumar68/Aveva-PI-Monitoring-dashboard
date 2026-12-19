import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { LoginForm } from './components/LoginForm';
import { usePolling } from './hooks/usePolling';
import { api, clearAuthToken, getAuthToken } from './services/api';
import { OverviewPage } from './pages/OverviewPage';
import { MachineDetailsPage } from './pages/MachineDetailsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AlertsPage } from './pages/AlertsPage';
import { DataSourcesPage } from './pages/DataSourcesPage';

function AppShell({ onLogout }) {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchOverviewBundle = useCallback(async () => {
    const [summary, machines, activeAlerts] = await Promise.all([
      api.getDashboardSummary(),
      api.getLatestReadings(),
      api.getActiveAlerts(),
    ]);
    return { summary, machines, activeAlerts };
  }, []);

  const { data, error, refresh } = usePolling(fetchOverviewBundle, 4000, autoRefresh);

  return (
    <Layout
      autoRefresh={autoRefresh}
      onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
      onLogout={onLogout}
      activeAlertsCount={data?.summary?.activeAlertsCount ?? 0}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <Routes>
        <Route
          path="/"
          element={
            <OverviewPage
              summary={data?.summary}
              machines={data?.machines}
              activeAlerts={data?.activeAlerts}
              searchQuery={searchQuery}
              onRefresh={refresh}
              error={error}
            />
          }
        />
        <Route
          path="/machines/:machineId"
          element={<MachineDetailsPage autoRefresh={autoRefresh} />}
        />
        <Route
          path="/analytics"
          element={<AnalyticsPage machines={data?.machines} />}
        />
        <Route
          path="/alerts"
          element={<AlertsPage machines={data?.machines} onAlertAcknowledged={refresh} />}
        />
        <Route
          path="/data-sources"
          element={<DataSourcesPage onSourceChanged={refresh} />}
        />
      </Routes>
    </Layout>
  );
}

export default function App() {
  const [authenticated, setAuthenticated] = useState(() => Boolean(getAuthToken()));

  useEffect(() => {
    const onUnauthorized = () => setAuthenticated(false);
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, []);

  const handleLogout = () => {
    clearAuthToken();
    setAuthenticated(false);
  };

  if (!authenticated) {
    return <LoginForm onSuccess={() => setAuthenticated(true)} />;
  }

  return (
    <BrowserRouter>
      <AppShell onLogout={handleLogout} />
    </BrowserRouter>
  );
}
