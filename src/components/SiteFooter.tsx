import Link from "next/link";
import { SELLER_ADDRESS, SELLER_GSTIN, SELLER_NAME } from "@/lib/pricing";

export function SiteFooter() {
  return (
    <footer className="no-print mt-auto border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="inline-block rounded-lg bg-white px-3 py-1.5 shadow-sm">
            <img
              src="/veyon-logo.png"
              alt={SELLER_NAME}
              className="h-8 w-auto object-contain"
            />
          </Link>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            {SELLER_NAME} — Independent B2B &amp; B2C industrial automation, electrical
            switchgear, instrumentation, and IIoT material procurement platform.
          </p>
          <p className="mt-3 font-mono text-xs text-slate-400 leading-relaxed">
            GSTIN: {SELLER_GSTIN}
            <br />
            {SELLER_ADDRESS}
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Procurement Tools</h3>
          <ul className="mt-3 space-y-2 text-xs">
            <li><Link href="/products" className="hover:text-amber-400">All Products Catalog</Link></li>
            <li><Link href="/categories" className="hover:text-amber-400">Product Categories</Link></li>
            <li><Link href="/brands" className="hover:text-amber-400">Shop by Brand</Link></li>
            <li><Link href="/compare" className="hover:text-amber-400">Product Comparison</Link></li>
            <li><Link href="/bulk-order" className="hover:text-amber-400">Bulk Order Matrix</Link></li>
            <li><Link href="/bom-upload" className="hover:text-amber-400">BOM Upload & Auto-Match</Link></li>
            <li><Link href="/rfq" className="hover:text-amber-400">Request for Quotation (RFQ)</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Customer &amp; Portal</h3>
          <ul className="mt-3 space-y-2 text-xs">
            <li><Link href="/account" className="hover:text-amber-400">Customer Account</Link></li>
            <li><Link href="/account/orders" className="hover:text-amber-400">My Orders</Link></li>
            <li><Link href="/account/quotations" className="hover:text-amber-400">My Quotations</Link></li>
            <li><Link href="/account/invoices" className="hover:text-amber-400">My GST Invoices</Link></li>
            <li><Link href="/account/wishlist" className="hover:text-amber-400">Saved Wishlist</Link></li>
            <li><Link href="/track-order" className="hover:text-amber-400">Order &amp; Shipment Tracking</Link></li>
            <li><Link href="/support" className="hover:text-amber-400">Technical Support</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Company &amp; Policies</h3>
          <ul className="mt-3 space-y-2 text-xs">
            <li><Link href="/about" className="hover:text-amber-400">About VEYON</Link></li>
            <li><Link href="/contact" className="hover:text-amber-400">Contact Us</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-amber-400">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-amber-400">Terms &amp; Conditions</Link></li>
            <li><Link href="/shipping-policy" className="hover:text-amber-400">Shipping Policy</Link></li>
            <li><Link href="/return-warranty-policy" className="hover:text-amber-400">Return &amp; Warranty Policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 bg-slate-950/90 py-4 px-4 text-center text-[11px] text-slate-500">
        © {new Date().getFullYear()} VEYON AUTOMATION. Third-party trademarks belong to their respective manufacturers; OEM authorization is only stated where explicitly verified.{" "}
        <Link href="/admin/login" className="ml-2 text-slate-600 hover:text-slate-400 underline">
          Staff Login
        </Link>
      </div>
    </footer>
  );
}
