import { useEffect } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell";
import AgreementsPage from "./pages/AgreementsPage";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import MarketplacePage from "./pages/MarketplacePage";
import ProfilePage from "./pages/ProfilePage";
import { useAuthStore } from "./store/useAuthStore";

function HomeRoute() {
  const token = useAuthStore((state) => state.token);
  const hydrated = useAuthStore((state) => state.hydrated);

  if (!hydrated) {
    return <div className="p-8 text-sm text-muted">Loading workspace...</div>;
  }

  return token ? <Navigate to="/app/dashboard" replace /> : <AuthPage />;
}

function ProtectedRoute() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthStore((state) => state.hydrated);
  const fetchMe = useAuthStore((state) => state.fetchMe);

  useEffect(() => {
    if (token && !user && hydrated) {
      fetchMe();
    }
  }, [fetchMe, hydrated, token, user]);

  if (!hydrated) {
    return <div className="p-8 text-sm text-muted">Loading workspace...</div>;
  }

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (!user) {
    return <div className="p-8 text-sm text-muted">Restoring account...</div>;
  }

  return <Outlet />;
}

export default function App() {
  const setHydrated = useAuthStore((state) => state.setHydrated);

  useEffect(() => {
    if (useAuthStore.persist.hasHydrated()) {
      setHydrated(true);
    }

    const unsubscribe = useAuthStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });

    return unsubscribe;
  }, [setHydrated]);

  return (
    <Routes>
      <Route path="/" element={<HomeRoute />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<AppShell />}>
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="marketplace" element={<MarketplacePage />} />
          <Route path="agreements" element={<AgreementsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
