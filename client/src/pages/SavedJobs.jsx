
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bookmark,
  BriefcaseBusiness,
  MapPin,
  Clock,
  ArrowUpRight,
  Trash2,
} from "lucide-react";
import api from "../services/api";

export default function SavedJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState("");
  const [error, setError] = useState("");

  const fetchSavedJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/jobs/saved");
      setJobs(response.data.jobs || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load saved jobs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSavedJobs();
  }, [fetchSavedJobs]);

  const handleRemove = async (jobId) => {
    try {
      setRemovingId(jobId);
      setError("");

      await api.delete(`/jobs/saved/${jobId}`);

      setJobs((previous) =>
        previous.filter((job) => job._id !== jobId)
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to remove this job. Please try again."
      );
    } finally {
      setRemovingId("");
    }
  };

  return (
    <main className="min-h-screen bg-page px-4 py-10 sm:px-7 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-green-600">
            CAREERCONNECT / EMPLOYEE
          </span>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-heading text-3xl font-extrabold text-brand sm:text-4xl">
                Saved Jobs
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Keep track of opportunities you are interested in.
              </p>
            </div>

            <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-bold text-green-700">
              <Bookmark size={16} />
              {loading ? "..." : `${jobs.length} Saved`}
            </span>
          </div>
        </div>

        {error && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
            <span>{error}</span>
            <button
              type="button"
              onClick={fetchSavedJobs}
              className="font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-green-100 bg-white py-16 text-center text-sm text-slate-500">
            Loading your saved jobs...
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-green-100 bg-white px-6 py-16 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-green-50 text-green-700">
              <Bookmark size={30} />
            </span>

            <h2 className="mt-5 font-heading text-xl font-bold text-brand">
              No saved jobs yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Found an interesting opportunity? Bookmark it from the Jobs page
              and it will appear here.
            </p>

            <Link
              to="/jobs"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-bold text-white transition hover:bg-green-800"
            >
              Explore Jobs
              <ArrowUpRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {jobs.map((job) => (
              <article
                key={job._id}
                className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-green-900/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-brand">
                      {job.title}
                    </h2>

                    <p className="mt-1 text-sm font-semibold text-green-700">
                      {job.company?.companyName || "Company"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemove(job._id)}
                    disabled={removingId === job._id}
                    title="Remove saved job"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-red-100 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <MapPin size={15} />
                    {job.location || "Location not specified"}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <BriefcaseBusiness size={15} />
                    {job.jobType || "Job type not specified"}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Clock size={15} />
                    {job.experience || "Experience not specified"}
                  </span>
                </div>

                <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-500">
                  {job.description}
                </p>

                {job.skills?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {job.skills.slice(0, 5).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-leaf-soft px-3 py-1.5 text-xs font-semibold text-brand"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-400">
                    Saved opportunity
                  </p>

                  <Link
                    to={`/jobs/${job._id}`}
                    className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-xs font-bold text-white hover:bg-green-800"
                  >
                    View Details
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
