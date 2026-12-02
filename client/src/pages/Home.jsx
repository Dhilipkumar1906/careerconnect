import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import {
  BriefcaseBusiness,
  Search,
  MapPin,
  ArrowRight,
  Leaf,
  Building2,
  Users,
  Code2,
  Palette,
  Database,
  Clock,
  Sparkles,
} from "lucide-react";

const sampleJobs = [
  {
    title: "Frontend Developer",
    company: "Tech Solutions",
    category: "Development",
    location: "Chennai, India",
    type: "Full Time",
    icon: Code2,
  },
  {
    title: "UI/UX Designer",
    company: "Creative Studio",
    category: "Design",
    location: "Bengaluru, India",
    type: "Full Time",
    icon: Palette,
  },
  {
    title: "Backend Developer",
    company: "Digital Systems",
    category: "Engineering",
    location: "Remote, India",
    type: "Remote",
    icon: Database,
  },
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [jobType, setJobType] = useState("");
  const [location, setLocation] = useState("");

  const dashboardPaths = {
    employee: "/employee/dashboard",
    employer: "/employer/dashboard",
    admin: "/admin/dashboard",
  };

  useEffect(() => {
    let cancelled = false;

    const fetchLatestJobs = async () => {
      try {
        setJobsLoading(true);
        setJobsError("");

        // Public jobs API also returns suspended records for moderation visibility.
        // The public homepage should only promote active opportunities.
        const response = await api.get("/jobs?homepage=true");
        const publicJobs = response.data.jobs || [];

        const activeJobs = publicJobs
          .filter((job) => job.status === "active")
          .filter(
            (job) =>
              !job.applicationDeadline ||
              new Date(job.applicationDeadline) >= new Date()
          )
          .sort(
            (a, b) =>
              new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
          )
          .slice(0, 3);

        if (!cancelled) setJobs(activeJobs);
      } catch (error) {
        if (!cancelled) {
          setJobsError(
            error.response?.data?.message ||
              "Unable to load the latest opportunities right now."
          );
        }
      } finally {
        if (!cancelled) setJobsLoading(false);
      }
    };

    fetchLatestJobs();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();

    if (keyword.trim()) params.set("search", keyword.trim());
    if (location.trim()) params.set("location", location.trim());
    if (jobType) params.set("jobType", jobType);

    const query = params.toString();
    navigate(query ? `/jobs?${query}` : "/jobs");
  };

  return (
    <main className="mx-auto w-full max-w-7xl overflow-x-hidden px-3 py-5 sm:px-6 sm:py-7 lg:px-10 lg:py-8">
      {/* Hero */}
      <section className="relative isolate overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#a5d995] via-[#c4e8b8] to-[#e3f3d9] px-5 py-12 sm:px-9 sm:py-14 lg:px-12 lg:py-20">
        <div className="pointer-events-none absolute -right-16 -bottom-20 -z-10 hidden text-green-800/15 lg:block">
          <Leaf size={350} strokeWidth={0.8} />
        </div>
        <div className="pointer-events-none absolute right-16 top-10 -z-10 hidden rounded-full bg-white/20 p-8 lg:block">
          <BriefcaseBusiness
            size={100}
            strokeWidth={1}
            className="text-green-800/40"
          />
        </div>
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3.5 py-2 text-[10px] font-bold tracking-[0.15em] text-brand sm:px-4 sm:text-xs">
            <Leaf size={15} />
            YOUR FUTURE STARTS HERE
          </span>

          <h1 className="mt-5 font-heading text-3xl font-extrabold leading-tight tracking-tight text-brand sm:mt-6 sm:text-5xl lg:text-6xl">
            Find meaningful work.
            <br />
            Build your future.
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-7 text-green-900/80 sm:mt-5 sm:text-base">
            Discover exciting career opportunities, connect with trusted
            employers, and take the next step towards your professional goals.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
            <Link
              to={user ? dashboardPaths[user.role] || "/dashboard" : "/register/employee"}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-bold text-white transition hover:bg-green-800"
            >
              Explore Opportunities <ArrowRight size={17} />
            </Link>

            {!user && (
              <Link
                to="/register/employer"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-brand/20 bg-white/80 px-6 py-3.5 text-sm font-bold text-brand transition hover:bg-white"
              >
                Hire Talent
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Search */}
      <form
        onSubmit={handleSearch}
        className="relative z-20 mx-auto -mt-5 grid w-[96%] gap-2.5 rounded-2xl border border-green-100 bg-white p-3 shadow-xl shadow-green-900/5 sm:-mt-7 sm:w-[94%] sm:grid-cols-2 sm:gap-3 sm:p-4 lg:-mt-8 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-center lg:rounded-full lg:p-3"
      >
        <div className="min-w-0 px-3 py-2">
          <label htmlFor="home-keyword" className="mb-1 block text-[10px] font-bold tracking-wider text-brand sm:text-xs">
            WHAT
          </label>
          <input
            id="home-keyword"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Job title or keyword"
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="min-w-0 border-t border-green-100 px-3 py-2 sm:border-t-0 lg:border-l">
          <label htmlFor="home-job-type" className="mb-1 block text-[10px] font-bold tracking-wider text-brand sm:text-xs">
            JOB TYPE
          </label>
          <select
            id="home-job-type"
            value={jobType}
            onChange={(event) => setJobType(event.target.value)}
            className="w-full bg-transparent text-sm text-slate-600 outline-none"
          >
            <option value="">Any job type</option>
            <option value="Full Time">Full Time</option>
            <option value="Part Time">Part Time</option>
            <option value="Internship">Internship</option>
            <option value="Remote">Remote</option>
            <option value="Contract">Contract</option>
          </select>
        </div>

        <div className="min-w-0 border-t border-green-100 px-3 py-2 sm:border-t-0 lg:border-l">
          <label htmlFor="home-location" className="mb-1 block text-[10px] font-bold tracking-wider text-brand sm:text-xs">
            LOCATION
          </label>
          <input
            id="home-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="City or region"
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        <button
          type="submit"
          className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-brand px-7 py-3 text-sm font-bold text-white transition hover:bg-green-800"
        >
          <Search size={17} /> Search
        </button>
      </form>

      {/* Live jobs */}
      <section className="mt-10 sm:mt-14">
        <div className="mb-5 flex flex-col items-start justify-between gap-3 sm:mb-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-green-600 sm:text-xs">
              <Sparkles size={13} /> Find your opportunity
            </span>
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-brand sm:text-3xl">
              Latest Opportunities
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Fresh openings from verified companies.
            </p>
          </div>

          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-light hover:text-brand"
          >
            View all jobs <ArrowRight size={16} />
          </Link>
        </div>

        {jobsLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-green-100 bg-white p-6"
              >
                <div className="h-11 w-11 rounded-xl bg-green-100" />
                <div className="mt-5 h-4 w-2/3 rounded bg-slate-100" />
                <div className="mt-3 h-3 w-1/2 rounded bg-slate-100" />
                <div className="mt-7 h-3 w-full rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : jobsError ? (
          <div className="rounded-2xl border border-amber-100 bg-amber-50 p-5 text-sm text-amber-800">
            {jobsError}
            <p className="mt-1 text-xs text-amber-700">
              You can still browse all opportunities from the Jobs page.
            </p>
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <article
                key={job._id}
                className="group min-w-0 rounded-2xl border border-green-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-green-900/5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-leaf-soft text-brand-light">
                    <BriefcaseBusiness size={22} />
                  </div>
                  <span className="rounded-full bg-green-50 px-3 py-1.5 text-[11px] font-bold text-green-700">
                    Active
                  </span>
                </div>

                <h3 className="mt-5 break-words text-lg font-bold text-brand">
                  {job.title}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-green-700">
                  <Building2 size={15} />
                  {job.company?.companyName || "Verified Company"}
                </p>

                <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} />
                    {job.location || "Location not specified"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <BriefcaseBusiness size={14} />
                    {job.jobType || "Not specified"}
                  </span>
                  {job.experience && (
                    <span className="flex items-center gap-1.5">
                      <Clock size={14} />
                      {job.experience}
                    </span>
                  )}
                </div>

                <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-500">
                  {job.description}
                </p>

                {job.skills?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {job.skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-leaf-soft px-3 py-1.5 text-[11px] font-semibold text-brand"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-green-100 pt-4">
                  <span className="text-[11px] text-slate-400">
                    {job.createdAt
                      ? `Posted ${new Date(job.createdAt).toLocaleDateString()}`
                      : "Recently posted"}
                  </span>
                  <Link
                    to={`/jobs/${job._id}`}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-xs font-bold text-white transition hover:bg-green-800"
                  >
                    View Details <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-green-100 bg-white px-6 py-12 text-center">
            <BriefcaseBusiness size={34} className="mx-auto text-green-700" />
            <h3 className="mt-4 text-lg font-bold text-brand">
              New opportunities are on the way
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              There are no active job openings to display right now. Please check back soon.
            </p>
            <Link
              to="/jobs"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 py-3 text-sm font-bold text-white hover:bg-green-800"
            >
              Browse Jobs
            </Link>
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="mt-12 grid gap-6 rounded-3xl bg-brand p-6 text-white sm:mt-16 sm:p-8 md:grid-cols-2 md:items-center lg:p-12">
        <div>
          <h2 className="font-heading text-2xl font-bold sm:text-3xl">
            Ready to take your next step?
          </h2>
          <p className="mt-3 text-sm leading-6 text-green-100">
            Join CareerConnect and explore new professional opportunities.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap md:justify-end">
          <Link
            to="/register/employee"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-bold text-brand hover:bg-green-50"
          >
            <Users size={16} className="mr-2" />
            Join as Employee
          </Link>
          <Link
            to="/register/employer"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/40 px-5 py-3 text-sm font-bold text-white hover:bg-white/10"
          >
            <Building2 size={16} className="mr-2" />
            Hire Talent
          </Link>
        </div>
      </section>
    </main>
  );
}
