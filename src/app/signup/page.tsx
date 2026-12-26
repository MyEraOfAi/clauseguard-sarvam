"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock, Mail, ShieldCheck, User } from "lucide-react";
import { TopControls } from "@/components/TopControls";
import { SUPPORTED_LANGUAGES, type LocaleCode } from "@/lib/i18n/languages";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [preferredLang, setPreferredLang] = useState<LocaleCode>("en");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent) {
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
    const { data, error: signErr } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, preferred_lang: preferredLang },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    });
    if (signErr) {
      setLoading(false);
      setError(signErr.message);
      return;
    }
    if (data.user) {
      await supabase.from("profiles").upsert(
        {
          id: data.user.id,
          full_name: fullName || email.split("@")[0],
          preferred_lang: preferredLang === "te" ? "te" : "en",
        },
        { onConflict: "id" }
      );
    }
    setLoading(false);
    if (data.session) {
      router.push("/dashboard");
    } else {
      setMessage("Account created! Check your email to confirm, then sign in.");
    }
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
        <div className="w-full max-w-md rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-1)] p-6 sm:p-8 shadow-[var(--shadow-subtle)]">
          <h1 className="font-display text-xl font-semibold">
            Create your ClauseGuard account
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Store private plot audits, regional voice summaries, and SHA-256
            certificates.
          </p>

          <form onSubmit={handleSignup} className="mt-5 space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Full Name
              </label>
              <div className="relative mt-1.5">
                <User
                  className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--text-muted)]"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Kiran Kumar"
                  className="h-11 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-9 pr-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-seal)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Preferred Summary Language
              </label>
              <select
                value={preferredLang}
                onChange={(e) => setPreferredLang(e.target.value as LocaleCode)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-seal)] focus:outline-none"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.englishName})
                  </option>
                ))}
              </select>
            </div>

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
                  className="h-11 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-9 pr-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-seal)] focus:outline-none"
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
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-9 pr-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-seal)] focus:outline-none"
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

            <button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-lg bg-[var(--text-primary)] px-4 text-xs font-semibold text-[var(--bg-canvas)] hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Creating..." : "Create Account"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[var(--text-muted)]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-[var(--accent-seal)] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
