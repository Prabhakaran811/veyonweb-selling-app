"use client";

import React, { useEffect, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { formatINR } from "@/lib/pricing";
import { KeyRound, UserPlus, ShieldCheck, CheckCircle2 } from "lucide-react";

interface ManagedUser {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: string;
  companyName: string | null;
  gstin: string | null;
  creditLimit: number;
  isVerifiedB2b: boolean;
  createdAt: string;
  _count: { orders: number; quotations: number };
}

export function AdminCredentialsTab({ onToast }: { onToast: (m: string) => void }) {
  const { user, refreshUser } = useStore();
  const [users, setUsers] = useState<ManagedUser[]>([]);

  // Own credential update state
  const [profileName, setProfileName] = useState(user?.name || "");
  const [profileEmail, setProfileEmail] = useState(user?.email || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // New user credential form
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newRole, setNewRole] = useState("WAREHOUSE");
  const [newCompany, setNewCompany] = useState("");
  const [newGstin, setNewGstin] = useState("");
  const [resetInputs, setResetInputs] = useState<Record<string, string>>({});

  const loadUsers = async () => {
    const res = await fetch("/api/admin/users");
    if (res.ok) {
      const data = await res.json();
      setUsers(data.users || []);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/users")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) setUsers(data.users || []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const updateOwnProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: profileName, email: profileEmail }),
    });
    const data = await res.json();
    if (!res.ok) {
      onToast(data.error || "Failed to update admin profile");
      return;
    }
    await refreshUser();
    onToast("Admin profile credentials updated");
    loadUsers();
  };

  const changeOwnPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      onToast("New passwords do not match");
      return;
    }
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      onToast(data.error || "Password update failed");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    onToast("Admin password changed successfully");
  };

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        email: newEmail,
        password: newUserPassword,
        role: newRole,
        companyName: newCompany,
        gstin: newGstin,
        isVerifiedB2b: newRole === "DEALER" || newRole === "WHOLESALE" || newRole === "ADMIN",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onToast(data.error || "Failed to create credential");
      return;
    }
    onToast(`Created ${data.user.role} credential for ${data.user.email}`);
    setNewName("");
    setNewEmail("");
    setNewUserPassword("");
    setNewCompany("");
    setNewGstin("");
    loadUsers();
  };

  const updateUser = async (id: string, payload: Record<string, unknown>, msg: string) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    const data = await res.json();
    if (!res.ok) {
      onToast(data.error || "Update failed");
      return;
    }
    onToast(msg);
    loadUsers();
  };

  const isSuperAdmin = user?.role === "ADMIN";

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Own Profile & Email */}
        <form onSubmit={updateOwnProfile} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-sky-700" /> My Admin Identity
          </div>
          <p className="text-xs text-slate-500">
            Signed in as <span className="font-mono font-bold text-slate-700">{user?.email}</span> ({user?.role})
          </p>
          <div className="space-y-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Display Name</label>
              <input
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Login Email</label>
              <input
                required
                type="email"
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
              />
            </div>
          </div>
          <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800">
            Update Admin Identity
          </button>
        </form>

        {/* Change Admin Password */}
        <form onSubmit={changeOwnPassword} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <KeyRound className="h-4 w-4 text-amber-600" /> Change Admin Password
          </div>
          <div className="space-y-2.5">
            <input
              required
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current Password *"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                required
                minLength={6}
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Password (min 6 chars) *"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                required
                minLength={6}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm New Password *"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <button type="submit" className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400">
            Update Password
          </button>
        </form>
      </div>

      {/* Create Staff or Customer Credential (ADMIN only) */}
      {isSuperAdmin && (
        <form onSubmit={createUser} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <UserPlus className="h-4 w-4 text-sky-700" /> Create Admin / Warehouse / B2B Credential
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <input required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Full Name *" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            <input required type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="Login Email *" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono" />
            <input required minLength={6} type="password" value={newUserPassword} onChange={(e) => setNewUserPassword(e.target.value)} placeholder="Initial Password (min 6) *" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            <select value={newRole} onChange={(e) => setNewRole(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold">
              <option value="ADMIN">ADMIN (Full ERP &amp; Credentials)</option>
              <option value="WAREHOUSE">WAREHOUSE (Inventory &amp; Dispatch)</option>
              <option value="DEALER">DEALER (B2B Dealer Tier)</option>
              <option value="WHOLESALE">WHOLESALE (B2B Wholesale Tier)</option>
              <option value="CUSTOMER_B2B">CUSTOMER_B2B</option>
              <option value="CUSTOMER_B2C">CUSTOMER_B2C</option>
            </select>
            <input value={newCompany} onChange={(e) => setNewCompany(e.target.value)} placeholder="Company Name (Optional)" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            <input value={newGstin} onChange={(e) => setNewGstin(e.target.value)} placeholder="GSTIN (Optional)" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono" />
          </div>
          <button type="submit" className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-bold text-white hover:bg-sky-600">
            Create Credential
          </button>
        </form>
      )}

      {/* User Directory & Access Control */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
        <h3 className="text-sm font-extrabold text-slate-900 mb-3">
          Staff &amp; Customer Credentials ({users.length} accounts)
        </h3>
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-2.5">User / Email</th>
              <th className="p-2.5">Role</th>
              <th className="p-2.5">Company / GSTIN</th>
              <th className="p-2.5">B2B Verified</th>
              <th className="p-2.5">Credit Limit</th>
              <th className="p-2.5">Orders / RFQs</th>
              {isSuperAdmin && <th className="p-2.5">Reset Password</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-2.5">
                  <div className="font-bold text-slate-900">{u.name}</div>
                  <div className="font-mono text-[11px] text-slate-500">{u.email}</div>
                </td>
                <td className="p-2.5">
                  {isSuperAdmin ? (
                    <select
                      value={u.role}
                      onChange={(e) =>
                        updateUser(u.id, { role: e.target.value }, `Updated ${u.email} role to ${e.target.value}`)
                      }
                      className="rounded border border-slate-300 px-2 py-1 text-xs font-semibold"
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="WAREHOUSE">WAREHOUSE</option>
                      <option value="DEALER">DEALER</option>
                      <option value="WHOLESALE">WHOLESALE</option>
                      <option value="CUSTOMER_B2B">CUSTOMER_B2B</option>
                      <option value="CUSTOMER_B2C">CUSTOMER_B2C</option>
                    </select>
                  ) : (
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-bold">{u.role}</span>
                  )}
                </td>
                <td className="p-2.5">
                  <div>{u.companyName || "—"}</div>
                  {u.gstin && <div className="font-mono text-[11px] text-slate-500">{u.gstin}</div>}
                </td>
                <td className="p-2.5">
                  {isSuperAdmin ? (
                    <button
                      type="button"
                      onClick={() =>
                        updateUser(
                          u.id,
                          { isVerifiedB2b: !u.isVerifiedB2b },
                          `${u.email} B2B status updated`
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-bold ${
                        u.isVerifiedB2b
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {u.isVerifiedB2b && <CheckCircle2 className="h-3 w-3" />}
                      {u.isVerifiedB2b ? "Verified" : "Unverified"}
                    </button>
                  ) : (
                    <span>{u.isVerifiedB2b ? "Verified" : "No"}</span>
                  )}
                </td>
                <td className="p-2.5 tabular-nums font-semibold">{formatINR(u.creditLimit)}</td>
                <td className="p-2.5 tabular-nums">
                  {u._count.orders} / {u._count.quotations}
                </td>
                {isSuperAdmin && (
                  <td className="p-2.5">
                    <div className="flex gap-1.5">
                      <input
                        type="password"
                        value={resetInputs[u.id] || ""}
                        onChange={(e) =>
                          setResetInputs((prev) => ({ ...prev, [u.id]: e.target.value }))
                        }
                        placeholder="New pwd"
                        className="w-24 rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const pwd = resetInputs[u.id] || "";
                          if (pwd.length < 6) {
                            onToast("Password must be at least 6 characters");
                            return;
                          }
                          updateUser(u.id, { newPassword: pwd }, `Password reset for ${u.email}`);
                          setResetInputs((prev) => ({ ...prev, [u.id]: "" }));
                        }}
                        className="rounded bg-slate-900 px-2.5 py-1 font-bold text-white"
                      >
                        Set
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
