import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/auth.store.ts';
import { ProtectedRoute } from './components/layout/ProtectedRoute.tsx';

// Pages
import { LoginPage } from './features/auth/LoginPage.tsx';
import { RegisterPage } from './features/auth/RegisterPage.tsx';
import { DashboardPage } from './features/dashboard/DashboardPage.tsx';
import { ProjectsPage } from './features/projects/ProjectsPage.tsx';
import { SprintPlanningPage } from './features/sprints/SprintPlanningPage.tsx';
import { BacklogPage } from './features/backlog/BacklogPage.tsx';
import { AnalyticsPage } from './features/analytics/AnalyticsPage.tsx';
import { SettingsPage } from './features/settings/SettingsPage.tsx';

const App: React.FC = () => {
  const { initialize, fetchMe, token } = useAuthStore();

  // Initialize Auth state from localStorage
  useEffect(() => {
    initialize();
  }, [initialize]);

  // Fetch current user details if token exists
  useEffect(() => {
    if (token) {
      fetchMe();
    }
  }, [token, fetchMe]);

  return (
    <BrowserRouter>
      {/* Global Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'glass-card border border-white/20 text-sm font-medium bg-white/90 dark:bg-surface-900/90 text-gray-900 dark:text-gray-100 backdrop-blur-lg',
          duration: 4000,
        }}
      />

      <Routes>
        {/* Public Authentication Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Dashboard/Product Lifecycle Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/sprints" element={<SprintPlanningPage />} />
          <Route path="/backlog" element={<BacklogPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Route>

        {/* Fallback Catch-all Route */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
