
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  FileText,
  AlertTriangle,
} from "lucide-react";
import api from "../services/api";

const statusConfig = {
  applied: {
    label: "Applied",
    color: "bg-blue-50 text-blue-700",
    icon: Clock,
  },
  shortlisted: {
    label: "Shortlisted",
    color: "bg-green-50 text-green-700",
    icon: CheckCircle2,
  },
  interview: {
    label: "Interview",
    color: "bg-purple-50 text-purple-700",
    icon: CalendarDays,
  },
  hired: {
    label: "Hired",
    color: "bg-emerald-100 text-emerald-800",
    icon: CheckCircle2,
  },
  rejected: {
    label: "Rejected",
    color: "bg-red-50 text-red-700",
    icon: XCircle,
  },
};

const filters = [
  "all",
  "applied",
  "shortlisted",
  "interview",
  "hired",
  "rejected",
];

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/applications/my-applications");
      setApplications(response.data.applications || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your applications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const countByStatus = (status) =>
    applications.filter((application) => application.status === status).length;

  const filteredApplications =
    activeFilter === "all"
      ? applications
      : applications.filter(
          (application) => application.status === activeFilter
        );

  const stats = [
    { label: "Total Applied", value: applications.length, color: "text-brand" },
    { label: "Shortlisted", value: countByStatus("shortlisted"), color: "text-green-600" },
    { label: "Interviews", value: countByStatus("interview"), color: "text-purple-600" },
    { label: "Hired", value: countByStatus("hired"), color: "text-emerald-700" },
  ];

  return (
    <main className="min-h-screen bg-page px-4 py-9 sm:px-7 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-green-600">
            CAREERCONNECT / EMPLOYEE
          </span>

          <h1 className="mt-2 font-heading text-3xl font-extrabold text-brand sm:text-4xl">
            My Applications
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Track your job applications and stay updated on recruitment progress.
          </p>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm"
            >
              <p className="text-sm font-medium text-slate-500">
                {stat.label}
              </p>
              <h2 className={`mt-3 text-3xl font-extrabold ${stat.color}`}>
                {loading ? "..." : stat.value}
              </h2>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`rounded-full px-4 py-2.5 text-xs font-bold capitalize transition ${
                activeFilter === filter
                  ? "bg-brand text-white"
                  : "border border-green-100 bg-white text-slate-600 hover:bg-leaf-soft"
              }`}
            >
              {filter === "all" ? "All Applications" : filter}
              {filter !== "all" && (
                <span className="ml-2 opacity-70">
                  {countByStatus(filter)}
                </span>
              )}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
            {error}
            <button
              onClick={fetchApplications}
              className="ml-2 font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Applications List */}
        {loading ? (
          <div className="rounded-2xl border border-green-100 bg-white py-16 text-center text-sm text-slate-500">
            Loading your applications...
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="rounded-2xl border border-green-100 bg-white px-6 py-16 text-center">
            <BriefcaseBusiness
              size={38}
              className="mx-auto text-green-700"
            />

            <h2 className="mt-4 text-lg font-bold text-brand">
              {applications.length === 0
                ? "No applications yet"
                : "No applications in this category"}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {applications.length === 0
                ? "Explore opportunities and apply for jobs that match your skills."
                : "Try selecting another application status."}
            </p>

            <Link
              to="/jobs"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-green-800"
            >
              Explore Jobs <ArrowUpRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredApplications.map((application) => {
              const job = application.job;
              const isSuspended = job?.status === "suspended";
              const config =
                statusConfig[application.status] || statusConfig.applied;
              const StatusIcon = config.icon;

              return (
                <article
                  key={application._id}
                  className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-7"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold text-brand">
                          {job?.title || "Job no longer available"}
                        </h2>
                        {isSuspended && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-700">
                            <AlertTriangle size={12} /> SPAM
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-sm font-semibold text-green-700">
                        {job?.company?.companyName || "Company"}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        Applied on{" "}
                        {new Date(application.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${config.color}`}
                    >
                      <StatusIcon size={15} />
                      {config.label}
                    </span>
                  </div>

                  {isSuspended && (
                    <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                      <AlertTriangle className="mt-0.5 shrink-0 text-red-600" size={21} />
                      <div>
                        <h3 className="text-sm font-bold text-red-700">Warning: This job has been suspended</h3>
                        <p className="mt-1 text-sm leading-6 text-red-600">
                          CareerConnect Admin has flagged this job as SPAM. Your application record is preserved, but the employer cannot access your applicant details or resume for this job.
                        </p>
                      </div>
                    </div>
                  )}

                  {job && (
                    <div className="mt-5 flex flex-wrap gap-3 text-xs text-slate-500">
                      <span className="rounded-lg bg-slate-50 px-3 py-2">
                        {job.location}
                      </span>
                      <span className="rounded-lg bg-slate-50 px-3 py-2">
                        {job.jobType}
                      </span>
                      <span className="rounded-lg bg-slate-50 px-3 py-2">
                        {job.experience}
                      </span>
                    </div>
                  )}

                  {application.interviewDate && (
                    <div className="mt-5 rounded-xl border border-purple-100 bg-purple-50 p-4">
                      <p className="flex items-center gap-2 text-sm font-bold text-purple-800">
                        <CalendarDays size={17} />
                        Interview Scheduled
                      </p>
                      <p className="mt-2 text-sm text-purple-700">
                        {new Date(application.interviewDate).toLocaleString()}
                      </p>
                    </div>
                  )}

                  {application.employerNote && (
                    <div className="mt-4 rounded-xl border border-green-100 bg-green-50 p-4">
                      <p className="flex items-center gap-2 text-sm font-bold text-brand">
                        <FileText size={16} />
                        Employer Feedback
                      </p>
                      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                        {application.employerNote}
                      </p>
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <p className="text-xs text-slate-400">
                      Application ID: {application._id.slice(-8)}
                    </p>

                    {job && (
                      <Link
                        to={`/jobs/${job._id}`}
                        className="inline-flex items-center gap-2 text-xs font-bold text-brand hover:text-green-700"
                      >
                        View Job <ArrowUpRight size={15} />
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
