import Link from "next/link";
import { MapPin, Phone, Mail, Clock, FileText } from "lucide-react";
import { SELLER_ADDRESS, SELLER_GSTIN, SELLER_NAME } from "@/lib/pricing";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Contact {SELLER_NAME}</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-sm">
          <h2 className="text-base font-extrabold text-slate-900">Coimbatore Head Office &amp; Central Hub</h2>
          <div className="flex items-start gap-2.5 text-slate-600">
            <MapPin className="h-4 w-4 text-sky-700 mt-0.5 shrink-0" />
            <span>{SELLER_ADDRESS}, Tamil Nadu, India</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-600">
            <FileText className="h-4 w-4 text-sky-700 shrink-0" />
            <span className="font-mono text-xs font-semibold">GSTIN: {SELLER_GSTIN}</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-600">
            <Phone className="h-4 w-4 text-sky-700 shrink-0" />
            <span>+91-20-6677-1000 / +91-98200-11223</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-600">
            <Mail className="h-4 w-4 text-sky-700 shrink-0" />
            <span>sales@veyonautomation.com</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-600">
            <Clock className="h-4 w-4 text-sky-700 shrink-0" />
            <span>Mon – Sat: 9:00 AM – 6:30 PM IST</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-sm">
          <h2 className="text-base font-extrabold text-slate-900">Bengaluru South Fulfillment Hub</h2>
          <div className="flex items-start gap-2.5 text-slate-600">
            <MapPin className="h-4 w-4 text-sky-700 mt-0.5 shrink-0" />
            <span>Plot 19, Bommasandra Industrial Area, Bengaluru 560099, Karnataka</span>
          </div>
          <p className="text-xs text-slate-500">
            For bulk BOM pricing, dealer onboarding, or technical support, submit an online request for fastest response:
          </p>
          <div className="flex gap-3 pt-2">
            <Link href="/rfq" className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950">Submit RFQ</Link>
            <Link href="/support" className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white">Engineering Support</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
