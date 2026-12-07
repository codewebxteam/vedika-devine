"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  FileText,
  Trash2,
  Copy,
  Check,
  Sparkles,
  MapPin,
  Mail,
  Phone,
  ArrowRight,
} from "lucide-react";
import { APP_CONFIG } from "@backend/index";

interface LegalPageShellProps {
  badge: string;
  title: string;
  subtitle: string;
  lastUpdated: string;
  canonicalPath: "/privacy-policy" | "/terms-and-conditions" | "/delete-account";
  children: React.ReactNode;
}

const LEGAL_TABS = [
  {
    href: "/privacy-policy",
    label: "Privacy Policy",
    icon: ShieldCheck,
  },
  {
    href: "/terms-and-conditions",
    label: "Terms & Conditions",
    icon: FileText,
  },
  {
    href: "/delete-account",
    label: "Account Deletion",
    icon: Trash2,
  },
] as const;

export const LegalPageShell: React.FC<LegalPageShellProps> = ({
  badge,
  title,
  subtitle,
  lastUpdated,
  canonicalPath,
  children,
}) => {
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const fullUrl = `https://${APP_CONFIG.WEBSITE}${canonicalPath}`;

  const handleCopy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedUrl(key);
      setTimeout(() => setCopiedUrl(null), 2200);
    } catch {
      // Fallback ignored on restricted clipboards
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] w-full max-w-full overflow-x-hidden">
      {/* Dark Royal Header */}
      <section className="relative bg-[#0C0A09] text-white py-12 sm:py-16 border-b border-amber-900/50 overflow-hidden w-full">
        <div className="absolute top-0 right-1/4 w-[420px] h-[420px] bg-radial from-amber-500/15 via-transparent to-transparent blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 fill-amber-400" />
            <span>{badge}</span>
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white tracking-tight">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-stone-300 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
            <p className="text-[11px] text-amber-300/90 font-medium">
              Effective / Last Updated: {lastUpdated} • App Package:{" "}
              <span className="font-mono">com.vedikadivine.app</span>
            </p>
          </div>

          {/* 1-Click Copyable Official URL Bar for Google Play Console */}
          <div className="p-3 sm:p-4 rounded-2xl bg-stone-900/90 border border-amber-500/35 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400 block">
                Official Page URL (For Google Play Console)
              </span>
              <span className="text-xs font-mono text-stone-100 break-all">
                {fullUrl}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(fullUrl, canonicalPath)}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs transition-colors cursor-pointer"
            >
              {copiedUrl === canonicalPath ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied URL</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>

          {/* Switch Tabs Between Legal Pages */}
          <div className="flex flex-wrap gap-2 pt-1">
            {LEGAL_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.href === canonicalPath;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-white text-black shadow-md"
                      : "bg-stone-900 border border-stone-700 text-stone-300 hover:border-amber-400 hover:text-amber-300"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-amber-600" />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        <div className="bg-white rounded-3xl border border-amber-200/90 p-6 sm:p-10 shadow-sm space-y-7 text-stone-700 text-xs sm:text-sm leading-relaxed">
          {children}
        </div>

        {/* Registered Entity & Grievance Contact Card */}
        <div className="bg-stone-900 text-stone-200 rounded-3xl border border-amber-500/35 p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-800 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400 block">
                Legal Entity & Data Controller
              </span>
              <h2 className="font-serif font-bold text-base sm:text-lg text-white">
                {APP_CONFIG.COMPANY_LEGAL_NAME}
              </h2>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 font-semibold self-start sm:self-auto">
              {APP_CONFIG.ENTITY_TYPE}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-stone-300 leading-relaxed">
                {APP_CONFIG.REGISTERED_ADDRESS}
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] text-stone-400 block">Support & Privacy Email</span>
                <a
                  href={`mailto:${APP_CONFIG.SUPPORT_EMAIL}`}
                  className="text-amber-300 font-semibold hover:underline"
                >
                  {APP_CONFIG.SUPPORT_EMAIL}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] text-stone-400 block">Customer Helpline</span>
                <a
                  href={`tel:${APP_CONFIG.PHONE_RAW}`}
                  className="text-amber-300 font-semibold hover:underline"
                >
                  {APP_CONFIG.SUPPORT_PHONE}
                </a>
              </div>
            </div>
          </div>

          {/* All Play Store Compliance Links Quick Copy */}
          <div className="pt-3 border-t border-stone-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="text-stone-400">
              Official Compliance Pages on{" "}
              <strong className="text-stone-200">{APP_CONFIG.WEBSITE}</strong>
            </span>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1 text-amber-400 font-bold hover:underline"
            >
              <span>Contact Grievance Support</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
