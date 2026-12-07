import type { Metadata } from "next";
import { LegalPageShell } from "@/components/legal/LegalPageShell";
import { DeleteAccountForm } from "@/components/legal/DeleteAccountForm";
import { APP_CONFIG } from "@backend/index";

export const metadata: Metadata = {
  title: "Account & Data Deletion | Vedika Divine",
  description:
    "Request permanent deletion of your Vedika Divine app (com.vedikadivine.app) and website account and personal data.",
};

export default function DeleteAccountPage() {
  return (
    <LegalPageShell
      badge="Google Play Data Safety"
      title="Account & Data Deletion"
      subtitle="Submit a request to permanently delete your Vedika Divine account (Android/iOS app com.vedikadivine.app and www.vedikadivine.com) and associated personal data."
      lastUpdated="December 7, 2026"
      canonicalPath="/delete-account"
    >
      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          How Account & Data Deletion Works
        </h2>
        <p>
          Users of <strong>Vedika Divine</strong> (package{" "}
          <span className="font-mono text-xs bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
            com.vedikadivine.app
          </span>{" "}
          and website <span className="font-semibold">{APP_CONFIG.WEBSITE}</span>) can request permanent deletion of their account at any time without needing to reinstall the mobile application.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-2">
          <h3 className="font-serif font-bold text-sm text-rose-950">
            Data Permanently Deleted
          </h3>
          <ul className="list-disc list-inside text-xs text-rose-900 space-y-1">
            <li>Firebase Authentication login account &amp; credentials</li>
            <li>Account profile (name, email, phone number)</li>
            <li>All saved delivery addresses</li>
            <li>Saved shopping cart items and wishlist items</li>
          </ul>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
          <h3 className="font-serif font-bold text-sm text-amber-950">
            Statutory Retention & Timeline
          </h3>
          <ul className="list-disc list-inside text-xs text-amber-900 space-y-1">
            <li>Processed and completed within <strong>7 business days</strong></li>
            <li>Completed tax invoices / GST &amp; payment audit records may be retained strictly as mandated by Indian commercial law</li>
            <li>No marketing or promotional emails are sent after deletion</li>
          </ul>
        </div>
      </section>

      <DeleteAccountForm />
    </LegalPageShell>
  );
}
