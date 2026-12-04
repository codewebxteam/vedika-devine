import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import {
  AlertCircle,
  RotateCcw,
  Banknote,
  ShieldCheck,
  X,
} from "lucide-react-native";
import { colors, spacing, borderRadius } from "../theme/colors";

export interface PaymentFailureInfo {
  title: string;
  headline: string;
  detailBadge?: string;
  assurance: string;
  mode: "online" | "cod" | "verify";
}

function tryParseJson(input: unknown): Record<string, any> | null {
  if (!input) return null;
  if (typeof input === "object") return input as Record<string, any>;
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
}

function cleanText(val: unknown): string {
  if (typeof val !== "string") return "";
  const t = val.trim();
  if (!t || t === "undefined" || t === "null" || t === "{}") return "";
  return t;
}

function formatStepLabel(rawStep: string): string {
  switch (rawStep) {
    case "payment_authentication":
      return "UPI / Bank Authentication";
    case "payment_initiation":
      return "Payment Initiation";
    case "payment_capture":
      return "Payment Capture";
    default:
      return rawStep.replace(/_/g, " ");
  }
}

export function parsePaymentFailure(
  err: unknown,
  mode: "online" | "cod" | "verify" = "online"
): PaymentFailureInfo {
  if (mode === "cod") {
    const rawMsg =
      cleanText((err as any)?.message) ||
      cleanText(typeof err === "string" ? err : "") ||
      "We couldn't confirm your Cash on Delivery order right now.";
    return {
      title: "Order Could Not Be Placed",
      headline: rawMsg,
      detailBadge: "No Order Created",
      assurance:
        "Please check your delivery details or item stock availability and try again.",
      mode: "cod",
    };
  }

  if (mode === "verify") {
    const rawMsg =
      cleanText((err as any)?.message) ||
      "We could not verify the payment confirmation with the server.";
    return {
      title: "Payment Verification Pending",
      headline: rawMsg,
      detailBadge: "Verification Interrupted",
      assurance:
        "If money was debited from your bank/UPI app, Razorpay auto-refunds unconfirmed payments within 5–7 working days or our team resolves it via Order Support.",
      mode: "verify",
    };
  }

  // Handle Razorpay native/WebView errors (including JSON strings like {"error":{...}})
  const errObj = err as any;
  const nestedFromDesc = tryParseJson(errObj?.description);
  const nestedFromMsg = tryParseJson(errObj?.message);
  const rawStrObj = typeof err === "string" ? tryParseJson(err) : null;

  const rzpError =
    nestedFromDesc?.error ||
    nestedFromMsg?.error ||
    rawStrObj?.error ||
    errObj?.error ||
    nestedFromDesc ||
    nestedFromMsg ||
    rawStrObj ||
    errObj;

  const code = cleanText(rzpError?.code || errObj?.code);
  const reason = cleanText(rzpError?.reason);
  const step = cleanText(rzpError?.step);
  const source = cleanText(rzpError?.source);
  const parsedDesc = cleanText(rzpError?.description);
  const fallbackMsg =
    typeof err === "string" && !tryParseJson(err)
      ? cleanText(err)
      : cleanText(errObj?.message && !tryParseJson(errObj.message) ? errObj.message : "");

  const isUserCancel =
    reason === "payment_error" && source === "customer"
      ? true
      : code === "BAD_REQUEST_ERROR" && step === "payment_authentication"
      ? true
      : /cancel/i.test(parsedDesc || fallbackMsg);

  let headline =
    parsedDesc ||
    fallbackMsg ||
    "Your online payment could not be completed. No order has been placed.";

  if (isUserCancel && (!parsedDesc || /undefined/i.test(parsedDesc))) {
    headline =
      "Payment authorization was cancelled or timed out before completion.";
  } else if (
    !parsedDesc &&
    (reason === "payment_failed" || code === "BAD_REQUEST_ERROR")
  ) {
    headline =
      "Your bank or UPI app declined or did not finish the payment request.";
  }

  const badgeParts: string[] = [];
  if (step) badgeParts.push(formatStepLabel(step));
  if (isUserCancel) badgeParts.push("Cancelled by Customer");
  else if (reason) badgeParts.push(reason.replace(/_/g, " "));

  return {
    title: isUserCancel ? "Payment Not Completed" : "Payment Failed",
    headline,
    detailBadge: badgeParts.length > 0 ? badgeParts.join(" • ") : undefined,
    assurance:
      "No amount is charged on cancelled attempts. If any amount was debited, your bank automatically refunds it within 5–7 business days.",
    mode: "online",
  };
}

