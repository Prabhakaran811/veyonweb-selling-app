"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { AdminLoginCard } from "@/components/admin/AdminLoginCard";
import { AdminCredentialsTab } from "@/components/admin/AdminCredentialsTab";

export default function AdminCredentialsPage() {
  const { user, authLoading, showToast } = useStore();
  const isAdmin = Boolean(user && (user.role === "ADMIN" || user.role === "WAREHOUSE"));

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 text-center text-sm text-slate-500">
        Checking admin authorization...
      </div>
    );
  }

  if (!isAdmin) {
    return <AdminLoginCard />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-700">VEYON Security &amp; Access</span>
          <h1 className="text-2xl font-extrabold text-slate-900">Admin Credentials &amp; User Management</h1>
        </div>
        <Link href="/admin" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50">
          ← Back to Admin Console
        </Link>
      </div>
      <AdminCredentialsTab onToast={showToast} />
    </div>
  );
}
