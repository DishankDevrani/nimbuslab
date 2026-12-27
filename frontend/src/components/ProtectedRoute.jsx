import { Navigate, Outlet } from "react-router-dom";
import { Cloud, LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ adminOnly = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#080e1a]">
        <Cloud size={42} className="text-sky-400" />

        <LoaderCircle
          size={24}
          className="animate-spin text-sky-400"
        />

        <p className="text-sm text-slate-400">
          Loading NimbusLab...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}