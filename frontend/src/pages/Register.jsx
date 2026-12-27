import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  Cloud,
  User,
  Mail,
  Lock,
  ArrowRight,
  LoaderCircle,
  AlertCircle
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await register(
        form.name,
        form.email,
        form.password
      );

      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return <Navigate to="/" replace />;
  }

  const fields = [
    {
      name: "name",
      label: "Full name",
      type: "text",
      icon: User,
      placeholder: "Enter your name"
    },
    {
      name: "email",
      label: "Email address",
      type: "email",
      icon: Mail,
      placeholder: "you@example.com"
    },
    {
      name: "password",
      label: "Password",
      type: "password",
      icon: Lock,
      placeholder: "At least 8 characters"
    },
    {
      name: "confirmPassword",
      label: "Confirm password",
      type: "password",
      icon: Lock,
      placeholder: "Re-enter your password"
    }
  ];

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
            Start building your virtual infrastructure.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0c1424] p-8">

          <h2 className="text-xl font-semibold text-white">
            Create a tenant account
          </h2>

          <p className="mb-6 mt-2 text-sm text-slate-500">
            Deploy and manage your own virtual machines.
          </p>

          {error && (
            <div className="mb-5 flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {fields.map(({ name, label, type, icon: Icon, placeholder }) => (
              <div key={name}>
                <label className="mb-2 block text-sm text-slate-300">
                  {label}
                </label>

                <div className="relative">
                  <Icon
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-500"
                  />

                  <input
                    name={name}
                    type={type}
                    value={form[name]}
                    onChange={handleChange}
                    placeholder={placeholder}
                    required
                    className="w-full rounded-lg border border-slate-700 bg-[#080e1a] py-3 pl-10 pr-4 text-sm text-white"
                  />
                </div>
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 py-3 font-semibold text-white hover:bg-sky-500"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-sky-400 hover:underline"
            >
              Sign in
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}