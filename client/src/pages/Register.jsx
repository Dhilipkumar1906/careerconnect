import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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
  UserRound,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const registrationRoles = {
  employee: {
    title: "Job Seeker",
    shortTitle: "Employee",
    subtitle: "Build your future, one opportunity at a time.",
    description:
      "Create your profile, discover opportunities that match your goals and keep your career moving forward.",
    eyebrow: "YOUR CAREER, YOUR NEXT CHAPTER",
    benefits: [
      "Explore opportunities that fit your skills",
      "Apply and follow your application journey",
      "Take the next step with confidence",
    ],
    icon: Users,
    gradient: "from-emerald-500 to-teal-500",
  },
  employer: {
    title: "Employer",
    shortTitle: "Employer",
    subtitle: "Meet the people who move your business forward.",
    description:
      "Build your hiring presence, publish opportunities after verification and connect with potential candidates.",
    eyebrow: "FIND THE PEOPLE WHO MAKE IT HAPPEN",
    benefits: [
      "Create your company presence",
      "Post opportunities after verification",
      "Review and manage candidate applications",
    ],
    icon: Building2,
    gradient: "from-blue-500 to-indigo-500",
  },
};

export default function Register() {
  const { role } = useParams();
  const navigate = useNavigate();
  const { register } = useAuth();

  const validRole = ["employee", "employer"].includes(role);
  const roleInfo = registrationRoles[role] || registrationRoles.employee;
  const RoleIcon = roleInfo.icon;

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validRole) {
      setError("Invalid registration type.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 8 || form.password.length > 72) {
      setError("Password must be between 8 and 72 characters.");
      return;
    }

    setLoading(true);

    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        role,
      });

      navigate(
        role === "employee"
          ? "/employee/dashboard"
          : "/employer/dashboard",
        { replace: true }
      );
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  if (!validRole) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#f5f8f4] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-red-100 bg-white p-8 text-center shadow-xl">
          <ShieldCheck className="mx-auto text-red-500" size={34} />
          <h1 className="mt-4 text-xl font-bold text-slate-800">
            Invalid registration page
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Please choose an account type to continue.
          </p>
          <Link
            to="/register/employee"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#14543a] px-5 py-3 text-sm font-bold text-white"
          >
            Create an account
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative isolate min-h-[calc(100vh-5rem)] overflow-hidden bg-[#f5f8f4] px-3 py-7 sm:px-6 sm:py-10 lg:flex lg:items-center lg:py-12">
      <div className="pointer-events-none absolute -left-28 top-12 -z-10 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-20 -z-10 h-96 w-96 rounded-full bg-teal-100/70 blur-3xl" />

      <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_24px_80px_-30px_rgba(15,70,42,0.25)] lg:min-h-[720px] lg:grid-cols-[0.92fr_1.08fr]">
        {/* Brand and role introduction */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#103d2c] via-[#14543a] to-[#0b3025] p-10 text-white lg:flex xl:p-12">
          <div className="pointer-events-none absolute -right-24 top-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-12 top-36 h-56 w-56 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-emerald-400/10 blur-2xl" />

          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20">
                <BriefcaseBusiness size={23} />
              </span>
              <span className="text-xl font-extrabold tracking-tight">
                Career<span className="text-emerald-300">Connect</span>
              </span>
            </Link>

            <div className="mt-20 max-w-md xl:mt-24">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.18em] text-emerald-200">
                <Sparkles size={13} /> {roleInfo.eyebrow}
              </span>
              <div className="mt-7 grid h-14 w-14 place-items-center rounded-2xl bg-white/10 text-emerald-200 ring-1 ring-white/15">
                <RoleIcon size={28} />
              </div>
              <h1 className="mt-6 text-4xl font-black leading-[1.12] tracking-tight xl:text-5xl">
                {roleInfo.title === "Employer" ? (
                  <>Build your team.<br />Shape what&apos;s next.</>
                ) : (
                  <>Your journey.<br />Your opportunities.</>
                )}
              </h1>
              <p className="mt-5 max-w-sm text-sm leading-7 text-emerald-50/75">
                {roleInfo.description}
              </p>

              <div className="mt-9 space-y-4">
                {roleInfo.benefits.map((benefit) => (
                  <div key={benefit} className="flex items-center gap-3 text-sm text-white/90">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-300/15 text-emerald-200">
                      <CheckCircle2 size={15} />
                    </span>
                    {benefit}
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

        {/* Registration form */}
        <section className="min-w-0 px-5 py-7 sm:px-9 sm:py-10 lg:px-12 lg:py-10 xl:px-16">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-7 flex items-center justify-between lg:hidden">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e8f4e9] text-[#14543a]">
                  <BriefcaseBusiness size={21} />
                </span>
                <span className="text-lg font-extrabold tracking-tight text-[#16432f]">
                  Career<span className="text-emerald-600">Connect</span>
                </span>
              </Link>
              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Join us
              </span>
            </div>

            <div className="mb-6">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700">
                <Sparkles size={13} /> Start your journey
              </div>
              <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#153e2d] sm:text-[2.1rem]">
                Create your account
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                A few details to get your CareerConnect journey started.
              </p>
            </div>

            {/* Switch account type */}
            <div className="mb-6">
              <div className="mb-3 flex items-center justify-between gap-3">
                <label className="text-sm font-bold text-slate-700">I want to join as</label>
                <span className="text-[11px] font-medium text-slate-400">Choose account type</span>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-50 p-1.5 sm:gap-3 sm:p-2">
                <Link
                  to="/register/employee"
                  aria-current={role === "employee" ? "page" : undefined}
                  className={`flex min-w-0 items-center gap-2.5 rounded-xl border px-3 py-3 transition sm:px-4 ${
                    role === "employee"
                      ? "border-emerald-200 bg-white text-[#16432f] shadow-[0_4px_14px_rgba(16,80,48,0.10)]"
                      : "border-transparent text-slate-500 hover:bg-white hover:text-slate-700"
                  }`}
                >
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                    role === "employee" ? "bg-gradient-to-br from-emerald-500 to-teal-500 text-white" : "bg-white text-slate-400"
                  }`}>
                    <Users size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-bold sm:text-sm">Employee</span>
                    <span className="mt-0.5 hidden text-[10px] text-slate-400 sm:block">Find a job</span>
                  </span>
                </Link>

                <Link
                  to="/register/employer"
                  aria-current={role === "employer" ? "page" : undefined}
                  className={`flex min-w-0 items-center gap-2.5 rounded-xl border px-3 py-3 transition sm:px-4 ${
                    role === "employer"
                      ? "border-blue-200 bg-white text-[#193b75] shadow-[0_4px_14px_rgba(30,64,175,0.10)]"
                      : "border-transparent text-slate-500 hover:bg-white hover:text-slate-700"
                  }`}
                >
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                    role === "employer" ? "bg-gradient-to-br from-blue-500 to-indigo-500 text-white" : "bg-white text-slate-400"
                  }`}>
                    <Building2 size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-bold sm:text-sm">Employer</span>
                    <span className="mt-0.5 hidden text-[10px] text-slate-400 sm:block">Hire talent</span>
                  </span>
                </Link>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="register-name" className="mb-2 block text-sm font-bold text-slate-700">
                  {role === "employee" ? "Full name" : "Contact person / company name"}
                </label>
                <div className="relative">
                  <UserRound size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="register-name"
                    type="text"
                    required
                    maxLength={80}
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={role === "employee" ? "Enter your full name" : "Enter contact or company name"}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-[#fbfdfb] pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-emerald-200 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-email" className="mb-2 block text-sm font-bold text-slate-700">
                  Email address
                </label>
                <div className="relative">
                  <Mail size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="register-email"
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
                <label htmlFor="register-password" className="mb-2 block text-sm font-bold text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Create a strong password"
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
                <p className="mt-1.5 text-[11px] text-slate-400">Use 8–72 characters.</p>
              </div>

              <div>
                <label htmlFor="register-confirm-password" className="mb-2 block text-sm font-bold text-slate-700">
                  Confirm password
                </label>
                <div className="relative">
                  <LockKeyhole size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="register-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    maxLength={72}
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    placeholder="Re-enter your password"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-[#fbfdfb] pl-11 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-emerald-200 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((current) => !current)}
                    className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-emerald-50 hover:text-[#14543a] focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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
                className={`group flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r ${
                  roleInfo.gradient
                } px-5 py-3.5 text-sm font-bold text-white shadow-lg transition duration-200 hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0`}
              >
                {loading ? "Creating account..." : `Create ${roleInfo.shortTitle} account`}
                {!loading && <ArrowRight size={17} className="transition group-hover:translate-x-1" />}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-100" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400">Already a member?</span>
              <div className="h-px flex-1 bg-slate-100" />
            </div>

            <Link
              to="/login"
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-bold text-[#14543a] transition hover:border-emerald-300 hover:bg-emerald-50"
            >
              Sign in to your account <ArrowRight size={16} />
            </Link>

            <div className="mt-6 flex flex-col items-center justify-between gap-3 text-xs text-slate-400 sm:flex-row">
              <Link to="/" className="font-medium transition hover:text-[#14543a]">
                ← Back to home
              </Link>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-emerald-600" />
                Secure account creation
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
