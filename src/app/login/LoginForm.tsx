"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not sign in");
        return;
      }
      // Only same-origin paths, so a crafted ?next= cannot bounce the owner
      // off to another site after a successful login.
      const next = params.get("next");
      router.replace(next && next.startsWith("/") ? next : "/admin");
    } catch {
      setError("Network error — is the server running?");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="w-full max-w-sm rounded-xl border border-line bg-white p-8 shadow-sm"
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-wine">
        Sonia Zari
      </p>
      <h1 className="mt-2 text-2xl font-semibold text-ink">Admin</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Sign in to manage the storefront.
      </p>

      <label htmlFor="password" className="mt-7 block text-sm font-medium text-ink">
        Password
      </label>
      <input
        id="password"
        type="password"
        autoComplete="current-password"
        autoFocus
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mt-1.5 w-full rounded-lg border border-line px-3 py-2.5 text-ink outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
      />

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy || password.length === 0}
        className="mt-6 w-full rounded-lg bg-wine px-4 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-wine-deep disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
