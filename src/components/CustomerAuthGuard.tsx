"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "./StoreProvider";
import { Lock, UserCheck } from "lucide-react";

export function CustomerAuthGuard({
  title = "Customer Sign-In Required",
  description = "Sign in with your VEYON customer or B2B account to access this page.",
  children,
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
}) {
  const { user, authLoading, refreshUser, showToast } = useStore();
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-slate-500">
        Verifying customer session...
      </div>
    );
  }

  if (!user) {
    const handleSignIn = async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setSubmitting(true);
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Invalid email or password");
          return;
        }
        await refreshUser();
        showToast(`Welcome back, ${data.user.name}`);
      } catch {
        setError("Network error while signing in");
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-5">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-sky-50 text-sky-700">
              <UserCheck className="h-5 w-5" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">{title}</h1>
            <p className="text-xs text-slate-500">{description}</p>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSignIn} className="space-y-3">
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Customer / B2B Email"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            />
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-400"
            >
              <Lock className="h-4 w-4" />
              {submitting ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <div className="border-t border-slate-100 pt-3 text-center text-xs text-slate-600">
            New to VEYON?{" "}
            <Link
              href={`/account?next=${encodeURIComponent(pathname || "/account")}`}
              className="font-bold text-sky-700 hover:underline"
            >
              Create B2B / B2C Account →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
