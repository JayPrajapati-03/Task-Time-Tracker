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
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function AuthShowcase({ badge, headlineStart, headlineItalic, headlineEnd, subtitle }) {
  return (
    <div className="relative hidden flex-col justify-between overflow-hidden bg-[#151210] p-10 text-[#F5F2EE] lg:flex xl:p-14">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#B8421B]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#B8421B]/10 blur-3xl" />

      {/* Top Brand + Pill */}
      <div className="relative flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B8421B] text-white">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-sm font-semibold tracking-tight text-white">
              PulseTrack
            </span>
            <span className="block text-xs text-[#9C948C]">Focus Cockpit</span>
          </div>
        </div>
      </div>

      {/* Center Headline + Preview Card */}
      <div className="relative my-auto space-y-6 py-8">
        <div className="space-y-3">
          <h1
            style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
            className="text-4xl leading-[1.08] tracking-tight text-white xl:text-[46px]"
          >
            {headlineStart}{" "}
            <em className="italic text-[#C8532B]">{headlineItalic}</em>
            {headlineEnd}
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-[#9C948C]">
            {subtitle}
          </p>
        </div>

        {/* Dark Preview Card */}
        <div className="max-w-lg space-y-3.5 rounded-2xl border border-[#2D2621] bg-[#1C1815]/95 p-5 shadow-2xl">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#34D399]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
                Active Session
              </span>
              <p className="mt-0.5 text-sm font-semibold text-white">
                Follow up with UI Designer
              </p>
            </div>
            <span className="font-mono text-xl font-semibold tabular-nums text-white">
              00:42:18
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-xl border border-[#2E2722] bg-[#241F1B] px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="rounded bg-[#B8421B] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  AI
                </span>
                <span className="text-xs font-medium text-[#EAE4DD]">
                  Review sprint pull requests
                </span>
              </div>
              <span className="font-mono text-xs tabular-nums text-[#9C948C]">
                01:15:00
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#2E2722] bg-[#241F1B] px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399]" />
                <span className="text-xs font-medium text-[#EAE4DD]">
                  Prepare client wireframe feedback
                </span>
              </div>
              <span className="font-mono text-xs tabular-nums text-[#9C948C]">
                00:35:10
              </span>
            </div>
          </div>

          <div className="flex items-end justify-between gap-4 border-t border-[#2D2621] pt-3">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#8C837A]">
                Weekly Focus
              </span>
              <span
                style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                className="block text-2xl leading-tight text-white"
              >
                18h 24m
              </span>
            </div>
            <div className="flex h-10 items-end gap-1.5">
              {[35, 50, 40, 75, 55, 95, 45].map((pct, i) => (
                <div
                  key={i}
                  style={{ height: `${pct}%` }}
                  className={`w-2 rounded-sm ${i === 5 || i === 3 ? "bg-[#C8532B]" : "bg-[#3A322C]"
                    }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <p className="relative text-xs text-[#8C837A]">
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
    <div className="grid min-h-screen grid-cols-1 bg-[#FAF8F5] text-[#1A1614] lg:grid-cols-2">
      <AuthShowcase
        badge="Your daily focus workspace"
        headlineStart="Turn rough notes into"
        headlineItalic="structured"
        headlineEnd=", tracked work."
        subtitle="Organize tasks with AI, run distraction-free timers, and see where your week goes."
      />

      <div className="flex flex-col items-center justify-center px-5 py-10 sm:px-10 lg:pr-16 xl:pr-24">
        <div className="w-full max-w-[330px] space-y-5">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B8421B] text-white">
              <Clock className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight">PulseTrack</span>
          </div>

          <div className="rounded-2xl border border-[#EAE4DD] bg-white p-6 shadow-[0_8px_30px_rgba(26,22,20,0.06)] sm:p-8">
            <div className="mb-6">
              <h2
                style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                className="text-3xl tracking-tight text-[#1A1614]"
              >
                Create account
              </h2>
              <p className="mt-1 text-xs text-[#6E6760]">
                Get started with your personal Focus Cockpit.
              </p>
            </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#B91C1C]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="register-name"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#6E6760]"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9C948C]" />
                <input
                  id="register-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jay Prajapati"
                  className="h-10 w-full rounded-lg border border-[#E5E0D8] bg-[#FAF8F5]/60 py-2 pl-9 pr-3 text-sm text-[#1A1614] placeholder:text-[#9C948C] transition-all duration-150 focus:border-[#B8421B] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#B8421B]/10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#6E6760]"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9C948C]" />
                <input
                  id="register-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jay@pulsetrack.io"
                  className="h-10 w-full rounded-lg border border-[#E5E0D8] bg-[#FAF8F5]/60 py-2 pl-9 pr-3 text-sm text-[#1A1614] placeholder:text-[#9C948C] transition-all duration-150 focus:border-[#B8421B] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#B8421B]/10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#6E6760]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9C948C]" />
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="h-10 w-full rounded-lg border border-[#E5E0D8] bg-[#FAF8F5]/60 py-2 pl-9 pr-10 text-sm text-[#1A1614] placeholder:text-[#9C948C] transition-all duration-150 focus:border-[#B8421B] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#B8421B]/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#8C837A] transition-colors hover:text-[#1A1614]"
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
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#B8421B] py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#9E3614] disabled:opacity-50"
            >
              {submitting ? "Creating account..." : "Create Account"}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#6E6760]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#B8421B] hover:underline"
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
