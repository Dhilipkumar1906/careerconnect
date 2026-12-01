
import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../services/api";
import { Link, useLocation } from "react-router-dom";

import {
  LayoutDashboard,
  Building2,
  Clock3,
  CheckCircle2,
  XCircle,
  Search,
  RefreshCw,
  MapPin,
  Globe,
  Mail,
  Phone,
  ShieldCheck,
  ArrowUpRight,
  Users,
  Menu,
  X,
  BriefcaseBusiness,
  FileText,
  UserCheck,
  TrendingUp,
  CalendarDays,
  Activity,
  ChevronRight,
  AlertCircle,
  ExternalLink,
  CircleDot,
} from "lucide-react";

const tabs = ["all", "pending", "approved", "rejected"];

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatNumber = (value = 0) =>
  new Intl.NumberFormat("en-IN").format(value);

const statusStyles = {
  pending: "border-amber-400/20 bg-amber-400/10 text-amber-400",
  approved: "border-emerald-400/20 bg-emerald-400/10 text-emerald-400",
  rejected: "border-red-400/20 bg-red-400/10 text-red-400",
};

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  accent,
  loading,
}) => (
  <div className="group rounded-2xl border border-white/[0.07] bg-[#151c2c] p-4 sm:p-5 transition duration-300 hover:-translate-y-1 hover:border-white/15 hover:bg-[#192235]">
    <div className="flex items-center justify-between">
      <div
        className={`grid h-10 w-10 sm:h-11 sm:w-11 place-items-center rounded-xl ${accent}`}
      >
        <Icon size={21} />
      </div>

      <ArrowUpRight
        size={18}
        className="text-slate-600 transition group-hover:text-slate-300"
      />
    </div>

    <p className="mt-4 sm:mt-5 text-sm font-medium text-slate-400">
      {title}
    </p>

    <p className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
      {loading ? "—" : formatNumber(value)}
    </p>

    <p className="mt-2 text-xs text-slate-500">
      {subtitle}
    </p>
  </div>
);

