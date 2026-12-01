
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

import {
  BriefcaseBusiness,
  Users,
  CheckCircle2,
  CalendarDays,
  Bookmark,
  Clock,
  Building2,
  FileCheck,
  ArrowUpRight,
  Search,
  UserRound,
  Plus,
  ShieldCheck,
} from "lucide-react";

const dashboardData = {
  employee: {
    title: "Employee Dashboard",
    subtitle: "Explore opportunities and manage your career journey.",
    stats: [
      {
        label: "Applied Jobs",
        value: 0,
        icon: BriefcaseBusiness,
        color: "bg-blue-50 text-blue-600",
      },
      {
        label: "Shortlisted",
        value: 0,
        icon: CheckCircle2,
        color: "bg-green-50 text-green-600",
      },
      {
        label: "Interview Calls",
        value: 0,
        icon: CalendarDays,
        color: "bg-purple-50 text-purple-600",
      },
      {
        label: "Saved Jobs",
        value: 0,
        icon: Bookmark,
        color: "bg-amber-50 text-amber-600",
      },
    ],
    section: "Recent Applications",
    description: "Track the status of your recent job applications.",
  },

  employer: {
    title: "Employer Dashboard",
    subtitle: "Manage your job postings and discover talented candidates.",
    stats: [
      {
        label: "Posted Jobs",
        value: 0,
        icon: BriefcaseBusiness,
        color: "bg-blue-50 text-blue-600",
      },
      {
        label: "Total Applicants",
        value: 0,
        icon: Users,
        color: "bg-green-50 text-green-600",
      },
      {
        label: "Shortlisted",
        value: 0,
        icon: CheckCircle2,
        color: "bg-purple-50 text-purple-600",
      },
      {
        label: "Active Jobs",
        value: 0,
        icon: CalendarDays,
        color: "bg-amber-50 text-amber-600",
      },
    ],
    section: "Recent Job Activities",
    description: "Monitor your recruitment and job posting activities.",
  },

  admin: {
    title: "Admin Dashboard",
    subtitle: "Monitor users, employers and job approval activities.",
    stats: [
      {
        label: "Employees",
        value: 0,
        icon: Users,
        color: "bg-blue-50 text-blue-600",
      },
      {
        label: "Employers",
        value: 0,
        icon: Building2,
        color: "bg-green-50 text-green-600",
      },
      {
        label: "Pending Jobs",
        value: 0,
        icon: Clock,
        color: "bg-amber-50 text-amber-600",
      },
      {
        label: "Approved Jobs",
        value: 0,
        icon: FileCheck,
        color: "bg-purple-50 text-purple-600",
      },
    ],
    section: "Platform Activities",
    description: "Monitor recent registrations and approval activities.",
  },
};

const applicationStatusStyles = {
  applied: "bg-blue-50 text-blue-700",
  shortlisted: "bg-green-50 text-green-700",
  interview: "bg-purple-50 text-purple-700",
  hired: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-50 text-red-700",
};

