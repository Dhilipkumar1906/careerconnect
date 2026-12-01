import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Leaf,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const roleOptions = [
  {
    value: "employee",
    title: "Job Seeker",
    subtitle: "Find your next opportunity",
    icon: Users,
    accent: "from-emerald-500 to-teal-500",
    light: "bg-emerald-50",
  },
  {
    value: "employer",
    title: "Employer",
    subtitle: "Discover great talent",
    icon: Building2,
    accent: "from-blue-500 to-indigo-500",
    light: "bg-blue-50",
  },
  {
    value: "admin",
    title: "Administrator",
    subtitle: "Manage the platform",
    icon: ShieldCheck,
    accent: "from-violet-500 to-purple-500",
    light: "bg-violet-50",
  },
];

const roleHighlights = {
  employee: {
    eyebrow: "YOUR NEXT CHAPTER STARTS HERE",
    heading: "A better role.\nA brighter future.",
    description:
      "Explore opportunities, keep track of applications and move your career forward with confidence.",
    points: ["Discover relevant opportunities", "Track every application", "Take the next step in your career"],
  },
  employer: {
    eyebrow: "BUILD YOUR TEAM WITH CONFIDENCE",
    heading: "Great people.\nGreat possibilities.",
    description:
      "Bring your hiring process together. Publish opportunities and connect with candidates who can make a difference.",
    points: ["Manage your job listings", "Review candidate applications", "Find the right people for your team"],
  },
  admin: {
    eyebrow: "CAREERCONNECT CONTROL CENTRE",
    heading: "A trusted platform\nstarts with you.",
    description:
      "Oversee platform activity, review employer verification and help maintain a reliable hiring community.",
    points: ["Review company registrations", "Monitor jobs and users", "Maintain platform trust and safety"],
  },
};

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "employee",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedRole =
    roleOptions.find((role) => role.value === form.role) || roleOptions[0];
  const highlight = roleHighlights[form.role];
  const RoleIcon = selectedRole.icon;

  const handleRoleChange = (role) => {
    setForm((current) => ({ ...current, role }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(form);

      const routes = {
        employee: "/employee/dashboard",
        employer: "/employer/dashboard",
        admin: "/admin/dashboard",
      };

      navigate(routes[form.role], { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please check your details and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative isolate min-h-[calc(100vh-5rem)] overflow-hidden bg-[#f5f8f4] px-3 py-7 sm:px-6 sm:py-10 lg:flex lg:items-center lg:py-12">
      {/* Soft background decoration */}
      <div className="pointer-events-none absolute -left-28 top-10 -z-10 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-20 -z-10 h-96 w-96 rounded-full bg-teal-100/70 blur-3xl" />

      <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_24px_80px_-30px_rgba(15,70,42,0.25)] lg:min-h-[690px] lg:grid-cols-[0.95fr_1.05fr]">
        {/* Left brand panel */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#103d2c] via-[#14543a] to-[#0b3025] p-10 text-white lg:flex xl:p-12">
          <div className="pointer-events-none absolute -right-24 top-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-12 top-36 h-56 w-56 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-emerald-400/10 blur-2xl" />

          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20">
                <BriefcaseBusiness size={23} />
              </span>
              <span className="text-xl font-extrabold tracking-tight">Career<span className="text-emerald-300">Connect</span></span>
            </Link>

            <div className="mt-24 max-w-md">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.2em] text-emerald-200">
                <Sparkles size={13} /> {highlight.eyebrow}
              </span>
              <h1 className="mt-6 whitespace-pre-line text-4xl font-black leading-[1.12] tracking-tight xl:text-5xl">
                {highlight.heading}
              </h1>
              <p className="mt-5 max-w-sm text-sm leading-7 text-emerald-50/75">
                {highlight.description}
              </p>

              <div className="mt-9 space-y-4">
                {highlight.points.map((point) => (
                  <div key={point} className="flex items-center gap-3 text-sm text-white/90">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-300/15 text-emerald-200">
                      <CheckCircle2 size={15} />
                    </span>
                    {point}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-emerald-100/55">
            <span>One platform. Many possibilities.</span>
            <span className="inline-flex items-center gap-1.5"><Leaf size={13} /> Grow with purpose</span>
          </div>

          <div className="pointer-events-none absolute bottom-20 right-8 rotate-[-12deg] text-white/[0.04]">
            <BriefcaseBusiness size={220} strokeWidth={0.8} />
          </div>
        </aside>

        {/* Login panel */}
        <section className="min-w-0 px-5 py-7 sm:px-9 sm:py-10 lg:px-12 lg:py-12 xl:px-16">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e8f4e9] text-[#14543a]">
                  <BriefcaseBusiness size={21} />
                </span>
                <span className="text-lg font-extrabold tracking-tight text-[#16432f]">Career<span className="text-emerald-600">Connect</span></span>
              </Link>
              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Secure Login
              </span>
            </div>

            <div className="mb-7">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700">
                <Sparkles size={13} /> Welcome back
              </div>
              <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#153e2d] sm:text-[2.15rem]">
                Sign in to your account
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Choose your account type and pick up where you left off.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <label className="text-sm font-bold text-slate-700">Continue as</label>
                  <span className="text-[11px] font-medium text-slate-400">Select account type</span>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 p-1.5 sm:gap-3 sm:p-2">
                  {roleOptions.map((role) => {
                    const Icon = role.icon;
                    const active = form.role === role.value;
                    return (
                      <button
                        key={role.value}
                        type="button"
                        onClick={() => handleRoleChange(role.value)}
                        aria-pressed={active}
                        className={`group flex min-w-0 flex-col items-center justify-center gap-2 rounded-xl border px-1.5 py-3 text-center transition duration-200 sm:px-3 sm:py-3.5 ${
                          active
                            ? "border-emerald-200 bg-white text-[#16432f] shadow-[0_4px_14px_rgba(16,80,48,0.10)]"
                            : "border-transparent text-slate-500 hover:bg-white hover:text-slate-700"
                        }`}
                      >
                        <span className={`grid h-9 w-9 place-items-center rounded-xl transition ${
                          active ? `bg-gradient-to-br ${role.accent} text-white shadow-sm` : "bg-white text-slate-400 group-hover:bg-slate-100"
                        }`}>
                          <Icon size={18} />
                        </span>
                        <span className="text-[11px] font-bold sm:text-xs">{role.title}</span>
                        <span className={`hidden text-[10px] leading-4 sm:block ${active ? "text-slate-500" : "text-slate-400"}`}>
                          {role.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 px-3.5 py-3 lg:hidden">
                <div className="flex items-center gap-2 text-xs font-bold text-[#16432f]">
                  <span className={`grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br ${selectedRole.accent} text-white`}>
                    <RoleIcon size={15} />
                  </span>
                  {selectedRole.title} access
                </div>
                <p className="mt-1 pl-9 text-xs leading-5 text-slate-500">{highlight.description}</p>
              </div>

              <div>
                <label htmlFor="login-email" className="mb-2 block text-sm font-bold text-slate-700">
                  Email address
                </label>
                <div className="relative">
                  <Mail size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-[#fbfdfb] pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-emerald-200 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="login-password" className="text-sm font-bold text-slate-700">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <LockKeyhole size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Enter your password"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-[#fbfdfb] pl-11 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-emerald-200 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-emerald-50 hover:text-[#14543a] focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">
                  <span className="mt-0.5">!</span>
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#14543a] to-[#1d7650] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-emerald-900/20 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? "Signing in..." : `Sign in as ${selectedRole.title}`}
                {!loading && <ArrowRight size={17} className="transition group-hover:translate-x-1" />}
              </button>
            </form>

            <div className="my-7 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-100" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400">New to CareerConnect?</span>
              <div className="h-px flex-1 bg-slate-100" />
            </div>

            <Link
              to="/register/employee"
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-bold text-[#14543a] transition hover:border-emerald-300 hover:bg-emerald-50"
            >
              Create an account <ArrowRight size={16} />
            </Link>

            <div className="mt-7 flex flex-col items-center justify-between gap-3 text-xs text-slate-400 sm:flex-row">
              <Link to="/" className="font-medium transition hover:text-[#14543a]">
                ← Back to home
              </Link>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-emerald-600" />
                Your account is protected
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
