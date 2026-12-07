import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageShell } from "@/components/legal/LegalPageShell";
import { APP_CONFIG } from "@backend/index";

export const metadata: Metadata = {
  title: "Privacy Policy | Vedika Divine",
  description:
    "Official Privacy Policy for Vedika Divine website (www.vedikadivine.com) and Android/iOS mobile app (com.vedikadivine.app), operated by M/S RMPG VEDIKA DIVINE HOME INDUSTRIES.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      badge="Google Play & Web Compliance"
      title="Privacy Policy"
      subtitle="How Vedika Divine (M/S RMPG VEDIKA DIVINE HOME INDUSTRIES) collects, uses, protects, and deletes personal data across www.vedikadivine.com and our mobile application (com.vedikadivine.app)."
      lastUpdated="December 7, 2026"
      canonicalPath="/privacy-policy"
    >
      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          1. Overview & Data Controller
        </h2>
        <p>
          This Privacy Policy describes how <strong>{APP_CONFIG.COMPANY_LEGAL_NAME}</strong>{" "}
          (&ldquo;<strong>Vedika Divine</strong>&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) collects, processes, stores, and protects personal information when you use our mobile application (<strong>Vedika Divine</strong>, Android package ID{" "}
          <span className="font-mono text-xs bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
            com.vedikadivine.app
          </span>
          ) or visit our website (
          <a href={`https://${APP_CONFIG.WEBSITE}`} className="text-amber-800 font-semibold underline">
            https://{APP_CONFIG.WEBSITE}
          </a>
          ).
        </p>
        <p>
          By creating an account, browsing products, or placing an order through the Vedika Divine app or website, you agree to the practices described in this Privacy Policy.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          2. Information We Collect
        </h2>
        <p>We collect only the personal information necessary to operate your account, fulfill orders, and provide delivery tracking:</p>
        <ul className="list-disc list-inside space-y-1.5 pl-1">
          <li>
            <strong>Account & Identity Information:</strong> Full name, email address, phone number, user role (customer or wholesale dealer partner), and encrypted authentication identifiers managed through Google Firebase Authentication.
          </li>
          <li>
            <strong>Delivery Address Information:</strong> Recipient full name, contact mobile number, street/house address, landmark, city, state, and 6-digit PIN code. When signed in, your delivery addresses may be saved to your account for faster checkout on future orders.
          </li>
          <li>
            <strong>Order, Cart & Wishlist Data:</strong> Items added to your shopping bag or wishlist, order numbers (<span className="font-mono">VD-...</span>), order totals, shipping fee, order status history, and courier consignment tracking references.
          </li>
          <li>
            <strong>Payment Information:</strong> Payment mode (<span className="font-semibold">UPI / Online Payment</span> or <span className="font-semibold">Cash on Delivery</span>), payment status, and Razorpay Order/Payment reference IDs. <strong>We do not collect, see, or store your debit/credit card numbers, CVV, bank credentials, or UPI PINs</strong> — all online payments are processed directly by Razorpay on encrypted, PCI-DSS compliant servers.
          </li>
          <li>
            <strong>Wholesale / B2B Dealer & Support Inquiries:</strong> Business name, GST number (if provided), territory/city, retail shop delivery addresses booked by approved distributors, and inquiry details you voluntarily submit.
          </li>
          <li>
            <strong>Local App Storage:</strong> Local device storage (<span className="font-mono">AsyncStorage</span> / browser <span className="font-mono">localStorage</span>) to preserve your login session, shopping cart, and saved profile cache cleanly across sessions.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          3. How We Use Collected Information
        </h2>
        <ul className="list-disc list-inside space-y-1.5 pl-1">
          <li>Create and authenticate your customer or wholesale dealer account safely.</li>
          <li>Process, verify, package, and deliver pooja samagri, diyas, candles, and bulk orders across India.</li>
          <li>Pre-fill saved delivery addresses so returning signed-in users do not have to re-enter them on every purchase.</li>
          <li>Provide live consignment tracking updates, courier AWB numbers, invoices, and order status notifications.</li>
          <li>Respond to customer support, order cancellation, replacement, or wholesale business requests via email, phone, or WhatsApp.</li>
          <li>Prevent unauthorized checkout tampering, payment fraud, or abuse through server-side price and payment signature verification.</li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          4. Data Sharing & Third-Party Service Providers
        </h2>
        <p>
          <strong>We never sell, rent, or trade your personal data</strong> to third-party advertisers or data brokers. We share limited necessary details only with trusted infrastructure and fulfillment partners:
        </p>
        <ul className="list-disc list-inside space-y-1.5 pl-1">
          <li>
            <strong>Google Firebase (Authentication & Cloud Firestore):</strong> For secure user login, account management, saved addresses, and order records.
          </li>
          <li>
            <strong>Razorpay Software Private Limited:</strong> For processing online payments via UPI, Cards, NetBanking, and Wallets.
          </li>
          <li>
            <strong>Courier & Logistics Partners:</strong> Recipient name, delivery phone number, and shipping address strictly for delivering your shipment and generating AWB tracking updates.
          </li>
          <li>
            <strong>Legal Compliance:</strong> Governmental or tax authorities if strictly required under applicable Indian law or valid legal process.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          5. Data Security & Encryption
        </h2>
        <p>
          All communications between the Vedika Divine app/website and our servers are encrypted in transit using industry-standard <strong>HTTPS/TLS</strong>. Firestore security rules restrict order, cart, wishlist, and saved address access strictly to the authenticated account owner and authorized store administrators.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          6. Data Retention, User Rights & Account Deletion
        </h2>
        <p>
          We retain your account profile and saved addresses for as long as your account remains active or as needed to provide services. You may edit or delete any saved delivery address directly inside the app (<strong>Profile → Saved Delivery Addresses</strong>) or website (<strong>My Account → Delivery Addresses</strong>) at any time.
        </p>
        <p>
          You can permanently request deletion of your Vedika Divine account and associated personal data through our dedicated{" "}
          <Link href="/delete-account" className="text-amber-800 font-bold underline">
            Account &amp; Data Deletion Portal ({`https://${APP_CONFIG.WEBSITE}/delete-account`})
          </Link>{" "}
          or by emailing{" "}
          <a href={`mailto:${APP_CONFIG.SUPPORT_EMAIL}`} className="text-amber-800 font-semibold underline">
            {APP_CONFIG.SUPPORT_EMAIL}
          </a>
          . Account deletion requests are verified and processed within <strong>7 business days</strong>. Order invoices and payment records strictly required under Indian taxation and accounting laws may be retained solely for statutory compliance.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          7. Children&apos;s Privacy
        </h2>
        <p>
          Vedika Divine is an e-commerce store and is not directed at children under 18 years of age. We do not knowingly collect personal information from minors. If a parent or guardian believes a child has provided personal data, please contact us for prompt deletion.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          8. App Permissions & Advertisements
        </h2>
        <p>
          The Vedika Divine Android app does <strong>not</strong> display third-party behavioral advertisements and does not collect background location, contacts, or microphone data. Internet network access is used solely to load catalog items, authenticate your account, process checkout/payments, and sync orders.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          9. Updates & Contact Grievance Officer
        </h2>
        <p>
          We may update this Privacy Policy periodically to reflect service or legal updates. For any privacy questions, data access requests, or grievance redressal under applicable Indian Information Technology &amp; Digital Personal Data Protection laws, please contact:
        </p>
        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs space-y-1 text-stone-800">
          <p>
            <strong>Grievance / Privacy Desk:</strong> {APP_CONFIG.COMPANY_LEGAL_NAME}
          </p>
          <p>
            <strong>Email:</strong> {APP_CONFIG.SUPPORT_EMAIL} • <strong>Phone:</strong>{" "}
            {APP_CONFIG.SUPPORT_PHONE}
          </p>
          <p>
            <strong>Address:</strong> {APP_CONFIG.REGISTERED_ADDRESS}
          </p>
        </div>
      </section>
    </LegalPageShell>
  );
}
