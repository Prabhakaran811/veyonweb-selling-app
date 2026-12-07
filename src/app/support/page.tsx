"use client";

import React, { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { Headphones, CheckCircle2 } from "lucide-react";

export default function SupportPage() {
  const { user, showToast } = useStore();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [companyName, setCompanyName] = useState(user?.companyName || "");
  const [topic, setTopic] = useState("PLC / HMI Sizing & Programming");
  const [relatedSku, setRelatedSku] = useState("");
  const [message, setMessage] = useState("");
  const [ticketNo, setTicketNo] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, companyName, topic, relatedSku, message }),
    });
    const data = await res.json();
    if (res.ok) {
      setTicketNo(data.ticket.ticketNumber);
      showToast(`Ticket ${data.ticket.ticketNumber} created`);
    } else {
      showToast(data.error || "Failed to submit ticket");
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Headphones className="h-6 w-6 text-sky-700" /> Technical Engineering Support
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Get application engineering guidance on PLC I/O sizing, VFD parameter setup, Modbus/PROFINET wiring, and OEM cross-references.
        </p>
      </div>

      {ticketNo ? (
        <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-3 text-lg font-extrabold text-slate-900">Support Ticket Logged: {ticketNo}</h2>
          <p className="mt-1 text-xs text-slate-600">Our automation engineering team will reply to {email} within 4 business hours.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name *" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email *" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company / Plant" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <select value={topic} onChange={(e) => setTopic(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option>PLC / HMI Sizing &amp; Programming</option>
              <option>VFD / Servo Motor Selection</option>
              <option>Sensor &amp; Instrumentation Compatibility</option>
              <option>IIoT / Modbus / MQTT Gateway Setup</option>
              <option>Warranty / RMA Claim</option>
            </select>
            <input value={relatedSku} onChange={(e) => setRelatedSku(e.target.value)} placeholder="Related MPN or SKU (Optional)" className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm" />
          </div>
          <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe your application, motor rating, supply voltage, or error code..." className="w-full rounded-lg border border-slate-300 p-3 text-sm" />
          <button type="submit" className="rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-slate-800">
            Submit Technical Ticket
          </button>
        </form>
      )}
    </div>
  );
}
