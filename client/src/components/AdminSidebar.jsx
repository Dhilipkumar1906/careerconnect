import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Clock3,
  Users,
  BriefcaseBusiness,
  BarChart3,
  ShieldCheck,
  CircleDot,
  X,
} from "lucide-react";

export default function AdminSidebar({ isOpen, setIsOpen }) {
  const location = useLocation();
  const navigate = useNavigate();

  const closeSidebar = () => setIsOpen(false);
  const isDashboard = location.pathname === "/admin/dashboard";
  const isCompanies = isDashboard && location.hash === "#companies";
  const isPending = isDashboard && location.hash === "#pending";

  const baseClass =
    "mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition";
  const inactiveClass =
    "text-slate-400 hover:bg-white/[0.05] hover:text-white";
  const activeClass =
    "border border-emerald-400/10 bg-emerald-500/10 font-semibold text-emerald-400";

  const linkClass = (path) =>
    `${baseClass} ${
      location.pathname === path ? activeClass : inactiveClass
    }`;

  const openDashboardSection = (section) => {
    closeSidebar();
    navigate(`/admin/dashboard${section ? `#${section}` : ""}`);
  };

  return (
    <>
      <aside
        aria-label="Admin navigation"
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-white/[0.07] bg-[#111827] px-5 py-5 transition-transform duration-300 sm:px-6 sm:py-7 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:max-w-none lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
              <BriefcaseBusiness size={23} />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-extrabold tracking-tight text-white">
                CareerConnect
              </h2>
              <p className="text-xs text-slate-500">Administration</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeSidebar}
            aria-label="Close sidebar"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={21} />
          </button>
        </div>

        <div className="mt-8 sm:mt-11">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-600">
            Main Menu
          </p>
          <button
            type="button"
            onClick={() => openDashboardSection("")}
            className={`${baseClass} ${
              isDashboard && !location.hash ? activeClass : inactiveClass
            }`}
          >
            <LayoutDashboard size={19} />
            Overview
          </button>
          <button
            type="button"
            onClick={() => openDashboardSection("companies")}
            className={`${baseClass} ${
              isCompanies ? activeClass : inactiveClass
            }`}
          >
            <Building2 size={19} />
            Companies
          </button>
          <button
            type="button"
            onClick={() => openDashboardSection("pending")}
            className={`${baseClass} ${
              isPending ? activeClass : inactiveClass
            }`}
          >
            <Clock3 size={19} />
            Pending Reviews
          </button>
        </div>

        <div className="mt-7 sm:mt-9">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-600">
            Platform
          </p>
          <Link
            to="/admin/users"
            onClick={closeSidebar}
            className={linkClass("/admin/users")}
          >
            <Users size={19} />
            <span>User Management</span>
          </Link>
          <Link
            to="/admin/jobs"
            onClick={closeSidebar}
            className={linkClass("/admin/jobs")}
          >
            <BriefcaseBusiness size={19} />
            <span>Job Management</span>
          </Link>
          <Link
            to="/admin/analytics"
            onClick={closeSidebar}
            className={linkClass("/admin/analytics")}
          >
            <BarChart3 size={19} />
            <span>Analytics</span>
          </Link>
        </div>

        <div className="mt-auto pt-8">
          <div className="rounded-2xl border border-emerald-400/10 bg-emerald-500/[0.07] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <ShieldCheck size={22} />
            </div>
            <p className="mt-3 text-sm font-bold text-white">Admin Access</p>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Securely manage companies, employers and platform activities.
            </p>
            <div className="mt-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
              <CircleDot size={11} />
              Secure Session
            </div>
          </div>
        </div>
      </aside>

      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 cursor-default bg-black/60 lg:hidden"
        />
      )}
    </>
  );
}
