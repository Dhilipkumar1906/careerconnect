
import { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  UserX,
  BriefcaseBusiness,
  Building2,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Mail,
  CalendarDays,
  Loader2,
  AlertCircle,
  Menu,
  X,
  ChevronRight as ArrowRight,
  CircleDot,
  Activity,
  Ban,
  CheckCircle2,
  Filter,
} from "lucide-react";

import api from "../../services/api";
import AdminSidebar from "../../components/AdminSidebar";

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

export default function AdminUsers() {
  const [users, setUsers] = useState([]);

  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalEmployers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
  });

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState("");

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // ==========================================
  // FETCH USERS
  // ==========================================

  const fetchUsers = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/admin/users", {
        params: {
          search,
          role,
          status,
          page,
          limit: 10,
        },
      });

      const data = response.data;

      setUsers(data.users || []);
      setStats(data.stats || {});
      setTotalPages(data.pagination?.totalPages || 1);
      setTotalUsers(data.pagination?.totalUsers || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load users. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, role, status, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 350);

    return () => clearTimeout(timer);
  }, [fetchUsers]);

  // ==========================================
  // FILTER HANDLERS
  // ==========================================

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleRoleChange = (value) => {
    setRole(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  // ==========================================
  // ACTIVATE / DEACTIVATE USER
  // ==========================================

  const handleStatusUpdate = async () => {
    if (!selectedUser) return;

    const user = selectedUser;

    try {
      setUpdatingId(user._id);
      setError("");
      setSuccessMessage("");

      const response = await api.patch(
        `/admin/users/${user._id}/status`,
        {
          isActive: !user.isActive,
        }
      );

      setSuccessMessage(response.data.message);
      setSelectedUser(null);

      await fetchUsers(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update account status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  // ==========================================
  // STATISTICS
  // ==========================================

  const statCards = [
    {
      title: "Total Employees",
      value: stats.totalEmployees,
      subtitle: "Registered job seekers",
      icon: Users,
      color: "text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      title: "Total Employers",
      value: stats.totalEmployers,
      subtitle: "Registered employers",
      icon: Building2,
      color: "text-violet-400",
      background: "bg-violet-500/10",
    },
    {
      title: "Active Users",
      value: stats.activeUsers,
      subtitle: "Currently active accounts",
      icon: UserCheck,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
    },
    {
      title: "Inactive Users",
      value: stats.inactiveUsers,
      subtitle: "Deactivated accounts",
      icon: UserX,
      color: "text-red-400",
      background: "bg-red-500/10",
    },
  ];

  // ==========================================
  // USER CARD
  // ==========================================

  const UserAvatar = ({ user }) => (
    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-emerald-400/10 bg-emerald-500/10 text-sm font-bold text-emerald-400">
      {user.name?.charAt(0)?.toUpperCase() || "U"}
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0b1020] text-slate-200">
      <div className="flex min-h-screen">

        {/* SHARED ADMIN SIDEBAR */}
        <AdminSidebar
          isOpen={sidebarOpen}
          setIsOpen={setSidebarOpen}
        />

        {/* ==================================
            MAIN CONTENT
        ================================== */}

        <main className="min-w-0 w-full flex-1 px-3 py-4 sm:px-7 sm:py-6 lg:px-10 lg:py-8">

          {/* TOPBAR */}

          <header className="mb-6 flex items-center justify-between gap-2 border-b border-white/[0.07] pb-4 sm:mb-9 sm:gap-4 sm:pb-5">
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
                  Dashboard / User Management
                </p>
              </div>
            </div>

            <button
              onClick={() => fetchUsers(true)}
              disabled={refreshing || loading}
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

          {/* PAGE HEADER */}

          <section className="mb-6 flex flex-col justify-between gap-3 sm:mb-8 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                <ShieldCheck size={12} />
                Platform Administration
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                User Management
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Monitor, manage and control employee and employer accounts.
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

          {/* NOTIFICATIONS */}

          {error && (
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
              <AlertCircle size={19} />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-300">
              <CheckCircle2 size={19} />
              <span>{successMessage}</span>
              <button
                onClick={() => setSuccessMessage("")}
                className="ml-auto text-emerald-300 hover:text-white"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {/* STATISTICS */}

          <section>
            <div className="mb-4">
              <h2 className="font-bold text-white">
                User Overview
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Account statistics across CareerConnect
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              {statCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className="group min-w-0 rounded-2xl border border-white/[0.07] bg-[#151c2c] p-3 transition duration-300 hover:-translate-y-1 hover:border-white/15 hover:bg-[#192235] sm:p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`grid h-11 w-11 place-items-center rounded-xl ${card.background} ${card.color}`}>
                        <Icon size={21} />
                      </div>

                      <ArrowRight
                        size={17}
                        className="text-slate-600 transition group-hover:text-slate-300"
                      />
                    </div>

                    <p className="mt-3 text-xs font-medium text-slate-400 sm:mt-5 sm:text-sm">
                      {card.title}
                    </p>

                    <p className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                      {loading ? "—" : formatNumber(card.value)}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-500 sm:mt-2 sm:text-xs">
                      {card.subtitle}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* USER MANAGEMENT TABLE */}

          <section className="mt-7 sm:mt-10">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:mb-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[2px] text-emerald-400">
                  Account Administration
                </p>

                <h2 className="mt-2 text-2xl font-extrabold text-white">
                  Registered Users
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Search and manage all platform accounts.
                </p>
              </div>

              <span className="rounded-lg border border-white/[0.07] bg-[#151c2c] px-3 py-2 text-xs font-semibold text-slate-400">
                {loading ? "Loading..." : `${formatNumber(totalUsers)} users`}
              </span>
            </div>

            {/* SEARCH AND FILTERS */}

            <div className="mb-5 rounded-2xl border border-white/[0.07] bg-[#151c2c] p-3 sm:p-5">
              <div className="flex flex-col gap-3 xl:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder="Search by name or email..."
                    className="w-full rounded-xl border border-white/10 bg-[#0b1020] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-600 transition focus:border-emerald-500/50"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-row">
                  <div className="relative">
                    <Filter
                      size={15}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                    />

                    <select
                      value={role}
                      onChange={(e) => handleRoleChange(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-white/10 bg-[#0b1020] py-3 pl-10 pr-9 text-sm text-slate-300 outline-none focus:border-emerald-500/50 sm:w-44"
                    >
                      <option value="all">All Roles</option>
                      <option value="employee">Employees</option>
                      <option value="employer">Employers</option>
                    </select>
                  </div>

                  <select
                    value={status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="rounded-xl border border-white/10 bg-[#0b1020] px-4 py-3 text-sm text-slate-300 outline-none focus:border-emerald-500/50 sm:w-40"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  Quick filters
                </span>

                {[
                  { label: "All Users", role: "all", status: "all" },
                  { label: "Employees", role: "employee", status: "all" },
                  { label: "Employers", role: "employer", status: "all" },
                  { label: "Active", role: "all", status: "active" },
                  { label: "Inactive", role: "all", status: "inactive" },
                ].map((filter) => {
                  const active =
                    role === filter.role &&
                    status === filter.status;

                  return (
                    <button
                      key={filter.label}
                      onClick={() => {
                        setRole(filter.role);
                        setStatus(filter.status);
                        setPage(1);
                      }}
                      className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? "bg-emerald-500 text-white"
                          : "border border-white/10 bg-white/[0.02] text-slate-400 hover:bg-white/[0.06] hover:text-white"
                      }`}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* TABLE */}

            <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#151c2c]">
              <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
                <div>
                  <h3 className="font-bold text-white">
                    User Directory
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Account details and access controls
                  </p>
                </div>

                <Users size={21} className="text-emerald-400" />
              </div>

              {loading ? (
                <div className="flex min-h-72 flex-col items-center justify-center gap-3">
                  <Loader2
                    size={30}
                    className="animate-spin text-emerald-400"
                  />
                  <p className="text-sm text-slate-500">
                    Loading user accounts...
                  </p>
                </div>
              ) : users.length === 0 ? (
                <div className="p-12 text-center">
                  <Users
                    size={35}
                    className="mx-auto text-slate-600"
                  />
                  <p className="mt-3 font-semibold text-white">
                    No users found
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Try another search keyword or filter.
                  </p>
                </div>
              ) : (
                <>
                  {/* DESKTOP TABLE */}

                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[750px] text-left">
                      <thead className="border-b border-white/[0.07] bg-white/[0.02]">
                        <tr className="text-[10px] uppercase tracking-wider text-slate-500">
                          <th className="px-5 py-4">User</th>
                          <th className="px-5 py-4">Role</th>
                          <th className="px-5 py-4">Joined Date</th>
                          <th className="px-5 py-4">Status</th>
                          <th className="px-5 py-4 text-right">Action</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-white/[0.05]">
                        {users.map((user) => (
                          <tr
                            key={user._id}
                            className="transition hover:bg-white/[0.025]"
                          >
                            <td className="px-5 py-5">
                              <div className="flex items-center gap-3">
                                <UserAvatar user={user} />

                                <div className="min-w-0">
                                  <p className="font-semibold text-white">
                                    {user.name}
                                  </p>
                                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                                    <Mail size={12} />
                                    {user.email}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-5 py-5">
                              <span
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                                  user.role === "employee"
                                    ? "bg-blue-400/10 text-blue-400"
                                    : "bg-violet-400/10 text-violet-400"
                                }`}
                              >
                                {user.role}
                              </span>
                            </td>

                            <td className="px-5 py-5 text-xs text-slate-400">
                              <div className="flex items-center gap-2">
                                <CalendarDays
                                  size={14}
                                  className="text-slate-500"
                                />
                                {formatDate(user.createdAt)}
                              </div>
                            </td>

                            <td className="px-5 py-5">
                              <span
                                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                  user.isActive
                                    ? "bg-emerald-400/10 text-emerald-400"
                                    : "bg-red-400/10 text-red-400"
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    user.isActive
                                      ? "bg-emerald-400"
                                      : "bg-red-400"
                                  }`}
                                />
                                {user.isActive ? "Active" : "Inactive"}
                              </span>
                            </td>

                            <td className="px-5 py-5 text-right">
                              <button
                                onClick={() => setSelectedUser(user)}
                                disabled={updatingId === user._id}
                                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-xs font-bold transition disabled:opacity-50 ${
                                  user.isActive
                                    ? "border border-red-400/20 bg-red-400/10 text-red-400 hover:bg-red-400/20"
                                    : "border border-emerald-400/20 bg-emerald-400/10 text-emerald-400 hover:bg-emerald-400/20"
                                }`}
                              >
                                {user.isActive ? (
                                  <Ban size={14} />
                                ) : (
                                  <UserCheck size={14} />
                                )}
                                {user.isActive ? "Deactivate" : "Activate"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* MOBILE USER CARDS */}

                  <div className="space-y-3 p-3 sm:p-4 md:hidden">
                    {users.map((user) => (
                      <div
                        key={user._id}
                        className="min-w-0 rounded-xl border border-white/[0.07] bg-[#111827] p-3 sm:p-4"
                      >
                        <div className="flex items-start gap-3">
                          <UserAvatar user={user} />

                          <div className="min-w-0 flex-1">
                            <p className="break-words font-semibold text-white">
                              {user.name}
                            </p>

                            <p className="mt-1 break-all text-xs text-slate-500">
                              {user.email}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-2">
                              <span className="rounded-lg bg-blue-400/10 px-2.5 py-1 text-xs capitalize text-blue-400">
                                {user.role}
                              </span>

                              <span
                                className={`rounded-lg px-2.5 py-1 text-xs ${
                                  user.isActive
                                    ? "bg-emerald-400/10 text-emerald-400"
                                    : "bg-red-400/10 text-red-400"
                                }`}
                              >
                                {user.isActive ? "Active" : "Inactive"}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                          <CalendarDays size={14} />
                          Joined {formatDate(user.createdAt)}
                        </div>

                        <button
                          onClick={() => setSelectedUser(user)}
                          className={`mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold ${
                            user.isActive
                              ? "bg-red-400/10 text-red-400"
                              : "bg-emerald-400/10 text-emerald-400"
                          }`}
                        >
                          {user.isActive ? (
                            <Ban size={14} />
                          ) : (
                            <UserCheck size={14} />
                          )}
                          {user.isActive ? "Deactivate Account" : "Activate Account"}
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* PAGINATION */}

              {!loading && users.length > 0 && (
                <div className="flex flex-col justify-between gap-3 border-t border-white/[0.07] px-3 py-4 sm:flex-row sm:items-center sm:px-5">
                  <p className="text-xs text-slate-500">
                    Showing{" "}
                    <span className="font-semibold text-slate-300">
                      {users.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-slate-300">
                      {formatNumber(totalUsers)}
                    </span>{" "}
                    users
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                      disabled={page === 1}
                      className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-400 transition hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ChevronLeft size={15} />
                      Previous
                    </button>

                    <span className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-400">
                      {page} / {totalPages}
                    </span>

                    <button
                      onClick={() =>
                        setPage((prev) => Math.min(totalPages, prev + 1))
                      }
                      disabled={page >= totalPages}
                      className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-400 transition hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      Next
                      <ChevronRight size={15} />
                    </button>
                  </div>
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
          ACTIVATE / DEACTIVATE MODAL
      ================================== */}

      {selectedUser && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => !updatingId && setSelectedUser(null)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/10 bg-[#151c2c] p-4 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${
                selectedUser.isActive
                  ? "bg-red-400/10 text-red-400"
                  : "bg-emerald-400/10 text-emerald-400"
              }`}
            >
              {selectedUser.isActive ? (
                <Ban size={24} />
              ) : (
                <UserCheck size={24} />
              )}
            </div>

            <h2 className="text-xl font-extrabold text-white">
              {selectedUser.isActive
                ? "Deactivate Account?"
                : "Activate Account?"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Are you sure you want to{" "}
              <span className="font-semibold text-white">
                {selectedUser.isActive ? "deactivate" : "activate"}
              </span>{" "}
              the account of{" "}
              <span className="font-semibold text-white">
                {selectedUser.name}
              </span>?
            </p>

            {selectedUser.isActive && (
              <div className="mt-4 rounded-xl border border-red-400/10 bg-red-400/[0.06] p-3 text-xs leading-5 text-red-300">
                This user will lose access to protected platform features
                after their next API request.
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setSelectedUser(null)}
                disabled={!!updatingId}
                className="flex-1 rounded-xl border border-white/10 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.05] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleStatusUpdate}
                disabled={!!updatingId}
                className={`flex-1 rounded-xl py-3 text-sm font-bold text-white transition disabled:opacity-50 ${
                  selectedUser.isActive
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-emerald-500 hover:bg-emerald-600"
                }`}
              >
                {updatingId ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 size={16} className="animate-spin" />
                    Processing...
                  </span>
                ) : selectedUser.isActive ? (
                  "Confirm Deactivate"
                ) : (
                  "Confirm Activate"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
