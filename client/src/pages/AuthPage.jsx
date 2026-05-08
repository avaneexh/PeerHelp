import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";

const initialForm = {
  name: "",
  email: "",
  password: "",
  role: "hybrid"
};

const features = [
  "JWT based registration and login flow",
  "Lend offers, borrow requests, KYC readiness, and agreement tracking",
  "Risk-aware marketplace cards with repayment and collateral context",
  "Trust scoring, funding urgency, and borrower profile visibility",
  "Repayment tracking with installment and closure visibility"
];

export default function AuthPage() {
  const [mode, setMode] = useState("register");
  const [form, setForm] = useState(initialForm);
  const navigate = useNavigate();
  const register = useAuthStore((state) => state.register);
  const login = useAuthStore((state) => state.login);
  const authLoading = useAuthStore((state) => state.authLoading);
  const authError = useAuthStore((state) => state.authError);
  const clearAuthError = useAuthStore((state) => state.clearAuthError);

  const submitLabel = useMemo(
    () => (mode === "login" ? "Enter workspace" : "Create account"),
    [mode]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const switchMode = (nextMode) => {
    clearAuthError();
    setMode(nextMode);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const success =
      mode === "login"
        ? await login({ email: form.email, password: form.password })
        : await register(form);

    if (success) {
      navigate("/app/dashboard");
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-[1480px] items-center px-4 py-6">
      <div className="grid w-full gap-6 lg:grid-cols-[1.1fr_minmax(380px,0.9fr)]">
        <section className="overflow-hidden rounded-[36px] bg-hero-wash p-8 text-white shadow-soft md:p-12">
          <div className="flex items-center gap-3 text-sm font-semibold text-white/80">
            <ShieldCheck size={18} />
            MERN + Tailwind + Zustand
          </div>
          <h1 className="mt-8 max-w-3xl text-5xl leading-tight md:text-6xl">
            Peer help
            <span className="block text-white/75">
              the off-white and blue lending workspace for modern operators.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-base text-white/84 md:text-lg">
            Launch lending offers, respond to borrower needs, manage repayment lifecycles, and run your full peer-to-peer lending workflow from one blue and off-white workspace.
          </p>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {features.map((feature) => (
              <div
                key={feature}
                className="rounded-[24px] border border-white/20 bg-white/10 p-4 backdrop-blur"
              >
                <CheckCircle2 size={18} className="text-white" />
                <p className="mt-3 text-sm leading-6 text-white/88">{feature}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="soft-panel p-8 md:p-10">
          <div className="flex rounded-full border border-border bg-highlight p-1">
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`flex-1 rounded-full px-4 py-3 text-sm font-semibold transition ${
                mode === "register" ? "bg-primary text-white" : "text-muted"
              }`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`flex-1 rounded-full px-4 py-3 text-sm font-semibold transition ${
                mode === "login" ? "bg-primary text-white" : "text-muted"
              }`}
            >
              Login
            </button>
          </div>

          <div className="mt-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Secure onboarding
            </p>
            <h2 className="mt-3 text-4xl text-ink">
              {mode === "login" ? "Welcome back" : "Start operating today"}
            </h2>
            <p className="mt-3 text-sm text-muted">
              {mode === "login"
                ? "Use your email and password to continue into your lending and invoicing workspace."
                : "Create your account, pick your operating role, and begin managing peer-to-peer finance flows."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {mode === "register" ? (
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">
                  Full name
                </span>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Aman Verma"
                  required
                />
              </label>
            ) : null}

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink">
                Email address
              </span>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@company.com"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink">
                Password
              </span>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                required
              />
            </label>

            {mode === "register" ? (
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">
                  Primary role
                </span>
                <select name="role" value={form.role} onChange={handleChange}>
                  <option value="hybrid">Hybrid operator</option>
                  <option value="lender">Lender only</option>
                  <option value="borrower">Borrower only</option>
                </select>
              </label>
            ) : null}

            {authError ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {authError}
              </div>
            ) : null}

            <button type="submit" className="primary-button w-full gap-2" disabled={authLoading}>
              {submitLabel}
              <ArrowRight size={16} />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
