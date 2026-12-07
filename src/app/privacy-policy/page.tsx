export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-4 text-sm text-slate-700">
        <h1 className="text-2xl font-extrabold text-slate-900">Privacy Policy</h1>
        <p>VEYON AUTOMATION PVT LTD respects your organizational and personal data privacy.</p>
        <h2 className="text-base font-bold text-slate-900">1. Information We Collect</h2>
        <p>We collect contact names, corporate GSTINs, billing/shipping addresses, BOM/RFQ specifications, and order telemetry solely to fulfill industrial procurement, generate GST-compliant tax invoices, and provide technical support.</p>
        <h2 className="text-base font-bold text-slate-900">2. Data Security &amp; ERP Access</h2>
        <p>Session credentials are encrypted using industry-standard hashing and HMAC-signed HTTP-only cookies. ERP REST endpoints require scoped API keys with audit logging.</p>
      </div>
    </div>
  );
}
