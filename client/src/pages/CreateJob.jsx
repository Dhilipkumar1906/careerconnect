
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, BriefcaseBusiness, Plus, X } from "lucide-react";
import api from "../services/api";

export default function CreateJob() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    category: "",
    description: "",
    location: "",
    jobType: "Full Time",
    experience: "",
    salaryMin: "",
    salaryMax: "",
    applicationDeadline: "",
    skills: [],
  });

  const [skillInput, setSkillInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const addSkill = () => {
    const skill = skillInput.trim();

    if (
      skill &&
      !form.skills.some(
        (existing) => existing.toLowerCase() === skill.toLowerCase()
      )
    ) {
      setForm((previous) => ({
        ...previous,
        skills: [...previous.skills, skill],
      }));
    }

    setSkillInput("");
  };

  const removeSkill = (skillToRemove) => {
    setForm((previous) => ({
      ...previous,
      skills: previous.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (
      form.salaryMin !== "" &&
      form.salaryMax !== "" &&
      Number(form.salaryMin) > Number(form.salaryMax)
    ) {
      setError("Minimum salary cannot exceed maximum salary.");
      return;
    }

    if (new Date(form.applicationDeadline) <= new Date()) {
      setError("Application deadline must be in the future.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/jobs", {
        ...form,
        salaryMin: form.salaryMin === "" ? null : Number(form.salaryMin),
        salaryMax: form.salaryMax === "" ? null : Number(form.salaryMax),
      });

      navigate("/employer/jobs", {
        state: { message: "Job published successfully!" },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to publish the job."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100";

  const labelClass = "text-sm font-semibold text-slate-700";

  return (
    <main className="min-h-screen bg-page px-4 py-9 sm:px-7 lg:px-10">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/employer/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-green-700"
        >
          <ArrowLeft size={17} /> Back to Dashboard
        </Link>

        <div className="mb-7">
          <span className="text-xs font-bold uppercase tracking-widest text-green-600">
            CAREERCONNECT / EMPLOYER
          </span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-brand sm:text-4xl">
            Post a New Job
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Share an opportunity and find the right candidates for your company.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-green-100 bg-white p-5 shadow-sm sm:p-8"
        >
          <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-leaf-soft text-brand">
              <BriefcaseBusiness size={23} />
            </span>
            <div>
              <h2 className="font-heading text-lg font-bold text-brand">
                Job Information
              </h2>
              <p className="text-xs text-slate-500">
                Fields marked * are required.
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              Job Title *
              <input
                name="title"
                value={form.title}
                onChange={updateField}
                required
                maxLength={120}
                placeholder="e.g. Frontend Developer"
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Job Category *
              <input
                name="category"
                value={form.category}
                onChange={updateField}
                required
                placeholder="e.g. Software Development"
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Location *
              <input
                name="location"
                value={form.location}
                onChange={updateField}
                required
                placeholder="e.g. Chennai, Tamil Nadu"
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Job Type *
              <select
                name="jobType"
                value={form.jobType}
                onChange={updateField}
                className={inputClass}
              >
                <option>Full Time</option>
                <option>Part Time</option>
                <option>Internship</option>
                <option>Remote</option>
                <option>Contract</option>
              </select>
            </label>

            <label className={labelClass}>
              Experience Required *
              <input
                name="experience"
                value={form.experience}
                onChange={updateField}
                required
                placeholder="e.g. Fresher / 0-2 Years"
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Application Deadline *
              <input
                type="date"
                name="applicationDeadline"
                value={form.applicationDeadline}
                onChange={updateField}
                min={new Date().toLocaleDateString("en-CA")}
                required
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Minimum Salary (₹ per year)
              <input
                type="number"
                name="salaryMin"
                value={form.salaryMin}
                onChange={updateField}
                min="0"
                placeholder="e.g. 300000"
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Maximum Salary (₹ per year)
              <input
                type="number"
                name="salaryMax"
                value={form.salaryMax}
                onChange={updateField}
                min="0"
                placeholder="e.g. 600000"
                className={inputClass}
              />
            </label>
          </div>

          <div>
            <label className={labelClass}>
              Job Description *
              <textarea
                name="description"
                value={form.description}
                onChange={updateField}
                required
                rows={6}
                placeholder="Describe the role, responsibilities, qualifications and benefits..."
                className={inputClass}
              />
            </label>
          </div>

          <div>
            <label className={labelClass}>Required Skills</label>
            <div className="mt-2 flex gap-2">
              <input
                value={skillInput}
                onChange={(event) => setSkillInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Enter a skill, e.g. React"
                className={inputClass.replace("mt-2 ", "")}
              />
              <button
                type="button"
                onClick={addSkill}
                className="flex shrink-0 items-center gap-1 rounded-xl bg-brand px-4 text-sm font-bold text-white hover:bg-green-800"
              >
                <Plus size={17} /> Add
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {form.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-2 rounded-full bg-leaf-soft px-3 py-2 text-xs font-semibold text-brand"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-6">
            <Link
              to="/employer/jobs"
              className="rounded-full border border-slate-200 px-6 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="rounded-full bg-brand px-7 py-3 text-sm font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Publishing..." : "Publish Job"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
