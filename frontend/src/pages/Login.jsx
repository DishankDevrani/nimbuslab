import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  Cloud,
  Mail,
  Lock,
  ArrowRight,
  LoaderCircle,
  AlertCircle
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to connect to NimbusLab. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080e1a] px-5 py-10">
      <div className="w-full max-w-md">

        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-500/15">
            <Cloud size={36} className="text-sky-400" />
          </div>

          <h1 className="text-3xl font-bold text-white">
            NimbusLab
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Your cloud infrastructure, simplified.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0c1424] p-8">

          <h2 className="text-xl font-semibold text-white">
            Sign in to your console
          </h2>

          <p className="mb-6 mt-2 text-sm text-slate-500">
            Manage virtual machines and cloud resources.
          </p>

          {error && (
            <div className="mb-5 flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-500"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full rounded-lg border border-slate-700 bg-[#080e1a] py-3 pl-10 pr-4 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-500"
                />

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-lg border border-slate-700 bg-[#080e1a] py-3 pl-10 pr-4 text-sm text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 py-3 font-semibold text-white hover:bg-sky-500"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-medium text-sky-400 hover:underline"
            >
              Create account
            </Link>
          </p>

        </div>

        <p className="mt-6 text-center text-xs text-slate-600">
          NimbusLab · Cloud Infrastructure Simulator
        </p>

      </div>
    </div>
  );
}