"use client";

import React, { useEffect, useState } from "react";
import {
  Trash2,
  CheckCircle2,
  AlertCircle,
  Mail,
  MessageCircle,
  Send,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { submitWholesaleInquiry, APP_CONFIG } from "@backend/index";

export const DeleteAccountForm: React.FC = () => {
  const { user, profile } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (profile?.displayName && !fullName) setFullName(profile.displayName);
    if (user?.email && !email) setEmail(user.email);
    if (profile?.phoneNumber && !phone) setPhone(profile.phoneNumber);
  }, [user, profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanPhone = phone.replace(/[^0-9]/g, "");
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setError("Please enter the registered email address associated with your account.");
      return;
    }
    if (cleanPhone.length < 10) {
      setError("Please enter your 10-digit registered mobile number for verification.");
      return;
    }
    if (!confirmed) {
      setError("Please confirm that you understand this action is permanent.");
      return;
    }

    setSubmitting(true);
    try {
      const refId = await submitWholesaleInquiry({
        businessName: "[ACCOUNT DELETION REQUEST]",
        contactPerson: fullName.trim() || cleanEmail,
        phone: cleanPhone.slice(-10),
        email: cleanEmail,
        city: user?.uid ? `UID: ${user.uid}` : "Web / Play Store Form",
        estimatedQuantity: "Complete Account & Personal Data Removal",
        candleTypesNeeded: ["Account Deletion"],
        message: `Account deletion requested for ${cleanEmail}${
          user?.uid ? ` (Firebase UID: ${user.uid})` : ""
        }. Reason: ${reason.trim() || "User requested deletion"}`,
      });
      setSubmittedRef(refId);
    } catch (err: any) {
      setError(
        err?.message ||
          "Could not submit deletion request online. Please email vedikadivine@gmail.com."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 space-y-3 text-emerald-950">
        <div className="flex items-center gap-2 font-bold text-base">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>Account Deletion Request Received</span>
        </div>
        <p className="text-xs leading-relaxed text-emerald-900">
          Your request reference ID is <strong className="font-mono">{submittedRef}</strong>. Our privacy support team will verify ownership and permanently erase your account credentials, saved delivery addresses, wishlist, and cart within <strong>7 business days</strong>. You will receive a final confirmation on <strong>{email}</strong>.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border border-amber-200 space-y-4"
    >
      <div className="flex items-center gap-2 border-b border-amber-100 pb-3">
        <Trash2 className="w-4 h-4 text-rose-600" />
        <h3 className="font-serif font-bold text-base text-black">
          Submit Account Deletion Request
        </h3>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-stone-700 mb-1">
            Registered Full Name
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your account name"
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-xs text-stone-900 focus:outline-none focus:border-amber-600"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-stone-700 mb-1">
            Registered Mobile Number *
          </label>
          <input
            type="tel"
            required
            maxLength={12}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ""))}
            placeholder="10-digit mobile number"
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-xs text-stone-900 focus:outline-none focus:border-amber-600"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-bold text-stone-700 mb-1">
          Registered Account Email *
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="example@email.com"
          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-xs text-stone-900 focus:outline-none focus:border-amber-600"
        />
      </div>

      <div>
        <label className="block text-[11px] font-bold text-stone-700 mb-1">
          Reason for Deletion (Optional)
        </label>
        <textarea
          rows={2}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Optional feedback"
          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-xs text-stone-900 focus:outline-none focus:border-amber-600"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-stone-700 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
          className="mt-0.5 w-4 h-4 rounded border-amber-400 text-rose-600"
        />
        <span>
          I confirm that I want to permanently delete my Vedika Divine account (app & website) and saved personal data, understanding that this cannot be undone.
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs uppercase tracking-wider shadow-md cursor-pointer disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{submitting ? "Submitting..." : "Request Account Deletion"}</span>
        </button>

        <a
          href={`mailto:${APP_CONFIG.SUPPORT_EMAIL}?subject=${encodeURIComponent(
            "Vedika Divine Account Deletion Request"
          )}&body=${encodeURIComponent(
            `Please delete my Vedika Divine account and personal data.\nRegistered Email: ${
              email || "(enter email)"
            }\nRegistered Phone: ${phone || "(enter phone)"}`
          )}`}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 font-semibold text-xs"
        >
          <Mail className="w-3.5 h-3.5 text-amber-700" />
          <span>Email Deletion Request</span>
        </a>

        <a
          href={`https://wa.me/91${APP_CONFIG.PHONE_RAW}?text=${encodeURIComponent(
            `Hello Vedika Divine, I want to request deletion of my Vedika Divine account (${
              email || "registered email"
            }).`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>WhatsApp Support</span>
        </a>
      </div>
    </form>
  );
};
