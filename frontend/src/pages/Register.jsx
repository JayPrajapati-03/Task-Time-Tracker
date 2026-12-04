import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function AuthProductPreview() {
  return (
    <div className="relative hidden flex-col justify-between overflow-hidden border-r border-cockpit-border bg-[#F3F4FA] bg-[radial-gradient(#D5DAE8_1px,transparent_1px)] [background-size:22px_22px] p-10 lg:flex xl:p-14">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-accent-violet/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-accent-mint/15 blur-3xl" />

      <div className="relative flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-cockpit-lg bg-accent-violet text-white">
          <Clock className="h-5 w-5" />
        </div>
        <div>
          <span className="block text-base font-bold tracking-tight text-cockpit-text">
            PulseTrack
          </span>
          <span className="block text-xs text-cockpit-muted">Focus Cockpit</span>
        </div>
      </div>

      <div className="relative my-auto space-y-6 py-8">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-violet/30 bg-accent-violet/10 px-3 py-1 text-xs font-medium text-accent-violet">
            <Sparkles className="h-3.5 w-3.5" />
            Your daily focus workspace
          </span>
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-cockpit-text xl:text-4xl">
            Turn rough notes into
            <br />
            structured, tracked work.
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-cockpit-muted">
            Create your account to organize tasks with AI, run distraction-free
            timers, and see where your week goes.
          </p>
        </div>

        <div className="max-w-lg space-y-3 rounded-cockpit-lg border border-cockpit-border bg-white/90 p-4 shadow-[0_12px_40px_rgba(15,20,32,0.08)] backdrop-blur-sm">
          <div className="flex items-center justify-between rounded-cockpit border border-accent-mint/40 bg-cockpit-surface px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-accent-mint" />
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-cockpit-muted">
                  Active Session
                </span>
                <span className="block text-xs font-semibold text-cockpit-text">
                  Follow up with UI Designer
                </span>
              </div>
            </div>
            <span className="font-mono text-base font-bold tabular-nums text-accent-mint">
              00:42:18
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-cockpit border border-cockpit-border bg-cockpit-surface px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <span className="rounded bg-accent-violet/15 px-1.5 py-0.5 text-[10px] font-semibold text-accent-violet">
                  AI
                </span>
                <span className="text-xs font-medium text-cockpit-text">
                  Review sprint pull requests
                </span>
              </div>
              <span className="font-mono text-xs tabular-nums text-cockpit-muted">
                01:15:00
              </span>
            </div>
            <div className="flex items-center justify-between rounded-cockpit border border-cockpit-border bg-cockpit-surface px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-accent-mint" />
                <span className="text-xs font-medium text-cockpit-muted line-through">
                  Prepare client wireframe feedback
                </span>
              </div>
              <span className="font-mono text-xs tabular-nums text-cockpit-muted">
                00:35:10
              </span>
            </div>
          </div>

          <div className="flex items-end justify-between gap-2 rounded-cockpit border border-cockpit-border bg-cockpit-surface px-3.5 py-3">
            <div className="space-y-0.5">
              <span className="block text-[10px] uppercase tracking-wider text-cockpit-muted">
                Weekly Focus
              </span>
              <span className="block font-mono text-sm font-bold tabular-nums text-cockpit-text">
                18h 24m
              </span>
            </div>
            <div className="flex h-10 items-end gap-1.5">
              {[35, 60, 45, 80, 55, 70, 95].map((pct, i) => (
                <div
                  key={i}
                  style={{ height: `${pct}%` }}
                  className={`w-2.5 rounded-t ${
                    i === 6 ? "bg-accent-violet" : "bg-accent-violet/35"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <p className="relative text-xs text-cockpit-muted">
        Private workspace &bull; Isolated per user &bull; Light &amp; dark ready
      </p>
    </div>
  );
}

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-cockpit-bg text-cockpit-text lg:grid-cols-2">
      <AuthProductPreview />

      <div className="flex flex-col items-center justify-center px-4 py-8 sm:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-cockpit bg-accent-violet text-white">
              <Clock className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight">PulseTrack</span>
          </div>

          <div className="rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface p-6 shadow-[0_8px_30px_rgba(15,20,32,0.06)] sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight">Create account</h2>
              <p className="mt-1 text-sm text-cockpit-muted">
                Get started with your personal Focus Cockpit.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-cockpit border border-accent-danger/40 bg-accent-danger/10 p-3 text-sm text-accent-danger"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="register-name"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cockpit-muted"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cockpit-muted" />
                  <input
                    id="register-name"
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jay Prajapati"
                    className="min-h-[44px] w-full rounded-cockpit border border-cockpit-border bg-white py-2.5 pl-10 pr-3.5 text-sm text-cockpit-text placeholder:text-cockpit-muted transition-all duration-cockpit focus:border-accent-violet focus:outline-none focus:ring-4 focus:ring-accent-violet/10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="register-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cockpit-muted"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cockpit-muted" />
                  <input
                    id="register-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="min-h-[44px] w-full rounded-cockpit border border-cockpit-border bg-white py-2.5 pl-10 pr-3.5 text-sm text-cockpit-text placeholder:text-cockpit-muted transition-all duration-cockpit focus:border-accent-violet focus:outline-none focus:ring-4 focus:ring-accent-violet/10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="register-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cockpit-muted"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cockpit-muted" />
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="min-h-[44px] w-full rounded-cockpit border border-cockpit-border bg-white py-2.5 pl-10 pr-11 text-sm text-cockpit-text placeholder:text-cockpit-muted transition-all duration-cockpit focus:border-accent-violet focus:outline-none focus:ring-4 focus:ring-accent-violet/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-cockpit-muted transition-colors duration-cockpit hover:text-cockpit-text"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-cockpit bg-accent-violet py-2.5 text-sm font-semibold text-white transition-colors duration-cockpit hover:bg-accent-violet-hover disabled:opacity-50"
              >
                {submitting ? "Creating account..." : "Create Account"}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-cockpit-muted">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-accent-violet hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