export default function Dashboard() {
  const { user } = useAuth();

  const [companyStatus, setCompanyStatus] = useState("loading");
  const [rejectionReason, setRejectionReason] = useState("");

  const [jobs, setJobs] = useState([]);

  const [employerStats, setEmployerStats] = useState({
    postedJobs: 0,
    totalApplicants: 0,
    shortlisted: 0,
    activeJobs: 0,
  });

  const [employeeStats, setEmployeeStats] = useState({
    appliedJobs: 0,
    shortlisted: 0,
    interviews: 0,
    savedJobs: 0,
  });

  const [recentEmployeeApplications, setRecentEmployeeApplications] =
    useState([]);

  const [loading, setLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState("");

  const data = dashboardData[user?.role];

  // ==========================================
  // EMPLOYER DASHBOARD API
  // ==========================================

  useEffect(() => {
    if (user?.role !== "employer") return;

    let cancelled = false;

    const fetchEmployerDashboard = async () => {
      setLoading(true);
      setDashboardError("");

      try {
        const [profileResponse, jobsResponse] = await Promise.all([
          api.get("/company/profile"),
          api.get("/jobs/my-jobs"),
        ]);

        if (cancelled) return;

        const profile = profileResponse.data.profile;
        const employerJobs = jobsResponse.data.jobs || [];

        setCompanyStatus(
          profile?.verificationStatus || "not-submitted"
        );

        setRejectionReason(profile?.rejectionReason || "");
        setJobs(employerJobs);

        // Fetch applicants for each employer job
        const applicationResponses = await Promise.all(
          employerJobs.map((job) =>
            api
              .get(`/applications/job/${job._id}`)
              .then(
                (response) => response.data.applications || []
              )
              .catch(() => [])
          )
        );

        if (cancelled) return;

        const allApplications = applicationResponses.flat();

        setEmployerStats({
          postedJobs: employerJobs.length,

          totalApplicants: allApplications.length,

          shortlisted: allApplications.filter(
            (application) =>
              application.status === "shortlisted"
          ).length,

          activeJobs: employerJobs.filter(
            (job) => job.status === "active"
          ).length,
        });
      } catch (error) {
        if (!cancelled) {
          setDashboardError(
            error.response?.data?.message ||
              "Unable to load employer dashboard."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchEmployerDashboard();

    return () => {
      cancelled = true;
    };
  }, [user?.role]);

  // ==========================================
  // EMPLOYEE DASHBOARD API
  // ==========================================

  useEffect(() => {
    if (user?.role !== "employee") return;

    let cancelled = false;

    const fetchEmployeeDashboard = async () => {
      setLoading(true);
      setDashboardError("");

      try {
        const [applicationsResponse, savedJobsResponse] = await Promise.all([
  api.get("/applications/my-applications"),
  api.get("/jobs/saved").catch(() => ({
    data: { jobs: [] },
  })),
]);

        if (cancelled) return;

        const applications =
  applicationsResponse.data.applications || [];

const savedJobs = savedJobsResponse.data.jobs || [];

        // Latest applications first
        const sortedApplications = [...applications].sort(
          (a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );

        setRecentEmployeeApplications(sortedApplications);

        setEmployeeStats({
          appliedJobs: applications.length,

          shortlisted: applications.filter(
            (item) => item.status === "shortlisted"
          ).length,

          interviews: applications.filter(
            (item) => item.status === "interview"
          ).length,

          // Saved jobs feature will be implemented separately
          savedJobs: savedJobs.length,
        });
      } catch (error) {
        if (!cancelled) {
          setDashboardError(
            error.response?.data?.message ||
              "Unable to load employee dashboard."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchEmployeeDashboard();

    return () => {
      cancelled = true;
    };
  }, [user?.role]);

  // ==========================================
  // INVALID ROLE CHECK
  // ==========================================

  if (!data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-red-500">
          Invalid user role. Please login again.
        </p>
      </div>
    );
  }

  // ==========================================
  // PROFILE NAVIGATION
  // ==========================================

  const profilePath =
    user.role === "employee"
      ? "/employee/profile"
      : user.role === "employer"
      ? "/employer/profile"
      : null;

  // ==========================================
  // DYNAMIC STATISTICS
  // ==========================================

  const employerStatValues = {
    "Posted Jobs": employerStats.postedJobs,
    "Total Applicants": employerStats.totalApplicants,
    Shortlisted: employerStats.shortlisted,
    "Active Jobs": employerStats.activeJobs,
  };

  const employeeStatValues = {
    "Applied Jobs": employeeStats.appliedJobs,
    Shortlisted: employeeStats.shortlisted,
    "Interview Calls": employeeStats.interviews,
    "Saved Jobs": employeeStats.savedJobs,
  };

  const stats =
    user.role === "employer"
      ? data.stats.map((stat) => ({
          ...stat,
          value:
            employerStatValues[stat.label] ?? stat.value,
        }))
      : user.role === "employee"
      ? data.stats.map((stat) => ({
          ...stat,
          value:
            employeeStatValues[stat.label] ?? stat.value,
        }))
      : data.stats;

  const isApproved = companyStatus === "approved";

  // ==========================================
  // COMPANY VERIFICATION MESSAGES
  // ==========================================

  const verificationMessage = {
    loading: "Checking your company verification status...",

    "not-submitted":
      "Please complete your company profile to start the verification process.",

    pending:
      "Your company profile is waiting for admin approval. You can post jobs after approval.",

    rejected:
      "Your company verification was rejected. Please update your company profile and resubmit.",

    suspended:
      "Your company access has been suspended. Please contact the administrator.",

    approved:
      "Your company is verified. You can now publish job openings.",
  };

  // ==========================================
  // MAIN DASHBOARD UI
  // ==========================================

  return (
    <main className="min-h-screen overflow-x-hidden bg-page px-3 py-5 sm:px-6 sm:py-7 lg:px-10 lg:py-9">
      <div className="mx-auto w-full max-w-7xl min-w-0">

        {/* Dashboard Heading */}

        <section className="mb-6 flex min-w-0 flex-col items-stretch justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center sm:gap-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-green-600">
              CAREERCONNECT / OVERVIEW
            </span>

            <h1 className="mt-2 break-words font-heading text-2xl font-extrabold text-brand sm:text-3xl lg:text-4xl">
              {data.title}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              {data.subtitle}
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:gap-3">

            {profilePath && (
              <Link
                to={profilePath}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-green-200 bg-white px-4 py-3 text-sm font-bold text-brand transition hover:bg-leaf-soft sm:w-auto sm:rounded-full sm:px-5"
              >
                <UserRound size={17} />

                {user.role === "employee"
                  ? "My Profile"
                  : "Company Profile"}
              </Link>
            )}

            {user.role === "employer" && (
              <Link
                to={
                  isApproved
                    ? "/employer/jobs/new"
                    : "/employer/profile"
                }
                aria-disabled={!isApproved}
                onClick={(event) => {
                  if (!isApproved) event.preventDefault();
                }}
                title={
                  isApproved
                    ? "Create a new job"
                    : "Company approval is required"
                }
                className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition sm:w-auto sm:rounded-full sm:px-5 ${
                  isApproved
                    ? "bg-brand hover:bg-green-800"
                    : "cursor-not-allowed bg-slate-400 opacity-70"
                }`}
              >
                <Plus size={17} />
                Post a Job
              </Link>
            )}

            {user.role === "admin" && (
              <span className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-leaf-soft px-4 py-3 text-xs font-bold text-brand sm:w-auto sm:rounded-full sm:px-5">
                <ShieldCheck size={17} />
                ADMIN ACCESS
              </span>
            )}

          </div>
        </section>

        {/* Employer Verification Status */}

        {user.role === "employer" && (
          <section className="mb-6 rounded-2xl border border-green-100 bg-white p-4 shadow-sm sm:mb-7 sm:p-5">
            <div className="flex min-w-0 flex-col items-start justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  COMPANY VERIFICATION
                </p>

                <h2 className="mt-2 text-lg font-bold text-brand">
                  {companyStatus === "loading"
                    ? "Checking status..."
                    : companyStatus === "approved"
                    ? "Company Verified"
                    : companyStatus === "pending"
                    ? "Verification Pending"
                    : companyStatus === "rejected"
                    ? "Verification Rejected"
                    : companyStatus === "suspended"
                    ? "Company Suspended"
                    : "Company Profile Required"}
                </h2>

                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
                  {verificationMessage[companyStatus] ||
                    "Please check your company profile."}
                </p>

                {companyStatus === "rejected" &&
                  rejectionReason && (
                    <p className="mt-2 text-sm font-medium text-red-600">
                      Reason: {rejectionReason}
                    </p>
                  )}
              </div>

              <span
                className={`inline-flex max-w-full rounded-full px-3 py-2 text-xs font-bold capitalize ${
                  companyStatus === "approved"
                    ? "bg-green-100 text-green-700"
                    : companyStatus === "rejected" ||
                      companyStatus === "suspended"
                    ? "bg-red-100 text-red-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {companyStatus.replace("-", " ")}
              </span>

            </div>

            {!isApproved && companyStatus !== "loading" && (
              <Link
                to="/employer/profile"
                className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white transition hover:bg-green-800 sm:w-auto sm:rounded-full sm:px-5"
              >
                {companyStatus === "not-submitted"
                  ? "Complete Company Profile"
                  : companyStatus === "rejected"
                  ? "Update & Resubmit Profile"
                  : "View Company Profile"}

                <ArrowUpRight size={16} />
              </Link>
            )}
          </section>
        )}

        {/* Welcome Banner */}

        <section className="relative overflow-hidden rounded-2xl border border-green-100 bg-gradient-to-r from-[#e3f3dc] to-[#f2faed] p-5 sm:p-7 lg:p-8">
          <div className="relative z-10">
            <p className="text-xs font-bold uppercase tracking-wider text-green-700">
              YOUR WORKSPACE
            </p>

            <h2 className="mt-3 break-words font-heading text-lg font-extrabold text-brand sm:text-xl lg:text-2xl">
              Welcome back, {user.name} 👋
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-green-900/70">
              {user.role === "employee"
                ? "Discover new opportunities, showcase your skills and take the next step in your career."
                : user.role === "employer"
                ? "Build your company presence, manage recruitment and find the right candidates."
                : "Manage the CareerConnect platform and maintain a trusted recruitment environment."}
            </p>
          </div>

          <div className="pointer-events-none absolute -right-6 -bottom-12 hidden text-green-800/10 sm:block">
            <BriefcaseBusiness size={190} strokeWidth={1} />
          </div>
        </section>

        {/* Statistics */}

        <section className="mt-6 min-w-0 sm:mt-8">
          <div className="mb-5">
            <h2 className="break-words font-heading text-lg font-bold text-brand sm:text-xl">
              Overview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your account statistics at a glance.
            </p>
          </div>

          {dashboardError && (
            <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {dashboardError}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">

            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article
                  key={stat.label}
                  className="min-w-0 rounded-2xl border border-green-100 bg-white p-4 shadow-sm transition duration-300 hover:shadow-lg hover:shadow-green-900/5 sm:p-5 lg:p-6 lg:hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between">
                    <p className="min-w-0 break-words text-xs font-semibold text-slate-500 sm:text-sm">
                      {stat.label}
                    </p>

                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl sm:h-11 sm:w-11 ${stat.color}`}
                    >
                      <Icon size={20} />
                    </span>
                  </div>

                  <h3 className="mt-4 break-words font-heading text-2xl font-extrabold text-brand sm:mt-5 sm:text-3xl">
                    {loading ? "..." : stat.value}
                  </h3>

                  <div className="mt-2 flex items-center gap-1 text-[11px] text-slate-400 sm:mt-3 sm:text-xs">
                    <ArrowUpRight size={14} />
                    Account overview
                  </div>
                </article>
              );
            })}

          </div>
        </section>

        {/* Recent Activity */}

        <section className="mt-6 min-w-0 rounded-2xl border border-green-100 bg-white p-4 shadow-sm sm:mt-8 sm:p-6 lg:p-8">

          <div className="flex min-w-0 flex-col items-start justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div>
              <h2 className="break-words font-heading text-lg font-bold text-brand sm:text-xl">
                {data.section}
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                {data.description}
              </p>
            </div>

            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-leaf-soft text-brand sm:h-10 sm:w-10">
              <ArrowUpRight size={20} />
            </span>
          </div>

          {/* Employee Recent Applications */}

          {user.role === "employee" &&
          recentEmployeeApplications.length > 0 ? (
            <div className="mt-6 space-y-3">

              {recentEmployeeApplications
                .slice(0, 5)
                .map((application) => (
                  <div
                    key={application._id}
                    className="flex min-w-0 flex-col items-start justify-between gap-3 rounded-xl border border-green-100 p-3 sm:flex-row sm:items-center sm:p-4"
                  >
                    <div>
                      <h3 className="break-words font-bold text-brand">
                        {application.job?.title ||
                          "Job unavailable"}
                      </h3>

                      <p className="mt-1 break-words text-xs text-slate-500">
                        {application.job?.company?.companyName ||
                          "Company"}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Applied on{" "}
                        {new Date(
                          application.createdAt
                        ).toLocaleDateString()}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                        applicationStatusStyles[
                          application.status
                        ] || "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {application.status}
                    </span>
                  </div>
                ))}

              <Link
                to="/employee/applications"
                className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-brand hover:text-green-700"
              >
                View All Applications
                <ArrowUpRight size={16} />
              </Link>

              <Link
                to="/jobs"
                className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-green-700 hover:text-green-800 sm:ml-4 sm:mt-0"
              >
                Explore More Jobs
                <ArrowUpRight size={16} />
              </Link>

            </div>
          ) : user.role === "employer" && jobs.length > 0 ? (
            <div className="mt-6 space-y-3">

              {jobs.slice(0, 5).map((job) => (
                <div
                  key={job._id}
                  className="flex min-w-0 flex-col items-start justify-between gap-3 rounded-xl border border-green-100 p-3 sm:flex-row sm:items-center sm:p-4"
                >
                  <div>
                    <h3 className="break-words font-bold text-brand">
                      {job.title}
                    </h3>

                    <p className="mt-1 break-words text-xs text-slate-500">
                      {job.location} · {job.jobType}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                      job.status === "active"
                        ? "bg-green-100 text-green-700"
                        : job.status === "suspended"
                        ? "bg-red-100 text-red-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
              ))}

              <Link
                to="/employer/jobs"
                className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-brand hover:text-green-700"
              >
                View all jobs
                <ArrowUpRight size={16} />
              </Link>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center px-2 py-10 text-center sm:py-14">

              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-leaf-soft text-brand-light">
                {user.role === "employee" ? (
                  <Search size={28} />
                ) : user.role === "employer" ? (
                  <BriefcaseBusiness size={28} />
                ) : (
                  <ShieldCheck size={28} />
                )}
              </span>

              <h3 className="mt-5 font-heading text-lg font-bold text-brand">
                {loading
                  ? "Loading your activities..."
                  : "Nothing to show yet"}
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                {user.role === "employee"
                  ? "Your job applications will appear here once you start applying."
                  : user.role === "employer"
                  ? "Your job postings and candidate activities will appear here."
                  : "Platform registrations and approval activities will appear here."}
              </p>

              {user.role === "employee" && (
                <>
                  <Link
                    to="/jobs"
                    className="mt-6 flex min-h-11 w-full max-w-xs items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition hover:bg-green-800 sm:w-auto sm:rounded-full"
                  >
                    Explore Jobs
                    <ArrowUpRight size={16} />
                  </Link>

                  <Link
                    to="/employee/applications"
                    className="mt-3 inline-flex min-h-11 w-full max-w-xs items-center justify-center gap-2 rounded-xl border border-green-200 px-5 py-3 text-sm font-bold text-brand hover:bg-leaf-soft sm:rounded-full"
                  >
                    My Applications
                    <ArrowUpRight size={16} />
                  </Link>
                </>
              )}

              {user.role === "employer" && (
                <Link
                  to="/employer/profile"
                  className="mt-6 flex min-h-11 w-full max-w-xs items-center justify-center rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition hover:bg-green-800 sm:w-auto sm:rounded-full"
                >
                  {companyStatus === "approved"
                    ? "Manage Company Profile"
                    : "Complete Company Profile"}
                </Link>
              )}

            </div>
          )}

        </section>
      </div>
    </main>
  );
}