interface PaymentFailureModalProps {
  visible: boolean;
  info: PaymentFailureInfo | null;
  onRetry: () => void;
  onSwitchToCod?: () => void;
  onClose: () => void;
}

export const PaymentFailureModal: React.FC<PaymentFailureModalProps> = ({
  visible,
  info,
  onRetry,
  onSwitchToCod,
  onClose,
}) => {
  if (!info) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.closeIconBtn}
            onPress={onClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <X size={18} color={colors.text.muted} />
          </TouchableOpacity>

          <View style={styles.emblemOuter}>
            <View style={styles.emblemInner}>
              <AlertCircle size={32} color="#DC2626" />
            </View>
          </View>

          <View style={styles.statusPill}>
            <Text style={styles.statusPillText}>
              NO ORDER PLACED • SAFE CHECKOUT
            </Text>
          </View>

          <Text style={styles.title}>{info.title}</Text>
          <Text style={styles.headline}>{info.headline}</Text>

          {info.detailBadge ? (
            <View style={styles.reasonChip}>
              <Text style={styles.reasonChipText}>{info.detailBadge}</Text>
            </View>
          ) : null}

          <View style={styles.assuranceBox}>
            <ShieldCheck size={17} color={colors.gold.dark} style={{ marginTop: 1 }} />
            <Text style={styles.assuranceText}>{info.assurance}</Text>
          </View>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={onRetry}
            activeOpacity={0.85}
          >
            <RotateCcw size={16} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>
              {info.mode === "cod" ? "Try Placing Order Again" : "Retry Payment"}
            </Text>
          </TouchableOpacity>

          {info.mode === "online" && onSwitchToCod && (
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={onSwitchToCod}
              activeOpacity={0.85}
            >
              <Banknote size={16} color={colors.gold.dark} />
              <Text style={styles.secondaryBtnText}>
                Use Cash on Delivery (COD)
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.dismissBtn} onPress={onClose}>
            <Text style={styles.dismissText}>Review Delivery Details</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(28, 25, 23, 0.72)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.lg,
  },
  card: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border.gold,
    padding: spacing.lg,
    alignItems: "center",
    position: "relative",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 10,
  },
  closeIconBtn: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  emblemOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  emblemInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
  },
  statusPill: {
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FDE68A",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
    marginBottom: spacing.sm,
  },
  statusPillText: {
    fontSize: 9.5,
    fontWeight: "800",
    color: colors.gold.dark,
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 19,
    fontWeight: "800",
    color: colors.text.primary,
    textAlign: "center",
    marginBottom: 6,
  },
  headline: {
    fontSize: 13,
    color: colors.text.secondary,
    textAlign: "center",
    lineHeight: 19,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  reasonChip: {
    backgroundColor: colors.background.surface,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: borderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: spacing.md,
  },
  reasonChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.text.muted,
    textTransform: "capitalize",
  },
  assuranceBox: {
    width: "100%",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#FAF6F0",
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  assuranceText: {
    flex: 1,
    fontSize: 11.5,
    color: colors.text.secondary,
    lineHeight: 16,
  },
  primaryBtn: {
    width: "100%",
    backgroundColor: "#1C1917",
    borderRadius: borderRadius.full,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: spacing.sm,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  secondaryBtn: {
    width: "100%",
    backgroundColor: colors.gold.surface,
    borderWidth: 1,
    borderColor: colors.border.gold,
    borderRadius: borderRadius.full,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: spacing.xs,
  },
  secondaryBtnText: {
    color: colors.gold.dark,
    fontSize: 13,
    fontWeight: "700",
  },
  dismissBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  dismissText: {
    fontSize: 12,
    color: colors.text.muted,
    fontWeight: "600",
  },
});
