import { SELLER_ADDRESS } from "@/lib/pricing";

export default function ShippingPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-4 text-sm text-slate-700">
        <h1 className="text-2xl font-extrabold text-slate-900">Shipping Policy</h1>
        <p>Ready-stock orders confirmed before 3:00 PM IST from our Coimbatore Central Hub ({SELLER_ADDRESS}) or Bengaluru hub are dispatched the same business day via BlueDart, Delhivery Surface Heavy, or SafeExpress.</p>
        <p>Orders totaling ₹15,000 or more (excl. GST) qualify for complimentary standard ground shipping across India. Static-sensitive PLCs, HMIs, and PCBs ship in ESD-shielded packaging.</p>
      </div>
    </div>
  );
}
