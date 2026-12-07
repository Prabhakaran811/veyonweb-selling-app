"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/components/StoreProvider";
import { INDIAN_STATES, SELLER_STATE_CODE } from "@/lib/pricing";
import {
  Package,
  ClipboardList,
  FileText,
  Heart,
  LogOut,
  ShieldCheck,
  KeyRound,
  UserCog,
} from "lucide-react";

function AccountPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const { user, authLoading, refreshUser, showToast } = useStore();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [accountType, setAccountType] = useState<"B2C" | "B2B">("B2B");
  const [companyName, setCompanyName] = useState("");
  const [gstin, setGstin] = useState("");
  const [stateCode, setStateCode] = useState(SELLER_STATE_CODE);
  const [billingAddress, setBillingAddress] = useState("");
  const [loading, setLoading] = useState(false);

  // Profile update overrides (when signed in)
  const [profileForm, setProfileForm] = useState<{
    name?: string;
    phone?: string;
    companyName?: string;
    gstin?: string;
    stateCode?: string;
    billingAddress?: string;
  }>({});
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Login failed");
        return;
      }
      await refreshUser();
      showToast(`Welcome back, ${data.user.name}`);
      if (nextPath && nextPath.startsWith("/")) {
        router.push(nextPath);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          name,
          phone,
          accountType,
          companyName,
          gstin,
          stateCode,
          billingAddress,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Registration failed");
        return;
      }
      await refreshUser();
      showToast("Account created & signed in!");
      if (nextPath && nextPath.startsWith("/")) {
        router.push(nextPath);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshUser();
    showToast("Signed out");
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-slate-500">
        Loading account...
      </div>
    );
  }

  if (user) {
    const pName = profileForm.name ?? user.name;
    const pPhone = profileForm.phone ?? user.phone ?? "";
    const pCompany = profileForm.companyName ?? user.companyName ?? "";
    const pGstin = profileForm.gstin ?? user.gstin ?? "";
    const pState = profileForm.stateCode ?? user.stateCode ?? SELLER_STATE_CODE;
    const pAddress = profileForm.billingAddress ?? user.billingAddress ?? "";

    const saveProfile = async (e: React.FormEvent) => {
      e.preventDefault();
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: pName,
          phone: pPhone,
          companyName: pCompany,
          gstin: pGstin,
          stateCode: pState,
          billingAddress: pAddress,
          shippingAddress: pAddress,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to update profile");
        return;
      }
      await refreshUser();
      setProfileForm({});
      showToast("Profile & GST billing details saved");
    };

    const changePassword = async (e: React.FormEvent) => {
      e.preventDefault();
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to update password");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      showToast("Password changed successfully");
    };

    return (
      <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-800">
                {user.role}
              </span>
              {user.gstin && (
                <span className="font-mono text-xs font-semibold text-slate-600">
                  GSTIN: {user.gstin}
                </span>
              )}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900">{user.name}</h1>
            <p className="text-xs text-slate-500">
              {user.companyName ? `${user.companyName} • ` : ""}
              {user.email}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {(user.role === "ADMIN" || user.role === "WAREHOUSE") && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-amber-400"
              >
                <ShieldCheck className="h-4 w-4" /> Open Admin Portal
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/account/orders" className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-sky-500">
            <Package className="h-6 w-6 text-sky-700" />
            <h2 className="mt-3 text-sm font-extrabold text-slate-900">My Orders</h2>
            <p className="mt-1 text-xs text-slate-500">Order history &amp; dispatch status</p>
          </Link>
          <Link href="/account/quotations" className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-sky-500">
            <ClipboardList className="h-6 w-6 text-amber-600" />
            <h2 className="mt-3 text-sm font-extrabold text-slate-900">My Quotations</h2>
            <p className="mt-1 text-xs text-slate-500">RFQs &amp; BOM quote responses</p>
          </Link>
          <Link href="/account/invoices" className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-sky-500">
            <FileText className="h-6 w-6 text-emerald-700" />
            <h2 className="mt-3 text-sm font-extrabold text-slate-900">My GST Invoices</h2>
            <p className="mt-1 text-xs text-slate-500">HSN-wise CGST/SGST/IGST tax invoices</p>
          </Link>
          <Link href="/account/wishlist" className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-sky-500">
            <Heart className="h-6 w-6 text-rose-600" />
            <h2 className="mt-3 text-sm font-extrabold text-slate-900">Wishlist</h2>
            <p className="mt-1 text-xs text-slate-500">Saved industrial SKUs</p>
          </Link>
        </div>

        {/* Profile & Security Controls */}
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={saveProfile} className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <UserCog className="h-4 w-4 text-sky-700" /> Profile &amp; GST Billing Details
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                value={pName}
                onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Full Name *"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                value={pPhone}
                onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="Phone Number"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                value={pCompany}
                onChange={(e) => setProfileForm((f) => ({ ...f, companyName: e.target.value }))}
                placeholder="Company Name"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                value={pGstin}
                onChange={(e) => setProfileForm((f) => ({ ...f, gstin: e.target.value }))}
                placeholder="GSTIN"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
              />
            </div>
            <select
              value={pState}
              onChange={(e) => setProfileForm((f) => ({ ...f, stateCode: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            >
              {INDIAN_STATES.map((s) => (
                <option key={s.code} value={s.code}>{s.name}</option>
              ))}
            </select>
            <input
              value={pAddress}
              onChange={(e) => setProfileForm((f) => ({ ...f, billingAddress: e.target.value }))}
              placeholder="Billing / Delivery Address"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800">
              Save Billing Profile
            </button>
          </form>

          <form onSubmit={changePassword} className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3 h-fit">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-amber-600" /> Account Password
            </h2>
            <input
              required
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current Password *"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              required
              minLength={6}
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New Password (min 6 chars) *"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <button type="submit" className="w-full rounded-lg bg-amber-500 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400">
              Change Password
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex gap-2 border-b border-slate-200 pb-4 mb-5">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded-lg px-4 py-2 text-xs font-bold ${
              mode === "login" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
            }`}
          >
            Customer Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`rounded-lg px-4 py-2 text-xs font-bold ${
              mode === "register" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
            }`}
          >
            Create B2B / B2C Account
          </button>
        </div>

        {mode === "login" ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" />
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" />
            <button type="submit" disabled={loading} className="w-full rounded-lg bg-amber-500 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-400">
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3">
            <div className="flex gap-3 text-xs font-bold">
              <label className="flex items-center gap-1.5">
                <input type="radio" checked={accountType === "B2B"} onChange={() => setAccountType("B2B")} /> B2B Business (GSTIN)
              </label>
              <label className="flex items-center gap-1.5">
                <input type="radio" checked={accountType === "B2C"} onChange={() => setAccountType("B2C")} /> B2C Individual
              </label>
            </div>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name *" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email *" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input required minLength={6} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 chars) *" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone Number" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            {accountType === "B2B" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company Name" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="GSTIN" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
              </div>
            )}
            <select value={stateCode} onChange={(e) => setStateCode(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              {INDIAN_STATES.map((s) => (
                <option key={s.code} value={s.code}>{s.name}</option>
              ))}
            </select>
            <input value={billingAddress} onChange={(e) => setBillingAddress(e.target.value)} placeholder="Billing / Plant Address" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" disabled={loading} className="w-full rounded-lg bg-sky-700 py-2.5 text-sm font-extrabold text-white hover:bg-sky-600">
              {loading ? "Creating Account..." : "Register Account"}
            </button>
          </form>
        )}
      </div>

      {/* Customer Benefits & Help */}
      <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white h-fit space-y-4">
        <h2 className="text-sm font-extrabold text-amber-400">VEYON Customer Portal Benefits</h2>
        <p className="text-xs text-slate-300 leading-relaxed">
          Create a free B2B Business or B2C Engineer account to manage your industrial automation procurement in one place:
        </p>
        <ul className="space-y-2.5 text-xs text-slate-200">
          <li className="rounded-lg border border-slate-800 bg-slate-800/70 p-3">
            <div className="font-bold text-white">HSN-Compliant GST Invoices</div>
            <div className="text-slate-400 mt-0.5">Save your GSTIN and billing address for instant CGST/SGST or IGST tax credit invoices.</div>
          </li>
          <li className="rounded-lg border border-slate-800 bg-slate-800/70 p-3">
            <div className="font-bold text-white">Order &amp; Shipment Tracking</div>
            <div className="text-slate-400 mt-0.5">View order history, PO references, and live courier AWB tracking updates.</div>
          </li>
          <li className="rounded-lg border border-slate-800 bg-slate-800/70 p-3">
            <div className="font-bold text-white">Saved BOM Quotes &amp; Wishlist</div>
            <div className="text-slate-400 mt-0.5">Track RFQ responses, dealer/wholesale tier pricing, and frequently ordered parts.</div>
          </li>
        </ul>
        <div className="border-t border-slate-800 pt-3 flex flex-wrap gap-3 text-xs">
          <Link href="/track-order" className="font-bold text-amber-400 hover:underline">
            Track an Order →
          </Link>
          <Link href="/rfq" className="font-bold text-sky-400 hover:underline">
            Request Bulk Quote →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Loading account...</div>}>
      <AccountPageInner />
    </Suspense>
  );
}
