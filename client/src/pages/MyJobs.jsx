
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BriefcaseBusiness, Plus, MapPin, Clock, XCircle } from "lucide-react";
import api from "../services/api";

export default function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const location = useLocation();

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/jobs/my-jobs");
      setJobs(response.data.jobs || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your jobs."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();

    if (location.state?.message) {
      setMessage(location.state.message);
      window.history.replaceState({}, document.title);
    }
  }, [fetchJobs, location.state]);

  const closeJob = async (jobId) => {
    const confirmed = window.confirm(
      "Are you sure you want to close this job? Existing applications will be preserved."
    );

    if (!confirmed) return;

    try {
      await api.delete(`/jobs/${jobId}`);
      setMessage("Job closed successfully. Applications are preserved.");
      await fetchJobs();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to close this job."
      );
    }
  };

  const activeCount = jobs.filter((job) => job.status === "active").length;
  const closedCount = jobs.filter((job) => job.status === "closed").length;

  return (
    <main className="min-h-screen bg-page px-4 py-9 sm:px-7 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-green-600">
              CAREERCONNECT / EMPLOYER
            </span>
            <h1 className="mt-2 font-heading text-3xl font-extrabold text-brand sm:text-4xl">
              My Job Postings
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage your published jobs and recruitment activity.
            </p>
          </div>

          <Link
            to="/employer/jobs/new"
            className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-green-800"
          >
            <Plus size={17} /> Post a Job
          </Link>
        </div>

        {message && (
          <div className="mb-5 rounded-xl border border-green-100 bg-green-50 p-4 text-sm font-medium text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="mb-7 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-green-100 bg-white p-5">
            <p className="text-sm text-slate-500">Total Jobs</p>
            <h2 className="mt-2 text-3xl font-extrabold text-brand">
              {jobs.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-green-100 bg-white p-5">
            <p className="text-sm text-slate-500">Active Jobs</p>
            <h2 className="mt-2 text-3xl font-extrabold text-green-600">
              {activeCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-green-100 bg-white p-5">
            <p className="text-sm text-slate-500">Closed Jobs</p>
            <h2 className="mt-2 text-3xl font-extrabold text-slate-500">
              {closedCount}
            </h2>
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-green-100 bg-white py-16 text-center text-sm text-slate-500">
            Loading your job postings...
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-green-100 bg-white px-6 py-16 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-leaf-soft text-brand">
              <BriefcaseBusiness size={28} />
            </span>
            <h2 className="mt-5 text-xl font-bold text-brand">
              No jobs posted yet
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Publish your first job opening to start receiving applications.
            </p>
            <Link
              to="/employer/jobs/new"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-green-800"
            >
              <Plus size={17} /> Create Your First Job
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => (
              <article
                key={job._id}
                className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-brand">
                      {job.title}
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      {job.category}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin size={14} /> {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <BriefcaseBusiness size={14} /> {job.jobType}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} /> {job.experience}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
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

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-400">
                    Posted: {new Date(job.createdAt).toLocaleDateString()}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`/employer/jobs/${job._id}/applicants`}
                      className="rounded-full border border-green-200 px-4 py-2 text-xs font-bold text-brand hover:bg-leaf-soft"
                    >
                      View Applicants
                    </Link>

                    {job.status === "active" && (
                      <button
                        type="button"
                        onClick={() => closeJob(job._id)}
                        className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                      >
                        <XCircle size={14} /> Close Job
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
