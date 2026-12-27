import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  Cloud,
  LayoutDashboard,
  Server,
  Monitor,
  Users,
  Receipt,
  Activity,
  Settings,
  LogOut,
  Menu,
  X
} from "lucide-react";

export default function Layout({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const isAdmin = user?.role === "admin";

  const links = [
    { name: "Overview", path: "/", icon: LayoutDashboard },
    ...(isAdmin
      ? [{ name: "Physical Hosts", path: "/hosts", icon: Server }]
      : []),
    { name: "Virtual Machines", path: "/vms", icon: Monitor },
    ...(isAdmin
      ? [{ name: "Tenants", path: "/tenants", icon: Users }]
      : []),
    { name: "Billing", path: "/billing", icon: Receipt },
    { name: "Activity Logs", path: "/events", icon: Activity },
    ...(isAdmin
      ? [{ name: "Settings", path: "/settings", icon: Settings }]
      : [])
  ];

  return (
    <div className="min-h-screen bg-[#080e1a] text-slate-200">

      {menuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-800 bg-[#0c1424] transition-transform lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
          <div className="rounded-xl bg-sky-500/15 p-2.5">
            <Cloud className="text-sky-400" size={28} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-white">
              NimbusLab
            </h1>
            <p className="text-xs text-slate-500">
              Cloud Infrastructure
            </p>
          </div>

          <button
            className="ml-auto lg:hidden"
            onClick={() => setMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 pt-7 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {links.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium ${
                  isActive
                    ? "bg-sky-500/15 text-sky-400"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {name}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500/20 font-bold text-sky-400">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {user?.name || "User"}
              </p>
              <p className="text-xs capitalize text-slate-500">
                {user?.role || "Tenant"}
              </p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-400 hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="lg:ml-64">
        <header className="flex h-20 items-center justify-between border-b border-slate-800 bg-[#0c1424] px-5 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={24} />
            </button>

            <div>
              <h2 className="font-semibold text-white">
                NimbusLab Console
              </h2>
              <p className="text-xs text-slate-500">
                Infrastructure as a Service
              </p>
            </div>
          </div>

          <span className="rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-1 text-xs capitalize text-sky-400">
            {user?.role || "Tenant"} Console
          </span>
        </header>

        <main className="p-5 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}