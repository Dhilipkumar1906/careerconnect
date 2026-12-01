
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Globe,
  MapPin,
  Phone,
  Save,
  ArrowLeft,
  ShieldCheck,
  Mail,
} from "lucide-react";
import api from "../services/api";

export default function CompanyProfile() {
  const [form, setForm] = useState({
    companyName: "",
    companyEmail: "",
    phone: "",
    website: "",
    industry: "",
    companySize: "",
    location: "",
    description: "",
  });

  const [verificationStatus, setVerificationStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const { data } = await api.get("/company/profile");

        if (data.profile) {
          setForm((prev) => ({
            ...prev,
            ...data.profile,
          }));

          setVerificationStatus(
            data.profile.verificationStatus || "pending"
          );
        }
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load company profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchCompany();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const { data } = await api.put("/company/profile", form);

      setForm((prev) => ({
        ...prev,
        ...data.profile,
      }));

      setVerificationStatus(
        data.profile.verificationStatus || "pending"
      );

      setSuccess("Company profile saved successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save company profile.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-green-100 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-4 focus:ring-green-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  const statusStyles = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    approved: "bg-green-50 text-green-700 border-green-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
  };

  if (loading) {
    return <div className="p-16 text-center text-brand">Loading company profile...</div>;
  }

  return (
    <main className="min-h-screen bg-page px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">

        <Link
          to="/employer/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-light hover:text-brand"
        >
          <ArrowLeft size={17} /> Back to Dashboard
        </Link>

        <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-green-600">
              EMPLOYER / COMPANY
            </span>

            <h1 className="mt-2 font-heading text-3xl font-extrabold text-brand">
              Company Profile
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Build your company presence and establish trust with job seekers.
            </p>
          </div>

          <span className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold capitalize ${statusStyles[verificationStatus] || statusStyles.pending}`}>
            <ShieldCheck size={16} />
            {verificationStatus}
          </span>
        </div>

        {/* Verification notice */}
        <div className="mb-6 flex gap-3 rounded-2xl border border-green-100 bg-leaf-soft p-5">
          <ShieldCheck className="shrink-0 text-brand" size={23} />

          <div>
            <h3 className="font-bold text-brand">
              Company verification
            </h3>

            <p className="mt-1 text-sm leading-6 text-green-900/70">
              Your company profile is subject to admin verification.
              You will be able to post jobs once your company is approved.
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">

          <section className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm sm:p-8">

            <h2 className="mb-6 flex items-center gap-2 font-heading text-xl font-bold text-brand">
              <Building2 size={22} />
              Company Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">

              <div className="sm:col-span-2">
                <label className={labelClass}>Company Name *</label>
                <input
                  name="companyName"
                  required
                  maxLength={150}
                  value={form.companyName}
                  onChange={handleChange}
                  placeholder="Enter registered company name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Company Email</label>
                <div className="relative">
                  <Mail size={17} className="absolute left-4 top-3.5 text-slate-400" />
                  <input
                    type="email"
                    name="companyEmail"
                    value={form.companyEmail}
                    onChange={handleChange}
                    placeholder="hr@company.com"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Contact Number</label>
                <div className="relative">
                  <Phone size={17} className="absolute left-4 top-3.5 text-slate-400" />
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Company contact number"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Company Website</label>
                <div className="relative">
                  <Globe size={17} className="absolute left-4 top-3.5 text-slate-400" />
                  <input
                    type="url"
                    name="website"
                    value={form.website}
                    onChange={handleChange}
                    placeholder="https://company.com"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Industry</label>
                <select
                  name="industry"
                  value={form.industry}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select industry</option>
                  <option>Information Technology</option>
                  <option>Electronics & Manufacturing</option>
                  <option>Automobile</option>
                  <option>Healthcare</option>
                  <option>Education</option>
                  <option>Finance</option>
                  <option>Engineering</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Company Size</label>
                <select
                  name="companySize"
                  value={form.companySize}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select company size</option>
                  <option value="1-10">1–10 employees</option>
                  <option value="11-50">11–50 employees</option>
                  <option value="51-200">51–200 employees</option>
                  <option value="201-500">201–500 employees</option>
                  <option value="501-1000">501–1000 employees</option>
                  <option value="1000+">1000+ employees</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Company Location</label>
                <div className="relative">
                  <MapPin size={17} className="absolute left-4 top-3.5 text-slate-400" />
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="City, State"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>About Company</label>
                <textarea
                  name="description"
                  rows={5}
                  maxLength={2000}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe your company, services, culture and work environment..."
                  className={inputClass}
                />
              </div>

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
            {saving ? "Saving Company..." : "Save Company Profile"}
          </button>

        </form>
      </div>
    </main>
  );
}
