"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock, Mail, ShieldAlert, ShieldCheck } from "lucide-react";
import { TopControls } from "@/components/TopControls";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function ensureProfile() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("profiles").upsert(
        {
          id: user.id,
          full_name:
            (user.user_metadata?.full_name as string | undefined) ??
            user.email?.split("@")[0] ??
            "Buyer",
          preferred_lang: "en",
        },
        { onConflict: "id" }
      );
    }
  }

  async function handleEmailSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }
    setLoading(true);
    const { error: authErr } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (authErr) {
      setLoading(false);
      setError(authErr.message);
      return;
    }
    await ensureProfile();
    setLoading(false);
    router.push("/dashboard");
  }

  async function handleMagicLink() {
    setError(null);
    setMessage(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }
    if (!email) {
      setError("Enter your email first to receive a magic link.");
      return;
    }
    setLoading(true);
    const { error: otpErr } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
    });
    setLoading(false);
    if (otpErr) {
      setError(otpErr.message);
      return;
    }
    setMessage("Magic link sent! Check your inbox.");
  }

  async function handleGoogleOAuth() {
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-1)] text-[var(--accent-seal)]">
            <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
          </div>
          <span className="font-display text-sm font-semibold">ClauseGuard</span>
        </Link>
        <TopControls />
      </div>

      <div className="flex flex-1 items-center justify-center p-4">
        <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-1)] shadow-[var(--shadow-subtle)] md:grid-cols-12">
          <div className="flex flex-col justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-6 sm:p-8 md:col-span-5 md:border-b-0 md:border-r">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-seal)]">
                Case Study · Vizag / Bhogapuram
              </p>
              <h1 className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em]">
                Audit every spoken promise before token advance.
              </h1>
              <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                Real estate buyers lose lakhs to hidden development charges and
                16% layout area deductions buried in English Agreements of Sale.
              </p>

              <div className="mt-6 rounded-lg border border-[var(--accent-trap)]/30 bg-[var(--accent-trap-tint)] p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-trap)]">
                  <ShieldAlert className="h-4 w-4" strokeWidth={1.5} />
                  <span>₹2,50,000 Fee Flagged</span>
                </div>
                <p className="mt-1.5 font-mono text-[11px] tabular-nums text-[var(--text-primary)]">
                  Clause 4.5 contradicted verbal &ldquo;all-inclusive&rdquo;
                  broker call at 00:57.
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-2 font-mono text-[10px] text-[var(--text-muted)]">
              <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-2 py-1">
                Supabase RLS
              </span>
              <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-2 py-1">
                SHA-256 Sealed
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8 md:col-span-7">
            <h2 className="font-display text-lg font-semibold">
              Sign in to workspace
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Access private contract storage, regional audio summaries, and
              saved audits.
            </p>

            <form onSubmit={handleEmailSignIn} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Email
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--text-muted)]"
                    strokeWidth={1.5}
                  />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="buyer@example.com"
                    className="h-11 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-seal)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock
                    className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--text-muted)]"
                    strokeWidth={1.5}
                  />
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-11 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-seal)] focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-lg border border-[var(--accent-trap)]/30 bg-[var(--accent-trap-tint)] px-3 py-2 text-xs text-[var(--accent-trap)]">
                  {error}
                </p>
              )}
              {message && (
                <p className="rounded-lg border border-[var(--accent-safe)]/30 bg-[var(--accent-safe-tint)] px-3 py-2 text-xs text-[var(--accent-safe)]">
                  {message}
                </p>
              )}

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="h-11 flex-1 rounded-lg bg-[var(--text-primary)] px-4 text-xs font-semibold text-[var(--bg-canvas)] hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {loading ? "Signing in..." : "Sign In"}
                </button>
                <button
                  type="button"
                  onClick={handleMagicLink}
                  disabled={loading}
                  className="h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-2)] px-4 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                >
                  Magic Link
                </button>
              </div>
            </form>

            <button
              type="button"
              onClick={handleGoogleOAuth}
              className="mt-3 h-11 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            >
              Continue with Google
            </button>

            <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
              New to ClauseGuard?{" "}
              <Link
                href="/signup"
                className="font-medium text-[var(--accent-seal)] hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
