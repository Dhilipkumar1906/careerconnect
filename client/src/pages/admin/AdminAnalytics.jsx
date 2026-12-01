
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  CircleDot,
  Clock3,
  Download,
  FileText,
  LayoutDashboard,
  Menu,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Users,
  X,
  XCircle,
} from "lucide-react";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import api from "../../services/api";
import AdminSidebar from "../../components/AdminSidebar";

const STATUS_COLORS = {
  applied: "#38bdf8",
  shortlisted: "#a78bfa",
  interview: "#fbbf24",
  hired: "#34d399",
  rejected: "#fb7185",
};

const formatNumber = (value = 0) =>
  new Intl.NumberFormat("en-IN").format(value);

const formatMonth = (month, year) =>
  new Date(year, month - 1).toLocaleDateString("en-IN", {
    month: "short",
    year: "2-digit",
  });

const escapeCSV = (value) =>
  `"${String(value ?? "").replace(/"/g, '""')}"`;

const toLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function downloadCSV(data) {
  const sections = [];

  sections.push([
    ["CAREERCONNECT - ADMIN ANALYTICS"],
    ["Generated At", new Date().toLocaleString("en-IN")],
    [],
    ["APPLICATION OVERVIEW"],
    ["Metric", "Count"],
    ["Total Applications", data.overview?.totalApplications || 0],
    ["Applied", data.overview?.applied || 0],
    ["Shortlisted", data.overview?.shortlisted || 0],
    ["Interview", data.overview?.interview || 0],
    ["Hired", data.overview?.hired || 0],
    ["Rejected", data.overview?.rejected || 0],
    [],
    ["MONTHLY APPLICATION TREND"],
    ["Month", "Applications"],
    ...(data.monthlyTrend || []).map((item) => [
      formatMonth(item.month, item.year),
      item.applications,
    ]),
    [],
    ["COMPANY PERFORMANCE"],
    ["Company", "Applications", "Shortlisted", "Interviews", "Hired"],
    ...(data.companyPerformance || []).map((item) => [
      item.companyName,
      item.totalApplications,
      item.shortlisted,
      item.interviews,
      item.hired,
    ]),
    [],
    ["TOP JOBS"],
    ["Job Title", "Company", "Category", "Applications", "Hired"],
    ...(data.topJobs || []).map((item) => [
      item.title,
      item.companyName,
      item.category,
      item.totalApplications,
      item.hired,
    ]),
    [],
    ["CATEGORY PERFORMANCE"],
    ["Category", "Applications", "Hired"],
    ...(data.categoryStats || []).map((item) => [
      item.category,
      item.applications,
      item.hired,
    ]),
  ]);

  const csv = sections
    .flat()
    .map((row) =>
      Array.isArray(row)
        ? row.map(escapeCSV).join(",")
        : ""
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `careerconnect-analytics-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="min-w-0 rounded-2xl border border-white/[0.07] bg-[#151c2c] p-3 transition hover:-translate-y-1 hover:border-emerald-400/20 sm:p-5">
      <div className="flex items-center justify-between">
        <div
          className={`grid h-11 w-11 place-items-center rounded-xl ${color}`}
        >
          <Icon size={21} />
        </div>

        <TrendingUp size={17} className="text-slate-600" />
      </div>

      <p className="mt-3 text-xs font-medium text-slate-400 sm:mt-5 sm:text-sm">
        {title}
      </p>

      <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
        {formatNumber(value)}
      </h3>

      <p className="mt-2 text-xs text-slate-500">
        {subtitle}
      </p>
    </div>
  );
}

function ChartCard({ title, subtitle, children, className = "" }) {
  return (
    <section
      className={`min-w-0 rounded-2xl border border-white/[0.07] bg-[#151c2c] p-3 sm:p-5 lg:p-6 ${className}`}
    >
      <div className="mb-6">
        <h2 className="text-base font-bold text-white">{title}</h2>
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      </div>

      {children}
    </section>
  );
}

export default function AdminAnalytics() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const fetchAnalytics = useCallback(async (isRefresh = false) => {
    try {
      setError("");

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const params = {};

      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get("/admin/analytics", {
        params,
      });

      setAnalytics(response.data);
    } catch (err) {
      console.error("Analytics Fetch Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load analytics. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const overview = analytics?.overview || {};

  const monthlyData = useMemo(
    () =>
      (analytics?.monthlyTrend || []).map((item) => ({
        ...item,
        label: formatMonth(item.month, item.year),
      })),
    [analytics]
  );

  const statusData = useMemo(
    () =>
      (analytics?.statusDistribution || []).map((item) => ({
        ...item,
        name:
          item.status.charAt(0).toUpperCase() +
          item.status.slice(1),
        fill: STATUS_COLORS[item.status] || "#94a3b8",
      })),
    [analytics]
  );

  const totalApplications = overview.totalApplications || 0;

  const hiringRate = totalApplications
    ? ((overview.hired || 0) / totalApplications) * 100
    : 0;

  const handleDateFilter = (days) => {
  const end = new Date();
  const start = new Date();

  start.setDate(start.getDate() - days);

  setStartDate(toLocalDateString(start));
  setEndDate(toLocalDateString(end));
};

  const clearDateFilter = () => {
    setStartDate("");
    setEndDate("");
  };

  const handleExport = () => {
    if (analytics) downloadCSV(analytics);
  };

  const navigationClass =
    "mt-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-white/[0.05] hover:text-white";

  const activeNavigationClass =
    "mt-2 flex items-center gap-3 rounded-xl border border-emerald-400/10 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-400";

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
                  Dashboard / Analytics
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => fetchAnalytics(true)}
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

              <button
                onClick={handleExport}
                disabled={!analytics || loading}
                className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download size={16} />
                <span className="hidden sm:inline">Export CSV</span>
              </button>
            </div>
          </header>

          {/* PAGE HEADER */}

          <section className="mb-6 flex flex-col justify-between gap-3 sm:mb-8 xl:flex-row xl:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                <Activity size={12} />
                Platform Insights
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                Analytics & Reports
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Track applications, hiring performance and platform growth.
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

          {/* DATE FILTER */}

          <section className="mb-7 rounded-2xl border border-white/[0.07] bg-[#151c2c] p-4 sm:p-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <p className="text-sm font-bold text-white">
                  Report date range
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Filter analytics using application submission dates.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleDateFilter(30)}
                  className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-400"
                >
                  Last 30 days
                </button>

                <button
                  onClick={() => handleDateFilter(90)}
                  className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-400"
                >
                  Last 90 days
                </button>

                <button
                  onClick={() => handleDateFilter(365)}
                  className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-400"
                >
                  Last 12 months
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  Start date
                </label>
                <input
                  type="date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0b1020] px-3 py-3 text-sm text-white outline-none focus:border-emerald-400/50"
                />
              </div>

              <div className="flex-1">
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  End date
                </label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  max={toLocalDateString(new Date())}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0b1020] px-3 py-3 text-sm text-white outline-none focus:border-emerald-400/50"
                />
              </div>

              <button
                onClick={() => fetchAnalytics()}
                disabled={loading || !startDate || !endDate}
                className="rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-400 disabled:opacity-40"
              >
                Apply Filter
              </button>

              <button
                onClick={clearDateFilter}
                className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.05]"
              >
                Reset
              </button>
            </div>
          </section>

          {/* ERROR */}

          {error && (
            <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              <span>{error}</span>
              <button
                onClick={() => fetchAnalytics()}
                className="font-bold underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* LOADING */}

          {loading && !analytics ? (
            <div className="grid min-h-[350px] place-items-center rounded-2xl border border-white/[0.07] bg-[#151c2c]">
              <div className="text-center">
                <RefreshCw
                  size={32}
                  className="mx-auto animate-spin text-emerald-400"
                />
                <p className="mt-4 text-sm font-medium text-slate-300">
                  Loading analytics...
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Fetching platform data
                </p>
              </div>
            </div>
          ) : analytics ? (
            <>
              {/* KPI CARDS */}

              <section className="mb-6 grid grid-cols-2 gap-3 sm:mb-8 sm:gap-4 xl:grid-cols-3">
                <StatCard
                  title="Total Applications"
                  value={overview.totalApplications}
                  subtitle="Applications received"
                  icon={FileText}
                  color="bg-blue-500/10 text-blue-400"
                />

                <StatCard
                  title="Shortlisted"
                  value={overview.shortlisted}
                  subtitle="Candidates shortlisted"
                  icon={Users}
                  color="bg-violet-500/10 text-violet-400"
                />

                <StatCard
                  title="Interviews"
                  value={overview.interview}
                  subtitle="Candidates in interview stage"
                  icon={CalendarDays}
                  color="bg-amber-500/10 text-amber-400"
                />

                <StatCard
                  title="Hired Candidates"
                  value={overview.hired}
                  subtitle="Successful placements"
                  icon={CheckCircle2}
                  color="bg-emerald-500/10 text-emerald-400"
                />

                <StatCard
                  title="Rejected Applications"
                  value={overview.rejected}
                  subtitle="Applications rejected"
                  icon={XCircle}
                  color="bg-rose-500/10 text-rose-400"
                />

                <StatCard
                  title="Hiring Rate"
                  value={`${hiringRate.toFixed(1)}%`}
                  subtitle="Hired / Total applications"
                  icon={TrendingUp}
                  color="bg-cyan-500/10 text-cyan-400"
                />
              </section>

              {/* MONTHLY TREND + STATUS */}

              <section className="mb-6 grid min-w-0 gap-4 sm:mb-7 sm:gap-5 xl:grid-cols-3">
                <ChartCard
                  title="Application Trends"
                  subtitle="Monthly applications received"
                  className="xl:col-span-2"
                >
                  {monthlyData.length ? (
                    <div className="h-[240px] w-full sm:h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={monthlyData}
                          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient
                              id="applicationGradient"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="0%"
                                stopColor="#34d399"
                                stopOpacity={0.35}
                              />
                              <stop
                                offset="95%"
                                stopColor="#34d399"
                                stopOpacity={0}
                              />
                            </linearGradient>
                          </defs>

                          <CartesianGrid
                            stroke="#ffffff12"
                            strokeDasharray="4 4"
                            vertical={false}
                          />

                          <XAxis
                            dataKey="label"
                            stroke="#64748b"
                            tick={{ fill: "#94a3b8", fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                          />

                          <YAxis
                            allowDecimals={false}
                            stroke="#64748b"
                            tick={{ fill: "#94a3b8", fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                          />

                          <Tooltip
                            contentStyle={{
                              background: "#111827",
                              border: "1px solid #ffffff20",
                              borderRadius: "12px",
                              color: "#fff",
                            }}
                          />

                          <Area
                            type="monotone"
                            dataKey="applications"
                            name="Applications"
                            stroke="#34d399"
                            strokeWidth={3}
                            fill="url(#applicationGradient)"
                            activeDot={{ r: 6, fill: "#34d399" }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <EmptyState message="No monthly application data for this date range." />
                  )}
                </ChartCard>

                <ChartCard
                  title="Application Status"
                  subtitle="Distribution by current status"
                >
                  {statusData.length ? (
                    <>
                      <div className="h-[220px] sm:h-[245px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={statusData}
                              dataKey="count"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={65}
                              outerRadius={95}
                              paddingAngle={4}
                              stroke="none"
                            >
                              {statusData.map((item) => (
                                <Cell
                                  key={item.status}
                                  fill={item.fill}
                                />
                              ))}
                            </Pie>

                            <Tooltip
                              contentStyle={{
                                background: "#111827",
                                border: "1px solid #ffffff20",
                                borderRadius: "12px",
                                color: "#fff",
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {statusData.map((item) => (
                          <div
                            key={item.status}
                            className="flex items-center gap-2 text-xs text-slate-400"
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: item.fill }}
                            />
                            <span>{item.name}</span>
                            <strong className="ml-auto text-white">
                              {item.count}
                            </strong>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <EmptyState message="No application status data available." />
                  )}
                </ChartCard>
              </section>

              {/* COMPANY PERFORMANCE */}

              <section className="mb-6 sm:mb-7">
                <ChartCard
                  title="Company Hiring Performance"
                  subtitle="Top companies ranked by hiring activity"
                >
                  {analytics.companyPerformance?.length ? (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[620px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-white/[0.07] text-xs uppercase tracking-wider text-slate-500">
                            <th className="px-4 py-4">Company</th>
                            <th className="px-4 py-4">Applications</th>
                            <th className="px-4 py-4">Shortlisted</th>
                            <th className="px-4 py-4">Interviews</th>
                            <th className="px-4 py-4">Hired</th>
                          </tr>
                        </thead>

                        <tbody>
                          {analytics.companyPerformance.map((company, index) => (
                            <tr
                              key={`${company.companyName}-${index}`}
                              className="border-b border-white/[0.05] transition hover:bg-white/[0.025]"
                            >
                              <td className="px-4 py-4 font-semibold text-white">
                                <div className="flex items-center gap-3">
                                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-500/10 text-emerald-400">
                                    <Building2 size={17} />
                                  </div>
                                  {company.companyName}
                                </div>
                              </td>

                              <td className="px-4 py-4 text-slate-300">
                                {formatNumber(company.totalApplications)}
                              </td>

                              <td className="px-4 py-4 text-violet-400">
                                {formatNumber(company.shortlisted)}
                              </td>

                              <td className="px-4 py-4 text-amber-400">
                                {formatNumber(company.interviews)}
                              </td>

                              <td className="px-4 py-4 font-bold text-emerald-400">
                                {formatNumber(company.hired)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <EmptyState message="No company performance data available." />
                  )}
                </ChartCard>
              </section>

              {/* TOP JOBS + CATEGORY */}

              <section className="grid min-w-0 gap-4 sm:gap-5 xl:grid-cols-2">
                <ChartCard
                  title="Top Performing Jobs"
                  subtitle="Jobs ranked by number of applications"
                >
                  {analytics.topJobs?.length ? (
                    <div className="space-y-4">
                      {analytics.topJobs.map((job, index) => (
                        <div
                          key={job.jobId}
                          className="rounded-xl border border-white/[0.06] bg-[#0b1020]/60 p-4"
                        >
                          <div className="flex items-start gap-3">
                            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-500/10 text-sm font-bold text-emerald-400">
                              {index + 1}
                            </div>

                            <div className="min-w-0 flex-1">
                              <h3 className="truncate text-sm font-bold text-white">
                                {job.title}
                              </h3>
                              <p className="mt-1 text-xs text-slate-500">
                                {job.companyName} · {job.category}
                              </p>
                            </div>

                            <div className="text-right">
                              <p className="text-lg font-extrabold text-white">
                                {formatNumber(job.totalApplications)}
                              </p>
                              <p className="text-[10px] text-slate-500">
                                Applications
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 flex items-center justify-between text-xs">
                            <span className="text-slate-500">
                              Hired candidates
                            </span>
                            <span className="font-bold text-emerald-400">
                              {job.hired}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState message="No job application data available." />
                  )}
                </ChartCard>

                <ChartCard
                  title="Category Performance"
                  subtitle="Applications received by job category"
                >
                  {analytics.categoryStats?.length ? (
                    <div className="h-[300px] sm:h-[340px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={analytics.categoryStats}
                          layout="vertical"
                          margin={{ top: 5, right: 15, left: 10, bottom: 5 }}
                        >
                          <CartesianGrid
                            stroke="#ffffff12"
                            horizontal={false}
                          />

                          <XAxis
                            type="number"
                            allowDecimals={false}
                            stroke="#64748b"
                            tick={{ fill: "#94a3b8", fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                          />

                          <YAxis
                            type="category"
                            dataKey="category"
                            width={110}
                            stroke="#64748b"
                            tick={{ fill: "#cbd5e1", fontSize: 10 }}
                            axisLine={false}
                            tickLine={false}
                          />

                          <Tooltip
                            contentStyle={{
                              background: "#111827",
                              border: "1px solid #ffffff20",
                              borderRadius: "12px",
                              color: "#fff",
                            }}
                          />

                          <Legend
                            wrapperStyle={{
                              fontSize: "11px",
                              color: "#94a3b8",
                            }}
                          />

                          <Bar
                            dataKey="applications"
                            name="Applications"
                            fill="#34d399"
                            radius={[0, 5, 5, 0]}
                          />

                          <Bar
                            dataKey="hired"
                            name="Hired"
                            fill="#60a5fa"
                            radius={[0, 5, 5, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <EmptyState message="No category data available." />
                  )}
                </ChartCard>
              </section>

              {/* FOOTER INFO */}

              <div className="mt-8 flex flex-col justify-between gap-2 border-t border-white/[0.07] pt-5 text-xs text-slate-600 sm:flex-row">
                <p>CareerConnect Admin Analytics</p>
                <p>
                  Data based on application submission dates
                </p>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-white/[0.07] bg-[#151c2c] p-10 text-center">
              <BarChart3
                size={36}
                className="mx-auto text-slate-500"
              />
              <p className="mt-4 font-semibold text-white">
                Analytics unavailable
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Refresh the page to try loading analytics again.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="grid min-h-[180px] place-items-center text-center">
      <div>
        <BarChart3 size={28} className="mx-auto text-slate-600" />
        <p className="mt-3 text-xs text-slate-500">{message}</p>
      </div>
    </div>
  );
}
