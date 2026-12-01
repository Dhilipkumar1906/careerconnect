import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  BriefcaseBusiness,
  Clock,
  Building2,
  CalendarDays,
  FileText,
  Upload,
  AlertTriangle,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const isSuspended = job?.status === "suspended";

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await api.get(`/jobs/${id}`);
        setJob(response.data.job);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load job details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const handleApply = async () => {
    if (job?.status === "suspended") {
      setError("This job has been suspended. Applications are not accepted.");
      return;
    }

    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role !== "employee") {
      setError("Only employee accounts can apply for jobs.");
      return;
    }

    if (!resumeFile) {
      setError("Please upload a PDF resume for this job before applying.");
      return;
    }

    if (
      resumeFile.type !== "application/pdf" ||
      !resumeFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Only PDF resumes are allowed.");
      return;
    }

    if (resumeFile.size > 5 * 1024 * 1024) {
      setError("Resume must be smaller than 5 MB.");
      return;
    }

    try {
      setApplying(true);
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("resume", resumeFile);
      formData.append("coverLetter", coverLetter);

      // Let Axios set the multipart boundary automatically.
      await api.post(`/applications/${id}`, formData, {
        headers: { "Content-Type": undefined },
      });

      setMessage("Your application has been submitted successfully!");
      setCoverLetter("");
      setResumeFile(null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to submit your application."
      );
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-[60vh] grid place-items-center bg-page text-sm text-slate-500">
        Loading job details...
      </main>
    );
  }

  if (!job) {
    return (
      <main className="min-h-[60vh] bg-page px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-brand">Job unavailable</h2>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <Link
          to="/jobs"
          className="mt-5 inline-flex rounded-full bg-brand px-6 py-3 text-sm font-bold text-white"
        >
          Browse Jobs
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-page px-4 py-10 sm:px-7 lg:px-10">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/jobs"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-green-700"
        >
          <ArrowLeft size={17} /> Back to Jobs
        </Link>

        <section className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm sm:p-9">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              {isSuspended ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700">
                  <AlertTriangle size={14} /> SPAM - SUSPENDED
                </span>
              ) : (
                <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
                  Active Opportunity
                </span>
              )}

              <h1 className="mt-4 font-heading text-2xl font-extrabold text-brand sm:text-3xl">
                {job.title}
              </h1>

              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-green-700">
                <Building2 size={17} />
                {job.company?.companyName}
              </p>
            </div>
          </div>

          {isSuspended && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-5">
              <AlertTriangle className="mt-0.5 shrink-0 text-red-600" size={22} />
              <div>
                <h3 className="font-bold text-red-700">This job has been flagged as SPAM</h3>
                <p className="mt-1 text-sm leading-6 text-red-600">
                  CareerConnect Admin has suspended this job due to a policy or verification concern. Applications are not accepted for this position.
                </p>
              </div>
            </div>
          )}

          <div className="mt-7 grid gap-4 rounded-xl bg-leaf-soft/60 p-5 sm:grid-cols-2">
            <div className="flex items-center gap-3 text-sm text-slate-700">
              <MapPin className="text-green-700" size={19} />
              {job.location}
            </div>

            <div className="flex items-center gap-3 text-sm text-slate-700">
              <BriefcaseBusiness className="text-green-700" size={19} />
              {job.jobType}
            </div>

            <div className="flex items-center gap-3 text-sm text-slate-700">
              <Clock className="text-green-700" size={19} />
              {job.experience}
            </div>

            <div className="flex items-center gap-3 text-sm text-slate-700">
              <CalendarDays className="text-green-700" size={19} />
              Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
            </div>
          </div>

          {(job.salaryMin != null || job.salaryMax != null) && (
            <div className="mt-6">
              <h2 className="font-bold text-brand">Salary Range</h2>
              <p className="mt-2 text-sm text-slate-600">
                {job.salaryMin != null
                  ? `₹${Number(job.salaryMin).toLocaleString("en-IN")}`
                  : "Not specified"}
                {" – "}
                {job.salaryMax != null
                  ? `₹${Number(job.salaryMax).toLocaleString("en-IN")}`
                  : "Not specified"}
                {" per year"}
              </p>
            </div>
          )}

          <div className="mt-8">
            <h2 className="font-heading text-lg font-bold text-brand">
              Job Description
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
              {job.description}
            </p>
          </div>

          {job.skills?.length > 0 && (
            <div className="mt-8">
              <h2 className="font-heading text-lg font-bold text-brand">
                Required Skills
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-leaf-soft px-4 py-2 text-xs font-semibold text-brand"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-9 border-t border-slate-100 pt-7">
            <h2 className="font-heading text-lg font-bold text-brand">
              Apply for this Position
            </h2>

            {isSuspended && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-bold text-red-700">Applications are disabled</p>
                <p className="mt-1 text-sm text-red-600">
                  This job has been suspended by the admin. You cannot apply or upload your resume for this position.
                </p>
              </div>
            )}

            <label className="mt-4 block text-sm font-semibold text-slate-700">
              Cover Letter (Optional)
              <textarea
                rows={5}
                value={coverLetter}
                onChange={(event) => setCoverLetter(event.target.value)}
                maxLength={3000}
                disabled={isSuspended}
                placeholder="Introduce yourself and explain why you are suitable for this role..."
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />
            </label>

            {user?.role === "employee" && (
              <div className="mt-5">
                <label className="block text-sm font-semibold text-slate-700">
                  Resume for this job <span className="text-red-500">*</span>
                </label>
                <p className="mt-1 text-xs text-slate-500">
                  Upload a resume tailored to this position. PDF only, maximum 5 MB.
                  This copy will be attached to this application.
                </p>

                <div className="mt-3 rounded-xl border border-dashed border-green-300 bg-green-50/50 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-green-700">
                        <FileText size={22} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-brand">
                          {resumeFile ? resumeFile.name : "Choose your job-specific resume"}
                        </span>
                        <span className="block text-xs text-slate-500">
                          {resumeFile
                            ? `${(resumeFile.size / (1024 * 1024)).toFixed(2)} MB selected`
                            : "Select a PDF file from your device"}
                        </span>
                      </span>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        disabled={isSuspended}
                        className="sr-only"
                        onChange={(event) => {
                          setResumeFile(event.target.files?.[0] || null);
                          setError("");
                        }}
                      />
                    </label>
                    <span className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-brand">
                      <Upload size={15} /> Select PDF
                    </span>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {message && (
              <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">
                {message}
              </p>
            )}

            {user?.role === "employee" ? (
              <button
                onClick={handleApply}
                disabled={isSuspended || applying || Boolean(message)}
                className="mt-5 rounded-full bg-brand px-8 py-3 text-sm font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSuspended
                  ? "Applications Suspended"
                  : applying
                  ? "Submitting..."
                  : message
                  ? "Application Submitted"
                  : "Apply Now"}
              </button>
            ) : !user ? (
              <Link
                to="/login"
                className="mt-5 inline-flex rounded-full bg-brand px-8 py-3 text-sm font-bold text-white hover:bg-green-800"
              >
                Login to Apply
              </Link>
            ) : (
              <p className="mt-5 text-sm text-slate-500">
                Employer and admin accounts cannot apply for jobs.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
