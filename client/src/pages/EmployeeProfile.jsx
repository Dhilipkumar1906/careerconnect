import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound, GraduationCap, BriefcaseBusiness,
  Code, Save, Plus, Trash2, ArrowLeft, FileText, Upload, ExternalLink
} from "lucide-react";
import api from "../services/api";

const emptyEducation = {
  institution: "",
  degree: "",
  fieldOfStudy: "",
  startYear: "",
  endYear: "",
  grade: "",
};

const emptyExperience = {
  company: "",
  jobTitle: "",
  employmentType: "",
  startDate: "",
  endDate: "",
  currentlyWorking: false,
  description: "",
};



export default function EmployeeProfile() {
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    headline: "",
    location: "",
    about: "",
    skills: [],
    education: [],
    experience: [],
    portfolio: "",
    linkedIn: "",
    github: "",
  });

  const [skillInput, setSkillInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeUploading, setResumeUploading] = useState(false);
  const [resumeUrl, setResumeUrl] = useState("");
  const [resumeName, setResumeName] = useState("");


  

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get("/employee/profile");

        if (data.profile) {
          setForm((prev) => ({
            ...prev,
            ...data.profile,
            skills: data.profile.skills || [],
            education: data.profile.education || [],
            experience: data.profile.experience || [],
          }));
          setResumeUrl(data.profile.resume?.url || "");
          setResumeName(data.profile.resume?.originalName || "");
        }
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const addSkill = () => {
    const skill = skillInput.trim();

    if (skill && !form.skills.some(
      (item) => item.toLowerCase() === skill.toLowerCase()
    )) {
      setForm((prev) => ({
        ...prev,
        skills: [...prev.skills, skill],
      }));
    }

    setSkillInput("");
  };

  const removeSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((item) => item !== skill),
    }));
  };

  const updateArray = (field, index, key, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].map((item, i) =>
        i === index ? { ...item, [key]: value } : item
      ),
    }));
  };

  const addEducation = () => {
    setForm((prev) => ({
      ...prev,
      education: [...prev.education, { ...emptyEducation }],
    }));
  };

  const addExperience = () => {
    setForm((prev) => ({
      ...prev,
      experience: [...prev.experience, { ...emptyExperience }],
    }));
  };

  const removeItem = (field, index) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const payload = {
        ...form,
        education: form.education.map((item) => ({
          ...item,
          startYear: item.startYear ? Number(item.startYear) : undefined,
          endYear: item.endYear ? Number(item.endYear) : undefined,
        })),
      };

      const { data } = await api.put("/employee/profile", payload);

      setForm((prev) => ({
        ...prev,
        ...data.profile,
      }));

      setSuccess("Your profile has been saved successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  };

  


  const handleResumeUpload = async () => {
    if (!resumeFile) {
      setError("Please choose a PDF file first.");
      return;
    }

    if (resumeFile.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      return;
    }

    if (resumeFile.size > 5 * 1024 * 1024) {
      setError("Resume must be smaller than 5 MB.");
      return;
    }

    setError("");
    setSuccess("");
    setResumeUploading(true);

    try {
      const formData = new FormData();
      formData.append("resume", resumeFile);

      // Axios will set the multipart boundary automatically for FormData.
      const { data } = await api.post(
        "/employee/profile/resume",
        formData
      );

      setResumeUrl(
        data.profile?.resume?.url || data.resumeUrl || ""
      );
      setResumeName(
        data.profile?.resume?.originalName ||
        data.resumeName ||
        resumeFile.name
      );
      setResumeFile(null);
      setSuccess("Resume uploaded successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to upload resume. Please try again."
      );
    } finally {
      setResumeUploading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-green-100 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-4 focus:ring-green-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  if (loading) {
    return <div className="p-16 text-center text-brand">Loading profile...</div>;
  }

  return (
    <main className="min-h-screen bg-page px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">

        <Link
          to="/employee/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-light hover:text-brand"
        >
          <ArrowLeft size={17} /> Back to Dashboard
        </Link>

        <div className="mb-7">
          <span className="text-xs font-bold uppercase tracking-widest text-green-600">
            EMPLOYEE / PROFILE
          </span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-brand">
            Build Your Professional Profile
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Add your details to help employers understand your experience and skills.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">

          {/* Personal details */}
          <section className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 flex items-center gap-2 font-heading text-xl font-bold text-brand">
              <UserRound size={21} /> Personal Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Full Name *</label>
                <input
                  name="fullName"
                  required
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Your full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Phone Number</label>
                <input
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Your contact number"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Professional Headline</label>
                <input
                  name="headline"
                  value={form.headline}
                  onChange={handleChange}
                  placeholder="e.g. ECE Graduate | Java Developer"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Location</label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="City, State"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>About Me</label>
                <textarea
                  name="about"
                  rows={4}
                  maxLength={1000}
                  value={form.about}
                  onChange={handleChange}
                  placeholder="Write a short professional introduction..."
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Skills */}
          <section className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-5 flex items-center gap-2 font-heading text-xl font-bold text-brand">
              <Code size={21} /> Skills
            </h2>

            <div className="flex gap-2">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Enter a skill, e.g. React.js"
                className={inputClass}
              />

              <button
                type="button"
                onClick={addSkill}
                className="shrink-0 rounded-xl bg-brand px-4 text-white hover:bg-green-800"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {form.skills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-2 rounded-full bg-leaf-soft px-4 py-2 text-sm font-semibold text-brand"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </span>
              ))}
            </div>
          </section>

          {/* Education */}
          <section className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-brand">
                <GraduationCap size={22} /> Education
              </h2>

              <button
                type="button"
                onClick={addEducation}
                className="flex items-center gap-1 rounded-full bg-leaf-soft px-4 py-2 text-xs font-bold text-brand"
              >
                <Plus size={15} /> Add
              </button>
            </div>

            {form.education.map((item, index) => (
              <div key={index} className="mb-5 rounded-xl border border-green-100 bg-[#f9fcf7] p-5">
                <div className="mb-4 flex justify-between">
                  <span className="text-sm font-bold text-brand">
                    Education {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItem("education", index)}
                    className="text-red-500"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    ["institution", "Institution"],
                    ["degree", "Degree"],
                    ["fieldOfStudy", "Field of Study"],
                    ["grade", "CGPA / Grade"],
                    ["startYear", "Start Year"],
                    ["endYear", "End Year"],
                  ].map(([key, label]) => (
                    <div key={key}>
                      <label className={labelClass}>{label}</label>
                      <input
                        type={key.includes("Year") ? "number" : "text"}
                        min={key.includes("Year") ? 1950 : undefined}
                        max={key.includes("Year") ? 2100 : undefined}
                        value={item[key] ?? ""}
                        onChange={(e) =>
                          updateArray("education", index, key, e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {!form.education.length && (
              <p className="text-sm text-slate-400">
                No education details added. Click Add to enter your education.
              </p>
            )}
          </section>

          {/* Experience */}
          <section className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-brand">
                <BriefcaseBusiness size={21} /> Experience
              </h2>

              <button
                type="button"
                onClick={addExperience}
                className="flex items-center gap-1 rounded-full bg-leaf-soft px-4 py-2 text-xs font-bold text-brand"
              >
                <Plus size={15} /> Add
              </button>
            </div>

            {form.experience.map((item, index) => (
              <div key={index} className="mb-5 rounded-xl border border-green-100 bg-[#f9fcf7] p-5">
                <div className="mb-4 flex justify-between">
                  <span className="text-sm font-bold text-brand">
                    Experience {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItem("experience", index)}
                    className="text-red-500"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Company</label>
                    <input
                      value={item.company}
                      onChange={(e) => updateArray("experience", index, "company", e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Job Title</label>
                    <input
                      value={item.jobTitle}
                      onChange={(e) => updateArray("experience", index, "jobTitle", e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Employment Type</label>
                    <select
                      value={item.employmentType}
                      onChange={(e) => updateArray("experience", index, "employmentType", e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select type</option>
                      <option>Full Time</option>
                      <option>Part Time</option>
                      <option>Internship</option>
                      <option>Contract</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Start Date</label>
                    <input
                      type="date"
                      value={item.startDate ? String(item.startDate).slice(0, 10) : ""}
                      onChange={(e) => updateArray("experience", index, "startDate", e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>End Date</label>
                    <input
                      type="date"
                      disabled={item.currentlyWorking}
                      value={item.endDate ? String(item.endDate).slice(0, 10) : ""}
                      onChange={(e) => updateArray("experience", index, "endDate", e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <label className="flex items-center gap-2 text-sm text-slate-600 sm:mt-8">
                    <input
                      type="checkbox"
                      checked={item.currentlyWorking}
                      onChange={(e) => updateArray("experience", index, "currentlyWorking", e.target.checked)}
                      className="accent-green-700"
                    />
                    Currently working here
                  </label>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>Description</label>
                    <textarea
                      rows={3}
                      value={item.description}
                      onChange={(e) => updateArray("experience", index, "description", e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            ))}

            {!form.experience.length && (
              <p className="text-sm text-slate-400">
                No work experience added yet. Freshers can leave this section empty.
              </p>
            )}
          </section>

          {/* Resume Upload */}
          <section className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-2 flex items-center gap-2 font-heading text-xl font-bold text-brand">
              <FileText size={21} /> Resume / CV
            </h2>
            <p className="mb-5 text-sm text-slate-500">
              Upload your latest resume in PDF format. Maximum file size: 5 MB.
            </p>

            {resumeUrl && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-green-100 bg-[#f9fcf7] p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-leaf-soft text-brand">
                    <FileText size={21} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-brand">
                      {resumeName || "Uploaded resume"}
                    </p>
                    <p className="text-xs text-green-700">Resume uploaded</p>
                  </div>
                </div>
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-2 text-sm font-bold text-brand hover:bg-leaf-soft"
                >
                  View Resume <ExternalLink size={15} />
                </a>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-leaf-soft file:px-3 file:py-2 file:text-xs file:font-bold file:text-brand`}
              />
              <button
                type="button"
                onClick={handleResumeUpload}
                disabled={!resumeFile || resumeUploading}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Upload size={17} />
                {resumeUploading ? "Uploading..." : "Upload PDF"}
              </button>
            </div>
            {resumeFile && (
              <p className="mt-2 text-xs text-slate-500">
                Selected: {resumeFile.name}
              </p>
            )}
          </section>

          {/* Social Links */}
          <section className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-5 font-heading text-xl font-bold text-brand">
              Professional Links
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              {[
                ["linkedIn", "LinkedIn URL"],
                ["github", "GitHub URL"],
                ["portfolio", "Portfolio URL"],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className={labelClass}>{label}</label>
                  <input
                    type="url"
                    name={key}
                    value={form[key]}
                    onChange={handleChange}
                    placeholder="https://..."
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </section>

          {error && (
            <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-4 font-bold text-white shadow-lg shadow-green-900/10 transition hover:bg-green-800 disabled:opacity-60"
          >
            <Save size={18} />
            {saving ? "Saving Profile..." : "Save Profile"}
          </button>

        </form>
      </div>
    </main>
  );
}
