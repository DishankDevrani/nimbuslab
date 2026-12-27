import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import {
  AuthProvider,
  useAuth
} from "./context/AuthContext";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Hosts from "./pages/Hosts";
import VirtualMachines from "./pages/VirtualMachines";
import Tenants from "./pages/Tenants";
import Billing from "./pages/Billing";
import Events from "./pages/Events";
import Settings from "./pages/Settings";

function AppLayout() {
  const { user, logout } = useAuth();

  return (
    <Layout
      user={user}
      onLogout={logout}
    />
  );
}

function AppRoutes() {
  return (
    <Routes>

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>

        <Route element={<AppLayout />}>

          <Route index element={<Dashboard />} />

          <Route
            path="/vms"
            element={<VirtualMachines />}
          />

          <Route
            path="/billing"
            element={<Billing />}
          />

          <Route
            path="/events"
            element={<Events />}
          />

          <Route
            element={<ProtectedRoute adminOnly />}
          >

            <Route
              path="/hosts"
              element={<Hosts />}
            />

            <Route
              path="/tenants"
              element={<Tenants />}
            />

            <Route
              path="/settings"
              element={<Settings />}
            />

          </Route>

        </Route>

      </Route>

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}