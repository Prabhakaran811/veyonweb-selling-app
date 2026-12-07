"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { ShieldCheck, Eye, EyeOff, Lock } from "lucide-react";

export function AdminLoginCard({ onSuccess }: { onSuccess?: () => void }) {
  const { user, refreshUser, showToast } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid admin credentials");
        return;
      }
      await refreshUser();
      showToast(`Signed in as ${data.user.name} (${data.user.role})`);
      onSuccess?.();
    } catch {
      setError("Network error while signing in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-5">
        <div className="text-center space-y-2">
          <img
            src="/veyon-logo.png"
            alt="VEYON Automation"
            className="mx-auto h-10 w-auto object-contain"
          />
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-bold text-amber-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Admin &amp; Warehouse Authentication
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">VEYON Admin Credential Login</h1>
          <p className="text-xs text-slate-500">
            Enter your authorized <span className="font-mono font-semibold">ADMIN</span> or{" "}
            <span className="font-mono font-semibold">WAREHOUSE</span> credentials to access the ERP console.
          </p>
        </div>

        {user && user.role !== "ADMIN" && user.role !== "WAREHOUSE" && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            Currently signed in as customer <strong className="font-mono">{user.email}</strong> ({user.role}).
            Enter administrator credentials below to switch, or{" "}
            <Link href="/account" className="font-bold underline">
              return to Customer Account
            </Link>
            .
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Admin Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@veyonautomation.com"
              autoComplete="username"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-sky-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <input
                required
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                autoComplete="current-password"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 pr-10 text-sm focus:border-sky-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-bold text-amber-400 hover:bg-slate-800 disabled:bg-slate-400"
          >
            <Lock className="h-4 w-4" />
            {loading ? "Verifying Credentials..." : "Sign In to Admin Console"}
          </button>
        </form>

        <div className="border-t border-slate-100 pt-3 text-center text-xs text-slate-500">
          Looking for customer orders or B2B portal?{" "}
          <Link href="/account" className="font-bold text-sky-700 hover:underline">
            Customer Sign In →
          </Link>
        </div>
      </div>
    </div>
  );
}
