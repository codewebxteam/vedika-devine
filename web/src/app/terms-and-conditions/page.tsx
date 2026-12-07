import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageShell } from "@/components/legal/LegalPageShell";
import { APP_CONFIG } from "@backend/index";

export const metadata: Metadata = {
  title: "Terms & Conditions | Vedika Divine",
  description:
    "Official Terms & Conditions for shopping, payments, shipping, cancellation, and wholesale ordering on Vedika Divine app and www.vedikadivine.com.",
};

export default function TermsAndConditionsPage() {
  return (
    <LegalPageShell
      badge="Official Store Policies"
      title="Terms & Conditions"
      subtitle="Terms governing purchases, payments, doorstep delivery, order cancellations, and account usage across Vedika Divine (www.vedikadivine.com and com.vedikadivine.app)."
      lastUpdated="December 7, 2026"
      canonicalPath="/terms-and-conditions"
    >
      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          1. Acceptance of Terms
        </h2>
        <p>
          Welcome to <strong>Vedika Divine</strong>, owned and operated by{" "}
          <strong>{APP_CONFIG.COMPANY_LEGAL_NAME}</strong>, a registered Partnership Firm located at{" "}
          {APP_CONFIG.REGISTERED_ADDRESS}. By accessing{" "}
          <span className="font-semibold">https://{APP_CONFIG.WEBSITE}</span> or the{" "}
          <strong>Vedika Divine</strong> mobile application (
          <span className="font-mono text-xs bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
            com.vedikadivine.app
          </span>
          ), you agree to comply with and be bound by these Terms &amp; Conditions and our{" "}
          <Link href="/privacy-policy" className="text-amber-800 font-bold underline">
            Privacy Policy
          </Link>
          .
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          2. Account Registration & Eligibility
        </h2>
        <ul className="list-disc list-inside space-y-1.5 pl-1">
          <li>
            Purchases through checkout require creating or signing into a registered Vedika Divine account so every order receives a verifiable Order Tracking ID.
          </li>
          <li>
            You must be at least 18 years old (or using the platform under parental/guardian consent) and provide accurate contact and delivery address details.
          </li>
          <li>
            You are responsible for safeguarding your login credentials and activity under your account.
          </li>
          <li>
            Wholesale / Distributor partner accounts (<span className="font-mono">dealer</span> role) are subject to manual verification and approval by Vedika Divine administration.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          3. Products, Pricing & Authoritative Checkout
        </h2>
        <ul className="list-disc list-inside space-y-1.5 pl-1">
          <li>
            We manufacture and supply pooja samagri, Bhimseni camphor, cow ghee diyas, dhoop, hawan essentials, aromatic soy wax candles, and wholesale cartons. Because natural and artisanal products are handcrafted, minor variations in hue, texture, or packaging may occur.
          </li>
          <li>
            All prices are listed in <strong>Indian Rupees (INR / ₹)</strong>. We reserve the right to update product prices, offers, stock counts, or catalog availability at any time prior to order confirmation.
          </li>
          <li>
            For security, final payable totals and stock availability are verified directly on our server at the time of checkout before order confirmation.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          4. Payments & Billing
        </h2>
        <p>We currently offer two secure payment methods:</p>
        <ul className="list-disc list-inside space-y-1.5 pl-1">
          <li>
            <strong>Online Payment (Razorpay):</strong> Instant payments via UPI, GPay, PhonePe, Paytm, Credit/Debit Cards, and NetBanking. Orders are confirmed only after cryptographic payment signature and payment capture verification.
          </li>
          <li>
            <strong>Cash on Delivery (COD):</strong> Available on eligible pin codes where payment is collected in cash at the time of doorstep delivery.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          5. Shipping & Delivery Policy
        </h2>
        <ul className="list-disc list-inside space-y-1.5 pl-1">
          <li>
            <strong>Shipping Charges:</strong> Orders of ₹{APP_CONFIG.FREE_SHIPPING_THRESHOLD} or more qualify for <strong>FREE standard delivery</strong>. Orders below ₹{APP_CONFIG.FREE_SHIPPING_THRESHOLD} carry a flat delivery fee of ₹{APP_CONFIG.SHIPPING_FEE} unless stated otherwise.
          </li>
          <li>
            <strong>Estimated Dispatch & Delivery Time:</strong> Dispatched from our Kushinagar (Uttar Pradesh) facility. Typical doorstep delivery takes <strong>3 to 5 business days</strong> across serviceable Indian pin codes, depending on location and courier transit.
          </li>
          <li>
            <strong>Order Tracking:</strong> Customers can track real-time status (Confirmed, Hand-Packaging, Dispatched/Shipped, Delivered) using their <span className="font-mono">VD-...</span> Order Tracking ID in the App or on{" "}
            <Link href="/track-order" className="text-amber-800 font-semibold underline">
              Track Order
            </Link>
            .
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          6. Cancellations, Returns & Refunds
        </h2>
        <ul className="list-disc list-inside space-y-1.5 pl-1">
          <li>
            <strong>Pre-Dispatch Cancellation:</strong> You can cancel an eligible order directly from <strong>My Orders</strong> or <strong>Track Order</strong> while its status is <strong>Pending</strong> or <strong>Confirmed</strong> (before hand-packaging/courier dispatch). Once shipped, cancellation is not available in-app.
          </li>
          <li>
            <strong>Damaged / Incorrect Items:</strong> As pooja samagri, camphor, ghee items, and candles are sacred/consumable goods, returns are accepted only if you receive a damaged, defective, or wrong item. Please contact us within <strong>48 hours of delivery</strong> on {APP_CONFIG.SUPPORT_PHONE} or {APP_CONFIG.SUPPORT_EMAIL} with your Order Number and clear unboxing photo/video.
          </li>
          <li>
            <strong>Refund Timeline:</strong> Approved refunds for pre-paid Razorpay orders are processed back to the original payment source within <strong>5 to 7 business days</strong>.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          7. Intellectual Property & Prohibited Use
        </h2>
        <p>
          All brand marks (&ldquo;Vedika Divine&rdquo;, logos), product descriptions, photographs, and platform software belong to {APP_CONFIG.COMPANY_LEGAL_NAME}. Misusing checkout APIs, attempting unauthorized access, scraping catalog data, or placing fraudulent COD orders is strictly prohibited and may lead to account suspension.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-black">
          8. Limitation of Liability & Governing Law
        </h2>
        <p>
          To the maximum extent permitted by law, {APP_CONFIG.COMPANY_LEGAL_NAME}&apos;s aggregate liability relating to any order shall not exceed the purchase amount paid by you for that order. These Terms are governed by the laws of <strong>India</strong>, and any disputes shall be subject to the exclusive jurisdiction of the competent courts at <strong>Kushinagar, Uttar Pradesh, India</strong>.
        </p>
      </section>
    </LegalPageShell>
  );
}
