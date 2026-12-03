import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { PlatformProvider } from './context/PlatformContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { ComparatorPage } from './pages/ComparatorPage';
import { DashboardPage } from './pages/DashboardPage';
import { EmissionsPage } from './pages/EmissionsPage';
import { PollutantDetailPage } from './pages/PollutantDetailPage';
import { PollutantsPage } from './pages/PollutantsPage';
import { RepositoryPage } from './pages/RepositoryPage';
import { TimelinePage } from './pages/TimelinePage';

export function App() {
  return (
    <PlatformProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/linea-tiempo" element={<TimelinePage />} />
            <Route path="/comparador" element={<ComparatorPage />} />
            <Route path="/contaminantes" element={<PollutantsPage />} />
            <Route path="/contaminantes/:id" element={<PollutantDetailPage />} />
            <Route path="/repositorio" element={<RepositoryPage />} />
            <Route path="/emisiones" element={<EmissionsPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </PlatformProvider>
  );
}

export default App;
