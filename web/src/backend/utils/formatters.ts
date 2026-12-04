import { APP_CONFIG } from "../config/constants";
import { Address } from "../types/user";

export const formatCurrency = (amount: number): string => {
  if (isNaN(amount)) return `${APP_CONFIG.CURRENCY}0`;
  return `${APP_CONFIG.CURRENCY}${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
};

export const calculateDiscount = (originalPrice: number, currentPrice: number): number => {
  if (!originalPrice || originalPrice <= currentPrice) return 0;
  return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
};

export const formatDate = (timestamp: string | number | undefined): string => {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const generateOrderNumber = (): string => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(1000 + Math.random() * 9000);
  return `VD-${timestamp}-${random}`;
};

const normalizeAddressToken = (value?: string): string =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const sanitizeAddressEntry = (addr: Address, fallbackId: string): Address => {
  const cleanPhone = String(addr.phone || "").replace(/[^0-9]/g, "").slice(-10);
  const clean: Address = {
    id: addr.id || fallbackId,
    fullName: String(addr.fullName || "").trim(),
    phone: cleanPhone || String(addr.phone || "").trim(),
    street: String(addr.street || "").trim(),
    city: String(addr.city || "").trim(),
    state: String(addr.state || "Uttar Pradesh").trim() || "Uttar Pradesh",
    pincode: String(addr.pincode || "").replace(/[^0-9]/g, ""),
    isDefault: Boolean(addr.isDefault),
  };
  if (addr.label && addr.label.trim()) clean.label = addr.label.trim();
  if (addr.apartment && addr.apartment.trim()) clean.apartment = addr.apartment.trim();
  return clean;
};

/**
 * Deduplicates and merges a delivery address into a user's saved address list.
 * Matches by explicit ID or normalized (street + city + pincode) so repeat orders
 * reuse the existing entry rather than creating duplicates.
 */
export const mergeAddressIntoList = (
  existing: Address[] | undefined,
  incoming: Address
): Address[] => {
  const list: Address[] = Array.isArray(existing)
    ? existing.map((a, idx) => sanitizeAddressEntry(a, `addr_${idx}_${Date.now()}`))
    : [];

  const inStreet = normalizeAddressToken(incoming.street);
  const inCity = normalizeAddressToken(incoming.city);
  const inPincode = String(incoming.pincode || "").replace(/[^0-9]/g, "");

  const matchIdx = list.findIndex((item) => {
    if (incoming.id && item.id === incoming.id) return true;
    return (
      normalizeAddressToken(item.street) === inStreet &&
      normalizeAddressToken(item.city) === inCity &&
      String(item.pincode || "").replace(/[^0-9]/g, "") === inPincode
    );
  });

  const existingMatch = matchIdx >= 0 ? list[matchIdx] : undefined;
  const resolvedId = incoming.id || existingMatch?.id || `addr_${Date.now()}`;
  const sanitizedIncoming = sanitizeAddressEntry(
    {
      ...existingMatch,
      ...incoming,
      label: incoming.label ?? existingMatch?.label,
      isDefault:
        incoming.isDefault !== undefined
          ? incoming.isDefault
          : existingMatch?.isDefault || list.length === 0,
    },
    resolvedId
  );

  let updated: Address[];
  if (matchIdx >= 0) {
    updated = [...list];
    updated[matchIdx] = sanitizedIncoming;
  } else {
    updated = [sanitizedIncoming, ...list];
  }

  if (sanitizedIncoming.isDefault) {
    updated = updated.map((a) => ({
      ...a,
      isDefault: a.id === resolvedId,
    }));
  } else if (updated.length > 0 && !updated.some((a) => a.isDefault)) {
    updated[0] = { ...updated[0], isDefault: true };
  }

  return updated.slice(0, 10);
};