export default function AdminDashboard() {
  const location = useLocation();
  const [companies, setCompanies] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [pendingCompanyList, setPendingCompanyList] = useState([]);

  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const [rejectCompany, setRejectCompany] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ==========================================
  // FETCH ADMIN DASHBOARD
  // ==========================================

  const fetchDashboard = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [dashboardResponse, companiesResponse] =
        await Promise.all([
          api.get("/admin/dashboard"),
          api.get("/admin/companies"),
        ]);

      const dashboard = dashboardResponse.data;
      const allCompanies = companiesResponse.data.companies || [];

      setDashboardStats(dashboard.stats);
      setRecentUsers(dashboard.recentUsers || []);
      setPendingCompanyList(dashboard.pendingCompanyList || []);
      setCompanies(allCompanies);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load admin dashboard."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // Allow other admin pages to open the dashboard directly at a company tab.
  // Examples: /admin/dashboard#companies and /admin/dashboard#pending
  useEffect(() => {
    if (loading) return;

    const hash = location.hash;
    if (hash === "#companies") {
      setActiveTab("all");
    } else if (hash === "#pending") {
      setActiveTab("pending");
    } else {
      return;
    }

    requestAnimationFrame(() => {
      document.getElementById("company-verification")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, [location.hash, loading]);

  // ==========================================
  // COMPANY APPROVAL
  // ==========================================

  const handleApprove = async (company) => {
    if (!window.confirm(`Approve ${company.companyName}?`)) {
      return;
    }

    try {
      setActionLoading(company._id);

      await api.patch(
        `/admin/companies/${company._id}/verification`,
        { status: "approved" }
      );

      await fetchDashboard(true);

      alert("Company approved successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message || "Approval failed."
      );
    } finally {
      setActionLoading("");
    }
  };

  // ==========================================
  // COMPANY REJECTION
  // ==========================================

  const handleReject = async () => {
    if (!rejectionReason.trim() || !rejectCompany) {
      return;
    }

    try {
      setActionLoading(rejectCompany._id);

      await api.patch(
        `/admin/companies/${rejectCompany._id}/verification`,
        {
          status: "rejected",
          rejectionReason: rejectionReason.trim(),
        }
      );

      setRejectCompany(null);
      setRejectionReason("");

      await fetchDashboard(true);

      alert("Company rejected successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message || "Rejection failed."
      );
    } finally {
      setActionLoading("");
    }
  };

  // ==========================================
  // FILTER COMPANIES
  // ==========================================

  const filteredCompanies = useMemo(() => {
    const term = search.toLowerCase().trim();

    return companies.filter((company) => {
      const matchesTab =
        activeTab === "all" ||
        company.verificationStatus === activeTab;

      const matchesSearch =
        !term ||
        company.companyName?.toLowerCase().includes(term) ||
        company.companyEmail?.toLowerCase().includes(term) ||
        company.user?.name?.toLowerCase().includes(term);

      return matchesTab && matchesSearch;
    });
  }, [companies, activeTab, search]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const stats = [
    {
      title: "Total Employees",
      value: dashboardStats?.totalEmployees,
      subtitle: "Registered job seekers",
      icon: Users,
      accent: "bg-blue-500/10 text-blue-400",
    },
    {
      title: "Total Employers",
      value: dashboardStats?.totalEmployers,
      subtitle: "Registered employers",
      icon: Building2,
      accent: "bg-violet-500/10 text-violet-400",
    },
    {
      title: "Total Jobs",
      value: dashboardStats?.totalJobs,
      subtitle: "All job postings",
      icon: BriefcaseBusiness,
      accent: "bg-cyan-500/10 text-cyan-400",
    },
    {
      title: "Applications",
      value: dashboardStats?.totalApplications,
      subtitle: "Total job applications",
      icon: FileText,
      accent: "bg-amber-500/10 text-amber-400",
    },
  ];

  const companyStats = [
    {
      title: "Total Companies",
      value: dashboardStats?.totalCompanies,
      icon: Building2,
      color: "text-blue-400",
    },
    {
      title: "Pending Reviews",
      value: dashboardStats?.pendingCompanies,
      icon: Clock3,
      color: "text-amber-400",
    },
    {
      title: "Approved",
      value: dashboardStats?.approvedCompanies,
      icon: CheckCircle2,
      color: "text-emerald-400",
    },
    {
      title: "Rejected",
      value: dashboardStats?.rejectedCompanies,
      icon: XCircle,
      color: "text-red-400",
    },
  ];

  const activityStats = [
    {
      title: "Active Jobs",
      value: dashboardStats?.activeJobs,
      icon: Activity,
      color: "text-emerald-400",
    },
    {
      title: "Shortlisted",
      value: dashboardStats?.shortlistedCandidates,
      icon: UserCheck,
      color: "text-blue-400",
    },
    {
      title: "Interviews",
      value: dashboardStats?.interviewCandidates,
      icon: CalendarDays,
      color: "text-violet-400",
    },
    {
      title: "Hired",
      value: dashboardStats?.hiredCandidates,
      icon: TrendingUp,
      color: "text-emerald-400",
    },
  ];

  // ==========================================
  // NAVIGATION
  // ==========================================

  const navigateToCompanies = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);

    const nextHash = tab === "pending" ? "#pending" : "#companies";
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, "", `${window.location.pathname}${nextHash}`);
    }

    document
      .getElementById("company-verification")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-[#0b1020] text-slate-200">
      <div className="flex min-h-screen">

        {/* ==================================
            SIDEBAR
        ================================== */}

        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[min(18rem,85vw)] flex-col overflow-y-auto border-r border-white/[0.07] bg-[#111827] px-4 py-5 sm:w-64 sm:px-5 sm:py-7 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
                <BriefcaseBusiness size={23} />
              </div>

              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-white">
                  CareerConnect
                </h2>

                <p className="text-xs text-slate-500">
                  Administration
                </p>
              </div>
            </div>

            <button
              onClick={() => setSidebarOpen(false)}
              className="text-slate-400 lg:hidden"
            >
              <X size={21} />
            </button>
          </div>

          <div className="mt-11">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-600">
              Main Menu
            </p>

            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
                setSidebarOpen(false);
              }}
              className="flex w-full items-center gap-3 rounded-xl border border-emerald-400/10 bg-emerald-500/10 px-4 py-3 font-semibold text-emerald-400"
            >
              <LayoutDashboard size={19} />
              <span className="text-sm">Overview</span>
            </button>

            <button
              onClick={() => navigateToCompanies("all")}
              className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-white/[0.05] hover:text-white"
            >
              <Building2 size={19} />
              Companies
            </button>

            <button
              onClick={() => navigateToCompanies("pending")}
              className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-white/[0.05] hover:text-white"
            >
              <Clock3 size={19} />
              Pending Reviews

              {(dashboardStats?.pendingCompanies || 0) > 0 && (
                <span className="ml-auto rounded-full bg-amber-400/10 px-2 py-0.5 text-xs text-amber-400">
                  {dashboardStats.pendingCompanies}
                </span>
              )}
            </button>
          </div>

          <div className="mt-9">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-600">
              Platform
            </p>

            <Link
  to="/admin/users"
  onClick={() => setSidebarOpen(false)}
  className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-emerald-500/10 hover:text-emerald-400"
>
  <Users size={19} />
  <span>User Management</span>
  <ChevronRight size={15} className="ml-auto" />
</Link>

            <Link
  to="/admin/jobs"
  onClick={() => setSidebarOpen(false)}
  className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-emerald-500/10 hover:text-emerald-400"
>
  <Users size={19} />
  <span>Job Management</span>
  <ChevronRight size={15} className="ml-auto" />
</Link>

            <Link
  to="/admin/analytics"
  onClick={() => setSidebarOpen(false)}
  className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-emerald-500/10 hover:text-emerald-400"
>
  <Users size={19} />
  <span>Analytics</span>
  <ChevronRight size={15} className="ml-auto" />
</Link>
          </div>

          <div className="mt-auto rounded-2xl border border-emerald-400/10 bg-emerald-500/[0.07] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <ShieldCheck size={22} />
            </div>

            <p className="mt-3 text-sm font-bold text-white">
              Admin Access
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              Securely manage companies, employers and platform activities.
            </p>

            <div className="mt-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
              <CircleDot size={11} />
              Secure Session
            </div>
          </div>
        </aside>

        {/* SIDEBAR OVERLAY */}

        {sidebarOpen && (
          <button
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          />
        )}

        {/* ==================================
            MAIN CONTENT
        ================================== */}

        <main className="min-w-0 w-full flex-1 px-3 py-4 sm:px-7 sm:py-6 lg:px-10 lg:py-8">

          {/* TOPBAR */}

          <header className="mb-6 sm:mb-9 flex items-center justify-between gap-3 border-b border-white/[0.07] pb-5">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-white/10 bg-[#151c2c] p-2.5 text-white lg:hidden"
              >
                <Menu size={21} />
              </button>

              <div>
                <p className="text-xs font-semibold tracking-wider text-emerald-400">
                  CAREERCONNECT / ADMIN
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Dashboard / Overview
                </p>
              </div>
            </div>

            <button
              onClick={() => fetchDashboard(true)}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#151c2c] px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-emerald-400/30 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />

              <span className="hidden sm:inline">
                {refreshing ? "Refreshing..." : "Refresh"}
              </span>
            </button>
          </header>

          {/* WELCOME */}

          <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                <Activity size={12} />
                Platform Control Center
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
                Admin Overview
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Monitor your platform performance and manage activities.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-[#151c2c] px-4 py-3 text-xs text-slate-400">
              <CalendarDays size={15} className="text-emerald-400" />
              {new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </div>
          </section>

          {/* ERROR */}

          {error && (
            <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
              <AlertCircle size={19} />
              {error}
            </div>
          )}

          {/* ==================================
              OVERVIEW STATISTICS
          ================================== */}

          <section>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-white">
                  Platform Overview
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Key metrics across CareerConnect
                </p>
              </div>

              <span className="rounded-lg border border-white/[0.07] bg-[#151c2c] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Live Data
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              {stats.map((stat) => (
                <StatCard
                  key={stat.title}
                  {...stat}
                  loading={loading}
                />
              ))}
            </div>
          </section>

          {/* ==================================
              COMPANY STATISTICS
          ================================== */}

          <section className="mt-9">
            <div className="mb-4">
              <h2 className="font-bold text-white">
                Company Verification
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Employer registration and verification status
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              {companyStats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="flex items-center gap-3 sm:gap-4 rounded-2xl border border-white/[0.07] bg-[#151c2c] p-3 sm:p-5"
                  >
                    <div className={`rounded-xl bg-white/[0.04] p-2.5 sm:p-3 ${stat.color}`}>
                      <Icon size={22} />
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        {stat.title}
                      </p>

                      <p className="mt-1 text-xl sm:text-2xl font-bold text-white">
                        {loading ? "—" : formatNumber(stat.value)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ==================================
              RECRUITMENT STATISTICS
          ================================== */}

          <section className="mt-9">
            <div className="mb-4">
              <h2 className="font-bold text-white">
                Recruitment Performance
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Job status and candidate progress
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              {activityStats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-white/[0.07] bg-[#151c2c] p-4 sm:p-5"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-400">
                        {stat.title}
                      </p>

                      <Icon size={19} className={stat.color} />
                    </div>

                    <p className="mt-3 text-2xl sm:text-3xl font-bold text-white">
                      {loading ? "—" : formatNumber(stat.value)}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ==================================
              RECENT REGISTRATIONS
          ================================== */}

          <section className="mt-8 sm:mt-10">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-white">
                  Recent Registrations
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Latest employees and employers who joined
                </p>
              </div>

              <Users size={20} className="text-slate-500" />
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#151c2c]">
              {loading ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  Loading registrations...
                </div>
              ) : recentUsers.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  No registrations found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left">
                    <thead className="border-b border-white/[0.07] bg-white/[0.02]">
                      <tr className="text-[10px] uppercase tracking-wider text-slate-500">
                        <th className="px-5 py-4">User</th>
                        <th className="px-5 py-4">Email</th>
                        <th className="px-5 py-4">Role</th>
                        <th className="px-5 py-4">Joined Date</th>
                        <th className="px-5 py-4">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-white/[0.05]">
                      {recentUsers.map((user) => (
                        <tr
                          key={user._id}
                          className="transition hover:bg-white/[0.025]"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="grid h-9 w-9 place-items-center rounded-full bg-emerald-500/10 text-xs font-bold text-emerald-400">
                                {user.name?.charAt(0)?.toUpperCase() || "U"}
                              </div>

                              <span className="text-sm font-semibold text-white">
                                {user.name}
                              </span>
                            </div>
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-400">
                            {user.email}
                          </td>

                          <td className="px-5 py-4">
                            <span className="rounded-lg bg-blue-400/10 px-2.5 py-1 text-xs capitalize text-blue-400">
                              {user.role}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-xs text-slate-400">
                            {formatDate(user.createdAt)}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-lg px-2.5 py-1 text-xs ${
                                user.isActive
                                  ? "bg-emerald-400/10 text-emerald-400"
                                  : "bg-red-400/10 text-red-400"
                              }`}
                            >
                              {user.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          {/* ==================================
              PENDING COMPANIES
          ================================== */}

          <section className="mt-8 sm:mt-10">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-white">
                  Pending Company Reviews
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Companies waiting for administrator approval
                </p>
              </div>

              <button
                onClick={() => navigateToCompanies("pending")}
                className="flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
              >
                View All
                <ChevronRight size={15} />
              </button>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              {loading ? (
                <div className="rounded-2xl border border-white/[0.07] bg-[#151c2c] p-8 text-center text-sm text-slate-500">
                  Loading pending companies...
                </div>
              ) : pendingCompanyList.length === 0 ? (
                <div className="rounded-2xl border border-white/[0.07] bg-[#151c2c] p-8 lg:col-span-2">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-emerald-500/10 text-emerald-400">
                    <CheckCircle2 size={25} />
                  </div>

                  <p className="mt-3 text-center font-semibold text-white">
                    All caught up!
                  </p>

                  <p className="mt-1 text-center text-xs text-slate-500">
                    There are no pending company verification requests.
                  </p>
                </div>
              ) : (
                pendingCompanyList.map((company) => (
                  <div
                    key={company._id}
                    className="rounded-2xl border border-white/[0.07] bg-[#151c2c] p-4 sm:p-5 transition hover:border-amber-400/20"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-white/[0.05] text-emerald-400">
                          {company.logo ? (
                            <img
                              src={company.logo}
                              alt={company.companyName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Building2 size={23} />
                          )}
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-bold text-white">
                            {company.companyName}
                          </h3>

                          <p className="mt-1 truncate text-xs text-slate-500">
                            {company.user?.name || "Employer"}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-full border border-amber-400/20 bg-amber-400/10 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-400">
                        Pending
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-xs text-slate-400">
                      <p className="flex items-center gap-2">
                        <Mail size={13} />
                        {company.companyEmail ||
                          company.user?.email ||
                          "No email"}
                      </p>

                      <p className="flex items-center gap-2">
                        <MapPin size={13} />
                        {company.location || "Location not added"}
                      </p>

                      <p className="flex items-center gap-2">
                        <CalendarDays size={13} />
                        Submitted {formatDate(company.createdAt)}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:gap-3">
                      <button
                        onClick={() => handleApprove(company)}
                        disabled={!!actionLoading}
                        className="w-full sm:flex-1 rounded-xl bg-emerald-500 px-4 py-3 sm:py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600 disabled:opacity-50"
                      >
                        {actionLoading === company._id
                          ? "Processing..."
                          : "Approve Company"}
                      </button>

                      <button
                        onClick={() => {
                          setRejectCompany(company);
                          setRejectionReason("");
                        }}
                        disabled={!!actionLoading}
                        className="w-full sm:w-auto rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 sm:py-2.5 text-xs font-bold text-red-400 transition hover:bg-red-400/20 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* ==================================
              COMPANY VERIFICATION TABLE
          ================================== */}

          <section id="company-verification" className="mt-11 scroll-mt-8">
            <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[2px] text-emerald-400">
                  Management
                </p>

                <h2 className="mt-2 text-2xl font-extrabold text-white">
                  Company Management
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Review and manage employer verification requests.
                </p>
              </div>

              <div className="relative w-full md:max-w-xs">
                <Search
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search companies..."
                  className="w-full rounded-xl border border-white/10 bg-[#151c2c] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-600 transition focus:border-emerald-500/50"
                />
              </div>
            </div>

            {/* FILTER TABS */}

            <div className="mb-5 flex flex-wrap gap-2">
              {tabs.map((tab) => {
                const count =
                  tab === "all"
                    ? dashboardStats?.totalCompanies || 0
                    : dashboardStats?.[
                        tab === "pending"
                          ? "pendingCompanies"
                          : tab === "approved"
                          ? "approvedCompanies"
                          : "rejectedCompanies"
                      ] || 0;

                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-xl px-4 py-2.5 text-xs font-semibold capitalize transition ${
                      activeTab === tab
                        ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/10"
                        : "border border-white/10 bg-[#151c2c] text-slate-400 hover:bg-white/[0.05] hover:text-white"
                    }`}
                  >
                    {tab === "all" ? "All Companies" : tab}

                    <span className="ml-2 text-[10px] opacity-75">
                      {loading ? "—" : count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* COMPANY TABLE */}

            <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#151c2c]">
              <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
                <div>
                  <h3 className="font-bold text-white">
                    Company Applications
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {filteredCompanies.length} companies found
                  </p>
                </div>

                <Building2 size={21} className="text-emerald-400" />
              </div>

              {loading ? (
                <div className="p-12 text-center text-sm text-slate-500">
                  Loading company data...
                </div>
              ) : filteredCompanies.length === 0 ? (
                <div className="p-12 text-center">
                  <Building2
                    size={35}
                    className="mx-auto text-slate-600"
                  />

                  <p className="mt-3 font-semibold text-white">
                    No companies found
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Try another filter or search keyword.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.05]">
                  {filteredCompanies.map((company) => (
                    <div
                      key={company._id}
                      className="p-4 sm:p-6 transition hover:bg-white/[0.02]"
                    >
                      <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
                        <div className="flex min-w-0 gap-4">
                          <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white/[0.05] text-emerald-400">
                            {company.logo ? (
                              <img
                                src={company.logo}
                                alt={company.companyName}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Building2 size={25} />
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold text-white">
                                {company.companyName}
                              </h3>

                              <span
                                className={`rounded-full border px-2.5 py-1 text-[10px] font-bold capitalize ${
                                  statusStyles[company.verificationStatus]
                                }`}
                              >
                                {company.verificationStatus}
                              </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-400">
                              {company.user?.name || "Employer"}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                              <span className="flex items-center gap-1.5">
                                <Mail size={13} />
                                {company.companyEmail ||
                                  company.user?.email ||
                                  "No email"}
                              </span>

                              <span className="flex items-center gap-1.5">
                                <MapPin size={13} />
                                {company.location || "Location not added"}
                              </span>

                              {company.phone && (
                                <span className="flex items-center gap-1.5">
                                  <Phone size={13} />
                                  {company.phone}
                                </span>
                              )}

                              {company.website && (
                                <a
                                  href={
                                    company.website.startsWith("http")
                                      ? company.website
                                      : `https://${company.website}`
                                  }
                                  target="_blank"
                                  rel="noreferrer"
                                  className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300"
                                >
                                  <Globe size={13} />
                                  Website
                                  <ExternalLink size={11} />
                                </a>
                              )}
                            </div>

                            {company.rejectionReason && (
                              <p className="mt-3 text-xs text-red-400">
                                Reason: {company.rejectionReason}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex w-full flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center xl:w-auto xl:justify-end">
                          <div className="mr-2 text-xs text-slate-500">
                            Submitted

                            <p className="mt-1 font-semibold text-slate-300">
                              {formatDate(company.createdAt)}
                            </p>
                          </div>

                          {company.verificationStatus === "pending" && (
                            <>
                              <button
                                onClick={() => handleApprove(company)}
                                disabled={!!actionLoading}
                                className="rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600 disabled:opacity-50"
                              >
                                {actionLoading === company._id
                                  ? "Processing..."
                                  : "Approve"}
                              </button>

                              <button
                                onClick={() => {
                                  setRejectCompany(company);
                                  setRejectionReason("");
                                }}
                                disabled={!!actionLoading}
                                className="w-full sm:w-auto rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 sm:py-2.5 text-xs font-bold text-red-400 transition hover:bg-red-400/20 disabled:opacity-50"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* FOOTER */}

          <footer className="mt-10 flex flex-col justify-between gap-2 border-t border-white/[0.07] py-6 text-xs text-slate-600 sm:flex-row">
            <p>© 2026 CareerConnect Admin Panel</p>

            <p className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-emerald-400" />
              Secure Administration
            </p>
          </footer>
        </main>
      </div>

      {/* ==================================
          REJECTION MODAL
      ================================== */}

      {rejectCompany && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/75 p-3 sm:p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-md rounded-2xl border border-white/10 bg-[#151c2c] p-4 sm:p-6 shadow-2xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-400/10 text-red-400">
              <XCircle size={24} />
            </div>

            <h2 className="text-xl font-extrabold text-white">
              Reject Company
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Provide a reason for rejecting{" "}
              <span className="font-semibold text-white">
                {rejectCompany.companyName}
              </span>.
            </p>

            <textarea
              rows={4}
              maxLength={1000}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="mt-5 w-full resize-none rounded-xl border border-white/10 bg-[#0b1020] p-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-500/50"
            />

            <p className="mt-1 text-right text-[10px] text-slate-600">
              {rejectionReason.length}/1000
            </p>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:gap-3">
              <button
                onClick={() => {
                  setRejectCompany(null);
                  setRejectionReason("");
                }}
                disabled={!!actionLoading}
                className="flex-1 rounded-xl border border-white/10 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.05]"
              >
                Cancel
              </button>

              <button
                onClick={handleReject}
                disabled={!rejectionReason.trim() || !!actionLoading}
                className="flex-1 rounded-xl bg-red-500 py-3 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-40"
              >
                {actionLoading ? "Processing..." : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
