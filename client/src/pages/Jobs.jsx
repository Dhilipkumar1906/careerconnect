
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Clock,
  ArrowUpRight,
  Bookmark,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function Jobs() {
  const { user } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [savedJobIds, setSavedJobIds] = useState([]);
  const [savingJobId, setSavingJobId] = useState("");
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");

  const fetchJobs = async (filters = {}) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/jobs", {
        params: filters,
      });

      // Public Jobs page should promote active opportunities only.
      // Employee save/search/filter flows remain unchanged for active jobs.
      // Suspended jobs remain available in the separate Admin moderation area.
      const activeJobs = (response.data.jobs || []).filter(
        (job) => job.status === "active"
      );

      setJobs(activeJobs);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load jobs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedJobs = async () => {
    if (user?.role !== "employee") {
      setSavedJobIds([]);
      return;
    }

    try {
      const response = await api.get("/jobs/saved");
      const savedJobs = response.data.jobs || [];

      setSavedJobIds(savedJobs.map((job) => job._id));
    } catch (err) {
      console.error("Unable to load saved jobs:", err);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    fetchSavedJobs();
  }, [user?.role]);

  const handleSearch = (event) => {
    event.preventDefault();

    fetchJobs({
      search: search.trim(),
      location: location.trim(),
      jobType,
    });
  };

  const clearFilters = () => {
    setSearch("");
    setLocation("");
    setJobType("");
    fetchJobs();
  };

  const handleSaveJob = async (jobId) => {
    if (user?.role !== "employee") return;

    try {
      setSavingJobId(jobId);
      setSaveError("");

      const isSaved = savedJobIds.includes(jobId);

      if (isSaved) {
        await api.delete(`/jobs/saved/${jobId}`);

        setSavedJobIds((previous) =>
          previous.filter((id) => id !== jobId)
        );
      } else {
        await api.post(`/jobs/saved/${jobId}`);

        setSavedJobIds((previous) =>
          previous.includes(jobId)
            ? previous
            : [...previous, jobId]
        );
      }
    } catch (err) {
      setSaveError(
        err.response?.data?.message ||
          "Unable to update saved job. Please try again."
      );
    } finally {
      setSavingJobId("");
    }
  };

  return (
    <main className="min-h-screen bg-page px-4 py-10 sm:px-7 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-green-600">
            CAREERCONNECT / OPPORTUNITIES
          </span>

          <h1 className="mt-3 font-heading text-3xl font-extrabold text-brand sm:text-4xl">
            Find Your Dream Job
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-500">
            Discover opportunities from verified companies and take the next
            step in your career.
          </p>
        </div>

        {/* Search and Filters */}
        <form
          onSubmit={handleSearch}
          className="mb-8 grid gap-3 rounded-2xl border border-green-100 bg-white p-4 shadow-sm md:grid-cols-4"
        >
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Job title, skill, category..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-green-500"
            />
          </div>

          <div className="relative">
            <MapPin
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Location"
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-green-500"
            />
          </div>

          <select
            value={jobType}
            onChange={(event) => setJobType(event.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-green-500"
          >
            <option value="">All Job Types</option>
            <option value="Full Time">Full Time</option>
            <option value="Part Time">Part Time</option>
            <option value="Internship">Internship</option>
            <option value="Remote">Remote</option>
            <option value="Contract">Contract</option>
          </select>

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white hover:bg-green-800"
            >
              Search Jobs
            </button>

            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Clear
            </button>
          </div>
        </form>

        {/* Results Heading */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-brand">
              Latest Opportunities
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {loading ? "Finding opportunities..." : `${jobs.length} jobs found`}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {saveError && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {saveError}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-green-100 bg-white py-16 text-center text-sm text-slate-500">
            Loading available jobs...
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-green-100 bg-white px-6 py-16 text-center">
            <BriefcaseBusiness
              size={36}
              className="mx-auto text-green-700"
            />
            <h3 className="mt-4 text-lg font-bold text-brand">
              No jobs found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Try changing your search terms or filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-full bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-green-800"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {jobs.map((job) => {
              const isSaved = savedJobIds.includes(job._id);
              const isSuspended = job.status === "suspended";

              return (
                <article
                  key={job._id}
                  className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-green-900/5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-brand">
                        {job.title}
                      </h3>
                      <p className="mt-1 text-sm font-semibold text-green-700">
                        {job.company?.companyName || "Verified Company"}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">

                      {isSuspended ? (
  <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700">
    <AlertTriangle size={13} />
    SPAM
  </span>
) : (
  <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
    Active
  </span>
)}

                      {user?.role === "employee" && !isSuspended && (
                        <button
                          type="button"
                          onClick={() => handleSaveJob(job._id)}
                          disabled={savingJobId === job._id}
                          title={isSaved ? "Remove saved job" : "Save job"}
                          aria-label={isSaved ? "Remove saved job" : "Save job"}
                          className={`grid h-9 w-9 place-items-center rounded-full border transition disabled:cursor-wait disabled:opacity-50 ${
                            isSaved
                              ? "border-green-200 bg-green-50 text-green-700"
                              : "border-slate-200 bg-white text-slate-500 hover:border-green-300 hover:bg-green-50 hover:text-green-700"
                          }`}
                        >
                          <Bookmark
                            size={17}
                            fill={isSaved ? "currentColor" : "none"}
                          />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <MapPin size={15} />
                      {job.location}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <BriefcaseBusiness size={15} />
                      {job.jobType}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <Clock size={15} />
                      {job.experience}
                    </span>
                  </div>

                  <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-500">
                    {job.description}
                  </p>

                  {isSuspended && (
                    <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                      <AlertTriangle className="mt-0.5 shrink-0 text-red-600" size={20} />
                      <div>
                        <p className="text-sm font-bold text-red-700">
                          This job has been flagged as SPAM
                        </p>
                        <p className="mt-1 text-xs leading-5 text-red-600">
                          This job has been suspended by CareerConnect Admin. Applications are currently not accepted for this position.
                        </p>
                      </div>
                    </div>
                  )}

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
                      Posted {new Date(job.createdAt).toLocaleDateString()}
                    </p>

                    <Link
                      to={`/jobs/${job._id}`}
                      className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-xs font-bold text-white hover:bg-green-800"
                    >
                      View Details <ArrowUpRight size={15} />
                    </Link>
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
