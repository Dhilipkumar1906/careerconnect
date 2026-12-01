
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  CalendarDays,
  Mail,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  Download,
  ExternalLink,
} from "lucide-react";
import api from "../services/api";

const statusStyles = {
  applied: "bg-blue-50 text-blue-700",
  shortlisted: "bg-green-50 text-green-700",
  interview: "bg-purple-50 text-purple-700",
  hired: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-50 text-red-700",
};

export default function Applicants() {
  const { jobId } = useParams();

  const [applications, setApplications] = useState([]);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [interviewDates, setInterviewDates] = useState({});
  const [notes, setNotes] = useState({});

  const fetchApplicants = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/applications/job/${jobId}`);
      const data = response.data.applications || [];

      setApplications(data);
      setJob(data[0]?.job || null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load applicants."
      );
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    fetchApplicants();
  }, [fetchApplicants]);

  const updateStatus = async (applicationId, status) => {
    try {
      setUpdatingId(applicationId);
      setError("");

      const payload = {
        status,
        employerNote: notes[applicationId] || "",
      };

      if (status === "interview") {
        const dateValue = interviewDates[applicationId];

        if (!dateValue) {
          setError("Please select an interview date and time.");
          setUpdatingId(null);
          return;
        }

        payload.interviewDate = new Date(dateValue).toISOString();
      }

      await api.patch(
        `/applications/${applicationId}/status`,
        payload
      );

      await fetchApplicants();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update application."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const countByStatus = (status) =>
    applications.filter((item) => item.status === status).length;

  if (loading) {
    return (
      <main className="min-h-[60vh] grid place-items-center bg-page text-sm text-slate-500">
        Loading applicants...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-page px-4 py-9 sm:px-7 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/employer/jobs"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-green-700"
        >
          <ArrowLeft size={17} /> Back to My Jobs
        </Link>

        <div className="mb-7">
          <span className="text-xs font-bold uppercase tracking-widest text-green-600">
            CAREERCONNECT / RECRUITMENT
          </span>

          <h1 className="mt-2 font-heading text-3xl font-extrabold text-brand">
            Applicants
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {job?.title || "Review candidates who applied for your job."}
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="mb-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Total Applicants", value: applications.length, icon: Users },
            { label: "Shortlisted", value: countByStatus("shortlisted"), icon: CheckCircle2 },
            { label: "Interviews", value: countByStatus("interview"), icon: CalendarDays },
            { label: "Hired", value: countByStatus("hired"), icon: CheckCircle2 },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-500">
                    {stat.label}
                  </p>
                  <Icon size={19} className="text-green-700" />
                </div>
                <h2 className="mt-3 text-3xl font-extrabold text-brand">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </div>

        {applications.length === 0 ? (
          <div className="rounded-2xl border border-green-100 bg-white px-6 py-16 text-center">
            <Users size={36} className="mx-auto text-green-700" />
            <h2 className="mt-4 text-lg font-bold text-brand">
              No applicants yet
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Applications will appear here when employees apply.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {applications.map((application) => {
              const applicant = application.employee;

              return (
                <article
                  key={application._id}
                  className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm sm:p-7"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-bold text-brand">
                        {applicant?.name || "Employee"}
                      </h2>

                      <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                        <Mail size={15} />
                        {applicant?.email || "Email unavailable"}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        Applied on{" "}
                        {new Date(application.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${
                        statusStyles[application.status] ||
                        "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {application.status}
                    </span>
                  </div>

                  {application.coverLetter && (
                    <div className="mt-5 rounded-xl bg-slate-50 p-4">
                      <h3 className="text-sm font-bold text-brand">
                        Cover Letter
                      </h3>
                      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                        {application.coverLetter}
                      </p>
                    </div>
                  )}

                  {(application.jobResume?.downloadUrl || application.resume) && (
                    <div className="mt-5 rounded-xl border border-green-100 bg-green-50/60 p-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-green-700">
                            <FileText size={21} />
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-brand">
                              Resume submitted for this job
                            </h3>
                            <p className="mt-1 truncate text-xs text-slate-500">
                              {application.jobResume?.originalName || "Previously uploaded resume"}
                            </p>
                          </div>
                        </div>

                        {application.jobResume?.downloadUrl ? (
                          <div className="flex flex-wrap gap-2">
                            <a
                              href={application.jobResume.downloadUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center justify-center gap-2 rounded-full border border-green-200 bg-white px-4 py-2.5 text-xs font-bold text-brand hover:bg-green-100"
                            >
                              <ExternalLink size={15} />
                              View Resume
                            </a>
                            <a
                              href={application.jobResume.downloadUrl}
                              download={application.jobResume.originalName || "resume.pdf"}
                              className="inline-flex items-center justify-center gap-2 rounded-full bg-green-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-green-800"
                            >
                              <Download size={15} />
                              Download
                            </a>
                          </div>
                        ) : application.resume ? (
                          <a
                            href={application.resume}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-2.5 text-xs font-bold text-brand hover:bg-green-100"
                          >
                            <ExternalLink size={15} />
                            View Previous Resume
                          </a>
                        ) : null}
                      </div>
                    </div>
                  )}

                  {application.interviewDate && (
                    <p className="mt-4 flex items-center gap-2 text-sm font-medium text-purple-700">
                      <CalendarDays size={16} />
                      Interview:{" "}
                      {new Date(application.interviewDate).toLocaleString()}
                    </p>
                  )}

                  <div className="mt-5 border-t border-slate-100 pt-5">
                    <label className="block text-xs font-bold text-slate-600">
                      Employer Note
                      <textarea
                        rows={2}
                        value={
                          notes[application._id] ??
                          application.employerNote ??
                          ""
                        }
                        onChange={(event) =>
                          setNotes((previous) => ({
                            ...previous,
                            [application._id]: event.target.value,
                          }))
                        }
                        placeholder="Add feedback or a note for this candidate..."
                        className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-green-500"
                      />
                    </label>

                    <div className="mt-4 flex flex-wrap items-end gap-3">
                      <label className="min-w-[220px] flex-1 text-xs font-bold text-slate-600">
                        Interview Date & Time
                        <input
                          type="datetime-local"
                          value={interviewDates[application._id] || ""}
                          onChange={(event) =>
                            setInterviewDates((previous) => ({
                              ...previous,
                              [application._id]: event.target.value,
                            }))
                          }
                          className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-green-500"
                        />
                      </label>

                      <button
                        disabled={updatingId === application._id}
                        onClick={() =>
                          updateStatus(application._id, "shortlisted")
                        }
                        className="rounded-full bg-green-700 px-4 py-3 text-xs font-bold text-white hover:bg-green-800 disabled:opacity-50"
                      >
                        Shortlist
                      </button>

                      <button
                        disabled={updatingId === application._id}
                        onClick={() =>
                          updateStatus(application._id, "interview")
                        }
                        className="inline-flex items-center gap-2 rounded-full bg-purple-600 px-4 py-3 text-xs font-bold text-white hover:bg-purple-700 disabled:opacity-50"
                      >
                        <Clock size={14} /> Schedule Interview
                      </button>

                      <button
                        disabled={updatingId === application._id}
                        onClick={() =>
                          updateStatus(application._id, "hired")
                        }
                        className="rounded-full bg-emerald-700 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                      >
                        Hire
                      </button>

                      <button
                        disabled={updatingId === application._id}
                        onClick={() =>
                          updateStatus(application._id, "rejected")
                        }
                        className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-3 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <XCircle size={14} /> Reject
                      </button>
                    </div>

                    {updatingId === application._id && (
                      <p className="mt-3 text-xs text-slate-400">
                        Updating application...
                      </p>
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
