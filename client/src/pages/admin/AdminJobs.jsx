
import { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  Building2,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  CalendarDays,
  Loader2,
  AlertCircle,
  Menu,
  X,
  Activity,
  Filter,
  MapPin,
  Clock3,
  UserRound,
  FileText,
  Ban,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  Eye,
} from "lucide-react";

import api from "../../services/api";
import AdminSidebar from "../../components/AdminSidebar";

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatSalary = (min, max) => {
  if (min == null && max == null) return "Not disclosed";

  const format = (value) =>
    new Intl.NumberFormat("en-IN", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);

  if (min != null && max != null) {
    return `₹${format(min)} - ₹${format(max)}`;
  }

  return min != null ? `From ₹${format(min)}` : `Up to ₹${format(max)}`;
};

const statusStyles = {
  active: "bg-emerald-400/10 text-emerald-400 border-emerald-400/20",
  closed: "bg-slate-400/10 text-slate-400 border-slate-400/20",
  suspended: "bg-red-400/10 text-red-400 border-red-400/20",
};

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);

  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    closedJobs: 0,
    suspendedJobs: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState("");

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedAction, setSelectedAction] = useState("");

  // =====================================
  // FETCH JOBS
  // =====================================

  const fetchJobs = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/admin/jobs", {
        params: {
          search,
          status,
          page,
          limit: 10,
        },
      });

      const data = response.data;

      setJobs(data.jobs || []);
      setStats(data.stats || {});
      setTotalPages(data.pagination?.totalPages || 1);
      setTotalJobs(data.pagination?.totalJobs || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load jobs. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchJobs();
    }, 350);

    return () => clearTimeout(timer);
  }, [fetchJobs]);

  // =====================================
  // FILTERS
  // =====================================

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusFilter = (value) => {
    setStatus(value);
    setPage(1);
  };

  // =====================================
  // UPDATE JOB STATUS
  // =====================================

  const confirmStatusUpdate = async () => {
    if (!selectedJob || !selectedAction) return;

    try {
      setUpdatingId(selectedJob._id);
      setError("");
      setSuccessMessage("");

      const response = await api.patch(
        `/admin/jobs/${selectedJob._id}/status`,
        {
          status: selectedAction,
        }
      );

      setSuccessMessage(
        response.data.message || "Job status updated successfully."
      );

      setSelectedJob(null);
      setSelectedAction("");

      await fetchJobs(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update job status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const openActionModal = (job, action) => {
    setSelectedJob(job);
    setSelectedAction(action);
  };

  // =====================================
  // STATISTICS
  // =====================================

  const statCards = [
    {
      title: "Total Jobs",
      value: stats.totalJobs,
      subtitle: "All posted jobs",
      icon: BriefcaseBusiness,
      color: "text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      title: "Active Jobs",
      value: stats.activeJobs,
      subtitle: "Currently available",
      icon: CheckCircle2,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
    },
    {
      title: "Closed Jobs",
      value: stats.closedJobs,
      subtitle: "No longer accepting applications",
      icon: Clock3,
      color: "text-slate-400",
      background: "bg-slate-400/10",
    },
    {
      title: "Suspended Jobs",
      value: stats.suspendedJobs,
      subtitle: "Restricted by administrator",
      icon: Ban,
      color: "text-red-400",
      background: "bg-red-500/10",
    },
  ];

  // =====================================
  // JOB STATUS BADGE
  // =====================================

  const StatusBadge = ({ value }) => (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${
        statusStyles[value] || statusStyles.closed
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          value === "active"
            ? "bg-emerald-400"
            : value === "suspended"
              ? "bg-red-400"
              : "bg-slate-400"
        }`}
      />
      {value}
    </span>
  );

  // =====================================
  // JOB CARD
  // =====================================

  const JobCard = ({ job }) => (
    <div className="min-w-0 rounded-xl border border-white/[0.07] bg-[#111827] p-3 sm:p-4">
      <div className="flex items-start gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-emerald-400/10 bg-emerald-500/10 text-emerald-400">
          <BriefcaseBusiness size={21} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="break-words font-bold text-white">
            {job.title}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            {job.company?.companyName || "Company unavailable"}
          </p>

          <div className="mt-3">
            <StatusBadge value={job.status} />
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <MapPin size={14} />
          <span className="truncate">{job.location}</span>
        </div>

        <div className="flex items-center gap-2">
          <Clock3 size={14} />
          <span>{job.jobType}</span>
        </div>

        <div className="flex items-center gap-2">
          <UserRound size={14} />
          <span className="truncate">
            {job.employer?.name || "Unknown employer"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <FileText size={14} />
          <span>{job.applicationCount || 0} applications</span>
        </div>
      </div>

      <div className="mt-3 text-xs text-slate-500">
        {formatSalary(job.salaryMin, job.salaryMax)}
      </div>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.07] pt-4">
        {job.status === "active" && (
          <>
            <button
              onClick={() => openActionModal(job, "suspended")}
              className="min-h-11 flex-1 rounded-lg bg-red-400/10 px-3 py-2.5 text-xs font-bold text-red-400"
            >
              Suspend
            </button>

            <button
              onClick={() => openActionModal(job, "closed")}
              className="min-h-11 flex-1 rounded-lg bg-slate-400/10 px-3 py-2.5 text-xs font-bold text-slate-300"
            >
              Close Job
            </button>
          </>
        )}

        {job.status === "suspended" && (
          <button
            onClick={() => openActionModal(job, "active")}
            className="min-h-11 w-full rounded-lg bg-emerald-400/10 px-3 py-2.5 text-xs font-bold text-emerald-400"
          >
            Reactivate Job
          </button>
        )}

        {job.status === "closed" && (
          <button
            onClick={() => openActionModal(job, "active")}
            className="min-h-11 w-full rounded-lg bg-emerald-400/10 px-3 py-2.5 text-xs font-bold text-emerald-400"
          >
            Reopen Job
          </button>
        )}
      </div>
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

        {/* MAIN CONTENT */}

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
                  Dashboard / Job Management
                </p>
              </div>
            </div>

            <button
              onClick={() => fetchJobs(true)}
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
                Job Management
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Monitor, review and manage all job postings.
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

          {/* ALERTS */}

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
                className="ml-auto"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {/* STATISTICS */}

          <section>
            <div className="mb-4">
              <h2 className="font-bold text-white">
                Job Overview
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Posting statistics across CareerConnect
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

                      <Activity
                        size={17}
                        className="text-slate-600"
                      />
                    </div>

                    <p className="mt-3 text-xs font-medium text-slate-400 sm:mt-5 sm:text-sm">
                      {card.title}
                    </p>

                    <p className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                      {loading ? "—" : card.value || 0}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-500 sm:mt-2 sm:text-xs">
                      {card.subtitle}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* JOB DIRECTORY */}

          <section className="mt-10">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[2px] text-emerald-400">
                  Posting Administration
                </p>

                <h2 className="mt-2 text-2xl font-extrabold text-white">
                  Job Directory
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Review job postings and control their availability.
                </p>
              </div>

              <span className="rounded-lg border border-white/[0.07] bg-[#151c2c] px-3 py-2 text-xs font-semibold text-slate-400">
                {loading ? "Loading..." : `${totalJobs} jobs`}
              </span>
            </div>

            {/* SEARCH AND FILTER */}

            <div className="mb-5 rounded-2xl border border-white/[0.07] bg-[#151c2c] p-4 sm:p-5">
              <div className="flex flex-col gap-3 lg:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder="Search job title, company or location..."
                    className="w-full rounded-xl border border-white/10 bg-[#0b1020] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-500/50"
                  />
                </div>

                <div className="relative">
                  <Filter
                    size={15}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <select
                    value={status}
                    onChange={(e) => handleStatusFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-white/10 bg-[#0b1020] py-3 pl-10 pr-10 text-sm text-slate-300 outline-none focus:border-emerald-500/50 sm:w-48"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="closed">Closed</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  Quick filters
                </span>

                {[
                  { label: "All Jobs", value: "all" },
                  { label: "Active", value: "active" },
                  { label: "Closed", value: "closed" },
                  { label: "Suspended", value: "suspended" },
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => {
                      setStatus(item.value);
                      setPage(1);
                    }}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      status === item.value
                        ? "bg-emerald-500 text-white"
                        : "border border-white/10 bg-white/[0.02] text-slate-400 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* JOB TABLE */}

            <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#151c2c]">
              <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
                <div>
                  <h3 className="font-bold text-white">
                    All Job Postings
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Employer postings and moderation controls
                  </p>
                </div>

                <BriefcaseBusiness
                  size={21}
                  className="text-emerald-400"
                />
              </div>

              {loading ? (
                <div className="flex min-h-72 flex-col items-center justify-center gap-3">
                  <Loader2
                    size={30}
                    className="animate-spin text-emerald-400"
                  />
                  <p className="text-sm text-slate-500">
                    Loading job postings...
                  </p>
                </div>
              ) : jobs.length === 0 ? (
                <div className="p-12 text-center">
                  <BriefcaseBusiness
                    size={35}
                    className="mx-auto text-slate-600"
                  />
                  <p className="mt-3 font-semibold text-white">
                    No jobs found
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Try changing your search or status filter.
                  </p>
                </div>
              ) : (
                <>
                  {/* DESKTOP TABLE */}

                  <div className="hidden overflow-x-auto xl:block">
                    <table className="w-full min-w-[1050px] text-left">
                      <thead className="border-b border-white/[0.07] bg-white/[0.02]">
                        <tr className="text-[10px] uppercase tracking-wider text-slate-500">
                          <th className="px-5 py-4">Job Details</th>
                          <th className="px-5 py-4">Employer</th>
                          <th className="px-5 py-4">Job Type</th>
                          <th className="px-5 py-4">Applications</th>
                          <th className="px-5 py-4">Status</th>
                          <th className="px-5 py-4 text-right">Actions</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-white/[0.05]">
                        {jobs.map((job) => (
                          <tr
                            key={job._id}
                            className="transition hover:bg-white/[0.025]"
                          >
                            <td className="max-w-[280px] px-5 py-5">
                              <p className="font-semibold text-white">
                                {job.title}
                              </p>

                              <p className="mt-1 text-xs text-emerald-400">
                                {job.company?.companyName || "Unknown company"}
                              </p>

                              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                <MapPin size={12} />
                                {job.location}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                {formatSalary(job.salaryMin, job.salaryMax)}
                              </p>
                            </td>

                            <td className="px-5 py-5">
                              <p className="text-sm font-medium text-slate-200">
                                {job.employer?.name || "Unknown"}
                              </p>
                              <p className="mt-1 max-w-48 break-all text-xs text-slate-500">
                                {job.employer?.email || "No email"}
                              </p>
                            </td>

                            <td className="px-5 py-5">
                              <span className="rounded-lg bg-blue-400/10 px-3 py-1.5 text-xs font-semibold text-blue-400">
                                {job.jobType}
                              </span>
                            </td>

                            <td className="px-5 py-5">
                              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                                <FileText
                                  size={15}
                                  className="text-emerald-400"
                                />
                                {job.applicationCount || 0}
                              </div>
                            </td>

                            <td className="px-5 py-5">
                              <StatusBadge value={job.status} />
                            </td>

                            <td className="px-5 py-5">
                              <div className="flex justify-end gap-2">
                                {job.status === "active" && (
                                  <>
                                    <button
                                      title="Suspend job"
                                      onClick={() =>
                                        openActionModal(job, "suspended")
                                      }
                                      className="rounded-lg border border-red-400/20 bg-red-400/10 p-2.5 text-red-400 hover:bg-red-400/20"
                                    >
                                      <Ban size={15} />
                                    </button>

                                    <button
                                      title="Close job"
                                      onClick={() =>
                                        openActionModal(job, "closed")
                                      }
                                      className="rounded-lg border border-slate-400/20 bg-slate-400/10 p-2.5 text-slate-300 hover:bg-slate-400/20"
                                    >
                                      <PauseCircle size={15} />
                                    </button>
                                  </>
                                )}

                                {(job.status === "suspended" ||
                                  job.status === "closed") && (
                                  <button
                                    title="Reactivate job"
                                    onClick={() =>
                                      openActionModal(job, "active")
                                    }
                                    className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 p-2.5 text-emerald-400 hover:bg-emerald-400/20"
                                  >
                                    <PlayCircle size={15} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* MOBILE AND TABLET CARDS */}

                  <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 xl:hidden">
                    {jobs.map((job) => (
                      <JobCard key={job._id} job={job} />
                    ))}
                  </div>
                </>
              )}

              {/* PAGINATION */}

              {!loading && jobs.length > 0 && (
                <div className="flex flex-col justify-between gap-3 border-t border-white/[0.07] px-3 py-4 sm:flex-row sm:items-center sm:px-5">
                  <p className="text-xs text-slate-500">
                    Showing{" "}
                    <span className="font-semibold text-slate-300">
                      {jobs.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-slate-300">
                      {totalJobs}
                    </span>{" "}
                    jobs
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                      disabled={page === 1}
                      className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-400 hover:bg-white/[0.05] hover:text-white disabled:opacity-30"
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
                      className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-400 hover:bg-white/[0.05] hover:text-white disabled:opacity-30"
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

      {/* =====================================
          STATUS CONFIRMATION MODAL
      ===================================== */}

      {selectedJob && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!updatingId) {
              setSelectedJob(null);
              setSelectedAction("");
            }
          }}
        >
          <div
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/10 bg-[#151c2c] p-4 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`mb-4 grid h-12 w-12 place-items-center rounded-xl ${
                selectedAction === "active"
                  ? "bg-emerald-400/10 text-emerald-400"
                  : selectedAction === "suspended"
                    ? "bg-red-400/10 text-red-400"
                    : "bg-slate-400/10 text-slate-300"
              }`}
            >
              {selectedAction === "active" ? (
                <PlayCircle size={24} />
              ) : selectedAction === "suspended" ? (
                <Ban size={24} />
              ) : (
                <PauseCircle size={24} />
              )}
            </div>

            <h2 className="text-xl font-extrabold text-white">
              {selectedAction === "active"
                ? "Reactivate Job?"
                : selectedAction === "suspended"
                  ? "Suspend Job?"
                  : "Close Job?"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Are you sure you want to{" "}
              <span className="font-semibold text-white">
                {selectedAction}
              </span>{" "}
              the job posting{" "}
              <span className="font-semibold text-white">
                {selectedJob.title}
              </span>
              ?
            </p>

            {selectedAction === "suspended" && (
              <div className="mt-4 rounded-xl border border-red-400/10 bg-red-400/[0.06] p-3 text-xs leading-5 text-red-300">
                This job will no longer appear in public job listings.
                Existing applications will be preserved.
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setSelectedJob(null);
                  setSelectedAction("");
                }}
                disabled={!!updatingId}
                className="flex-1 rounded-xl border border-white/10 py-3 text-sm font-semibold text-slate-300 hover:bg-white/[0.05] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmStatusUpdate}
                disabled={!!updatingId}
                className={`flex-1 rounded-xl py-3 text-sm font-bold text-white disabled:opacity-50 ${
                  selectedAction === "active"
                    ? "bg-emerald-500 hover:bg-emerald-600"
                    : selectedAction === "suspended"
                      ? "bg-red-500 hover:bg-red-600"
                      : "bg-slate-600 hover:bg-slate-500"
                }`}
              >
                {updatingId ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 size={16} className="animate-spin" />
                    Updating...
                  </span>
                ) : (
                  "Confirm"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
