import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Share,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  CheckCircle2,
  Package,
  Calendar,
  MessageCircle,
  Home,
  Truck,
  Sparkles,
  Share2,
  ArrowRight,
  ShieldCheck,
  CreditCard,
} from "lucide-react-native";
import { colors, spacing, borderRadius } from "../theme/colors";
import { APP_CONFIG, formatCurrency } from "@vedika/backend";
import { RootStackParamList } from "../navigation/types";

type SuccessRouteProp = RouteProp<RootStackParamList, "OrderSuccess">;
type SuccessNavProp = NativeStackNavigationProp<RootStackParamList>;

export const OrderSuccessScreen: React.FC = () => {
  const route = useRoute<SuccessRouteProp>();
  const navigation = useNavigation<SuccessNavProp>();
  const {
    orderNumber,
    total,
    paymentMethod,
    paymentStatus,
    razorpayPaymentId,
    shopPhone,
    shopName,
  } = route.params;

  const isPaidOnline = paymentStatus === "Paid";
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 70,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnim, fadeAnim]);

  const handleShareTrackingId = () => {
    Share.share({
      message:
        `Vedika Divine Order Confirmed!\n` +
        `Order Tracking ID: ${orderNumber}\n` +
        `Amount: ${formatCurrency(total)} (${isPaidOnline ? "Paid via Razorpay" : paymentMethod})\n` +
        `Track your shipment at https://www.vedikadivine.com/track-order?orderId=${encodeURIComponent(orderNumber)}`,
    }).catch(() => {});
  };

  const handleOpenWhatsAppConfirmation = () => {
    const text = encodeURIComponent(
      `*VEDIKA DIVINE - SACRED ORDER CONFIRMED*\n\n` +
        `✨ *Order Tracking ID:* ${orderNumber}\n` +
        `💰 *Total Amount:* ₹${total.toLocaleString("en-IN")}\n` +
        `💳 *Payment:* ${paymentMethod} (${isPaidOnline ? "Paid Online" : "Pay on Delivery"})\n` +
        (razorpayPaymentId ? `🧾 *Payment Ref:* ${razorpayPaymentId}\n` : "") +
        (shopName ? `🏪 *Retail Shop:* ${shopName}\n` : "") +
        `📦 *Status:* Confirmed (Preparing Sacred Dispatch)\n\n` +
        `Thank you for ordering from Vedika Divine.`
    );

    const targetPhone = shopPhone || `91${APP_CONFIG.PHONE_RAW}`;
    const cleanPhone = targetPhone.replace(/[^0-9]/g, "");
    Linking.openURL(`https://wa.me/${cleanPhone}?text=${text}`).catch(() => {
      handleShareTrackingId();
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Celebratory Royal Hero Card */}
        <LinearGradient
          colors={["#FFFDF9", "#FEF7E7", "#FAF0D7"]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.heroCard}
        >
          <Animated.View
            style={[
              styles.heroAnimated,
              { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
            ]}
          >
            <View style={styles.haloOuter}>
              <View style={styles.haloInner}>
                <CheckCircle2 size={46} color="#059669" strokeWidth={2.4} />
              </View>
            </View>

            <View style={styles.statusChip}>
              <Sparkles size={11} color={colors.gold.primary} fill={colors.gold.primary} />
              <Text style={styles.statusChipText}>
                {isPaidOnline
                  ? "PAYMENT VERIFIED • ORDER CONFIRMED"
                  : "ORDER CONFIRMED • PAY ON DELIVERY"}
              </Text>
            </View>

            <Text style={styles.greetingTitle}>Thank You! Order Confirmed</Text>
            <Text style={styles.greetingSubtitle}>
              Your sacred pooja essentials have been received and are being prepared with Vedic care at Kushinagar.
            </Text>
          </Animated.View>
        </LinearGradient>

        {/* Highlighted Tracking ID Ticket Card */}
        <View style={styles.trackingTicket}>
          <Text style={styles.trackingHeading}>THIS IS YOUR ORDER TRACKING ID</Text>
          <View style={styles.trackingIdBox}>
            <Text style={styles.orderNumber} selectable>
              {orderNumber}
            </Text>
            <TouchableOpacity
              style={styles.shareIdBtn}
              onPress={handleShareTrackingId}
              activeOpacity={0.8}
            >
              <Share2 size={13} color={colors.gold.dark} />
              <Text style={styles.shareIdBtnText}>Save / Share</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.trackingHint}>
            Long-press the ID above or tap Track Order below to check live packing & courier dispatch anytime.
          </Text>

          {/* Prominent Primary Track Order CTA */}
          <TouchableOpacity
            style={styles.trackPrimaryBtn}
            onPress={() => navigation.navigate("TrackOrder", { orderNumber })}
            activeOpacity={0.88}
          >
            <View style={styles.trackBtnLeft}>
              <Truck size={18} color="#F59E0B" />
              <Text style={styles.trackPrimaryText}>Track Order Live</Text>
            </View>
            <View style={styles.arrowCircle}>
              <ArrowRight size={14} color="#1C1917" strokeWidth={3} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Complete Order & Payment Summary Card */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>ORDER RECEIPT SUMMARY</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoIconWrapper}>
              <Package size={17} color={colors.gold.primary} />
            </View>
            <View style={styles.infoTextWrapper}>
              <Text style={styles.infoLabel}>Order Status</Text>
              <Text style={styles.infoValue}>Confirmed & Preparing Packaging</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoIconWrapper}>
              <Calendar size={17} color={colors.gold.primary} />
            </View>
            <View style={styles.infoTextWrapper}>
              <Text style={styles.infoLabel}>Estimated Delivery</Text>
              <Text style={styles.infoValue}>3 to 5 Business Days</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoIconWrapper}>
              <CreditCard size={17} color={colors.gold.primary} />
            </View>
            <View style={styles.infoTextWrapper}>
              <Text style={styles.infoLabel}>Payment Mode</Text>
              <View style={styles.paymentValueRow}>
                <Text style={styles.infoValue}>{paymentMethod}</Text>
                <View
                  style={[
                    styles.payBadge,
                    isPaidOnline ? styles.payBadgePaid : styles.payBadgePending,
                  ]}
                >
                  <Text
                    style={[
                      styles.payBadgeText,
                      isPaidOnline
                        ? styles.payBadgeTextPaid
                        : styles.payBadgeTextPending,
                    ]}
                  >
                    {isPaidOnline ? "PAID" : "COD"}
                  </Text>
                </View>
              </View>
              {razorpayPaymentId ? (
                <Text style={styles.paymentRefText} selectable>
                  Ref: {razorpayPaymentId}
                </Text>
              ) : null}
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>
              {isPaidOnline ? "Total Amount Paid" : "Total Payable on Delivery"}
            </Text>
            <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
          </View>
        </View>

        {/* Assurance Line */}
        <View style={styles.assuranceRow}>
          <ShieldCheck size={15} color={colors.gold.dark} />
          <Text style={styles.assuranceText}>
            100% Authentic Sacred Pooja Samagri • {APP_CONFIG.BRAND_NAME}
          </Text>
        </View>

        {/* Secondary Actions */}
        <TouchableOpacity
          style={styles.whatsAppButton}
          onPress={handleOpenWhatsAppConfirmation}
          activeOpacity={0.86}
        >
          <MessageCircle size={18} color="#FFFFFF" />
          <Text style={styles.whatsAppButtonText}>
            {shopPhone ? "Share Receipt with Dukandar" : "Send Receipt on WhatsApp"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.homeButton}
          onPress={() =>
            navigation.navigate("MainTabs", { screen: "HomeTab" } as any)
          }
          activeOpacity={0.85}
        >
          <Home size={17} color={colors.text.primary} />
          <Text style={styles.homeButtonText}>Continue Shopping</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  heroCard: {
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border.gold,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
    shadowColor: "#92400E",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  heroAnimated: {
    alignItems: "center",
  },
  haloOuter: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(5, 150, 105, 0.1)",
    borderWidth: 1.5,
    borderColor: "rgba(217, 119, 6, 0.35)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  haloInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    alignItems: "center",
    justifyContent: "center",
  },
  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.border.gold,
    borderRadius: borderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: spacing.sm,
  },
  statusChipText: {
    fontSize: 9.5,
    fontWeight: "800",
    color: colors.gold.dark,
    letterSpacing: 0.6,
  },
  greetingTitle: {
    fontSize: 23,
    fontWeight: "900",
    color: colors.text.primary,
    textAlign: "center",
    marginBottom: 6,
  },
  greetingSubtitle: {
    fontSize: 12.5,
    color: colors.text.secondary,
    textAlign: "center",
    lineHeight: 18,
    maxWidth: 310,
  },
  trackingTicket: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    borderWidth: 1.5,
    borderColor: colors.gold.primary,
    padding: spacing.md,
    shadowColor: "#D97706",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  trackingHeading: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.gold.dark,
    letterSpacing: 1,
    textAlign: "center",
    marginBottom: spacing.xs,
  },
  trackingIdBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FAF6F0",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border.gold,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.xs,
    gap: spacing.sm,
  },
  orderNumber: {
    fontSize: 19,
    fontWeight: "900",
    color: colors.text.primary,
    letterSpacing: 0.6,
    flex: 1,
  },
  shareIdBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.border.gold,
    borderRadius: borderRadius.full,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  shareIdBtnText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.gold.dark,
  },
  trackingHint: {
    fontSize: 11,
    color: colors.text.muted,
    textAlign: "center",
    lineHeight: 16,
    marginBottom: spacing.md,
  },
  trackPrimaryBtn: {
    backgroundColor: "#1C1917",
    borderRadius: borderRadius.full,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 4,
  },
  trackBtnLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 4,
  },
  trackPrimaryText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  arrowCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#F59E0B",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: spacing.md,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.gold.dark,
    letterSpacing: 0.9,
    marginBottom: spacing.sm,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginVertical: 6,
  },
  infoIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.background.surface,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    justifyContent: "center",
    alignItems: "center",
  },
  infoTextWrapper: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    color: colors.text.muted,
  },
  infoValue: {
    fontSize: 13.5,
    fontWeight: "700",
    color: colors.text.primary,
  },
  paymentValueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  payBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  payBadgePaid: {
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  payBadgePending: {
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  payBadgeText: {
    fontSize: 9,
    fontWeight: "800",
  },
  payBadgeTextPaid: {
    color: "#059669",
  },
  payBadgeTextPending: {
    color: colors.gold.dark,
  },
  paymentRefText: {
    fontSize: 11,
    color: colors.text.muted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.subtle,
    marginVertical: spacing.sm,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 2,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text.secondary,
  },
  totalValue: {
    fontSize: 19,
    fontWeight: "900",
    color: colors.gold.primary,
  },
  assuranceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 2,
  },
  assuranceText: {
    fontSize: 11.5,
    color: colors.text.muted,
    fontWeight: "600",
  },
  whatsAppButton: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#25D366",
    borderRadius: borderRadius.full,
    paddingVertical: 13,
    gap: 8,
  },
  whatsAppButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  homeButton: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: borderRadius.full,
    paddingVertical: 13,
    gap: 8,
  },
  homeButtonText: {
    color: colors.text.primary,
    fontSize: 14,
    fontWeight: "700",
  },
});
