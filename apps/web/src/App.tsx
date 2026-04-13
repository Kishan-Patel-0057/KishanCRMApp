import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./layouts/AppShell.js";
import { ProtectedRoute } from "./components/ProtectedRoute.js";
import { useUiConfig } from "./features/config/UiConfigContext.js";
import { DashboardPage } from "./pages/DashboardPage.js";
import { EntityPage } from "./pages/EntityPage.js";
import { LoginPage } from "./pages/LoginPage.js";
import { ReportsPage } from "./pages/ReportsPage.js";
import { SettingsPage } from "./pages/SettingsPage.js";
import { UsersPage } from "./pages/UsersPage.js";

export function App() {
  const { config, loading, error } = useUiConfig();
  const entityConfigs = config?.entities ?? {};

  if (loading) {
    return <div className="boot-screen">Loading workspace configuration...</div>;
  }

  if (error) {
    return <div className="boot-screen">Unable to load app configuration: {error}</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="leads" element={<EntityPage config={entityConfigs.leads} />} />
        <Route path="contacts" element={<EntityPage config={entityConfigs.contacts} />} />
        <Route path="companies" element={<EntityPage config={entityConfigs.companies} />} />
        <Route path="deals" element={<EntityPage config={entityConfigs.deals} />} />
        <Route path="tasks" element={<EntityPage config={entityConfigs.tasks} />} />
        <Route path="notes" element={<EntityPage config={entityConfigs.notes} />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="users" element={<UsersPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
