import { lazy, Suspense, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { QuickDebtModal } from './components/QuickDebtModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider, useData } from './context/DataContext';
import { ThemeProvider } from './context/ThemeContext';
import { BRAND_NAME } from './config/brand';

const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const BillingPage = lazy(() => import('./pages/BillingPage').then((m) => ({ default: m.BillingPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const DebtorsPage = lazy(() => import('./pages/DebtorsPage').then((m) => ({ default: m.DebtorsPage })));
const DebtsPage = lazy(() => import('./pages/DebtsPage').then((m) => ({ default: m.DebtsPage })));
const LegalPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })));
const LandingPage = lazy(() => import('./pages/LandingPage').then((m) => ({ default: m.LandingPage })));
const RemindersPage = lazy(() => import('./pages/RemindersPage').then((m) => ({ default: m.RemindersPage })));
const ReportsPage = lazy(() => import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));

function PageLoader() {
  return (
    <div className="min-h-[240px] flex items-center justify-center">
      <div className="text-sm text-slate-500 dark:text-slate-400">Chargement...</div>
    </div>
  );
}

function AppRoutes() {
  const { user, profile, authReady, demoMode, needsVerification, needsCompanySetup } = useAuth();
  const { loadingData } = useData();
  const [quickDebtOpen, setQuickDebtOpen] = useState(false);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-sm text-slate-500 dark:text-slate-400">Chargement de {BRAND_NAME}...</div>
      </div>
    );
  }

  const isWorkspaceReady = demoMode || (Boolean(user) && !needsVerification && !needsCompanySetup && Boolean(profile));

  if (!isWorkspaceReady) {
    return (
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/legal/cgu" element={<LegalPage docType="cgu" />} />
          <Route path="/legal/confidentialite" element={<LegalPage docType="confidentialite" />} />
          {!user && <Route path="/" element={<LandingPage />} />}
          <Route path="*" element={<AuthPage />} />
        </Routes>
      </Suspense>
    );
  }

  if (loadingData) {
    return (
      <Layout onQuickNewDebt={() => setQuickDebtOpen(true)}>
        <div className="space-y-4">
          <div className="h-24 rounded-2xl bg-slate-200/70 dark:bg-slate-800/60" />
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 rounded-2xl bg-slate-200/70 dark:bg-slate-800/60" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/legal/cgu" element={<LegalPage docType="cgu" />} />
          <Route path="/legal/confidentialite" element={<LegalPage docType="confidentialite" />} />
          <Route
            path="*"
            element={
              <Layout onQuickNewDebt={() => setQuickDebtOpen(true)}>
                <Routes>
                  <Route path="/" element={<DashboardPage onOpenNewDebt={() => setQuickDebtOpen(true)} />} />
                  <Route path="/dettes" element={<DebtsPage onOpenNewDebt={() => setQuickDebtOpen(true)} />} />
                  <Route path="/debiteurs" element={<DebtorsPage />} />
                  <Route path="/relances" element={<RemindersPage />} />
                  <Route path="/rapports" element={<ReportsPage />} />
                  <Route path="/abonnement" element={<BillingPage />} />
                  <Route path="/parametres" element={<SettingsPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
            }
          />
        </Routes>
      </Suspense>
      <QuickDebtModal open={quickDebtOpen} onClose={() => setQuickDebtOpen(false)} />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <DataProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
