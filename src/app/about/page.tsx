import Link from "next/link";
import { SELLER_ADDRESS, SELLER_GSTIN, SELLER_NAME } from "@/lib/pricing";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <img src="/veyon-logo.png" alt={SELLER_NAME} className="h-10 w-auto object-contain" />
          <span className="rounded bg-amber-100 px-2.5 py-1 font-mono text-xs font-bold text-amber-900">
            GSTIN: {SELLER_GSTIN}
          </span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">About VEYON Industrial Store</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          VEYON Industrial Store is an independent B2B and B2C industrial automation e-commerce and
          material management platform engineered for OEM machine builders, electrical panel
          manufacturers, system integrators, and factory maintenance teams across India.
        </p>
        <p className="text-sm text-slate-600 leading-relaxed">
          Headquartered at {SELLER_ADDRESS}, with regional fulfillment across South and West India,
          VEYON supplies proprietary VEYON automation hardware alongside multi-brand industrial PLCs,
          VFDs, HMIs, switchgear, sensors, and IIoT edge gateways. Third-party manufacturer
          trademarks are used strictly for product identification; VEYON never claims authorized
          distributorship unless explicitly verified.
        </p>
        <div className="grid gap-4 sm:grid-cols-3 pt-4">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <div className="text-lg font-extrabold text-slate-900">Same-Day Dispatch</div>
            <p className="text-xs text-slate-600 mt-1">Ready-stock orders confirmed before 3:00 PM IST ship the same business day.</p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <div className="text-lg font-extrabold text-slate-900">GST &amp; HSN Precision</div>
            <p className="text-xs text-slate-600 mt-1">100% HSN-tagged invoicing with automated CGST/SGST and IGST tax credit compliance.</p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <div className="text-lg font-extrabold text-slate-900">Engineering Support</div>
            <p className="text-xs text-slate-600 mt-1">Datasheets, CAD files, and direct sizing guidance from automation engineers.</p>
          </div>
        </div>
        <div className="pt-4">
          <Link href="/products" className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-bold text-white">
            Explore Catalog →
          </Link>
        </div>
      </div>
    </div>
  );
}
