import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  NativeModules,
  TurboModuleRegistry,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  MapPin,
  CreditCard,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  Lock,
  User,
} from "lucide-react-native";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "@vedika/backend";
import { colors, typography, spacing, borderRadius } from "../theme/colors";
import { LuxuryHeader } from "../components/LuxuryHeader";
import { GoldButton } from "../components/GoldButton";
import {
  RazorpayCheckoutModal,
  RazorpaySuccessPayload,
} from "../components/RazorpayCheckoutModal";
import { API_BASE_URL } from "../config/api";
import { RootStackParamList } from "../navigation/types";

type CheckoutNavProp = NativeStackNavigationProp<RootStackParamList>;

interface RazorpaySession {
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
}

export const CheckoutScreen: React.FC = () => {
  const navigation = useNavigation<CheckoutNavProp>();
  const { items, subtotal, shippingFee, total, clearCart } = useCart();
  const { user, profile, loading: authLoading } = useAuth();

  // Address State (pre-filled if profile has saved default/first address)
  const savedAddr =
    profile?.addresses?.find((a) => a.isDefault) || profile?.addresses?.[0];
  const [fullName, setFullName] = useState(profile?.displayName || "");
  const [phone, setPhone] = useState(profile?.phoneNumber || "");
  const [street, setStreet] = useState(savedAddr?.street || "");
  const [city, setCity] = useState(savedAddr?.city || "");
  const [stateName, setStateName] = useState(savedAddr?.state || "Uttar Pradesh");
  const [pincode, setPincode] = useState(savedAddr?.pincode || "");

  // Payment Selection: "Cash on Delivery" or "UPI / Online Payment"
  const [paymentMethod, setPaymentMethod] = useState<"Cash on Delivery" | "UPI / Online Payment">(
    "UPI / Online Payment"
  );
  const [submitting, setSubmitting] = useState(false);
  const [rzpSession, setRzpSession] = useState<RazorpaySession | null>(null);

  useEffect(() => {
    if (profile) {
      if (!fullName && profile.displayName) setFullName(profile.displayName);
      if (!phone && profile.phoneNumber) setPhone(profile.phoneNumber);
      if (profile.addresses && profile.addresses.length > 0) {
        const addr =
          profile.addresses.find((a) => a.isDefault) || profile.addresses[0];
        if (!street && addr.street) setStreet(addr.street);
        if (!city && addr.city) setCity(addr.city);
        if (!pincode && addr.pincode) setPincode(addr.pincode);
        if (addr.state) setStateName(addr.state);
      }
    }
  }, [profile]);

  // Require login before proceeding to checkout
  useEffect(() => {
    if (!authLoading && !user) {
      navigation.replace("Login", { redirectTo: "Checkout", reason: "checkout" });
    }
  }, [authLoading, user, navigation]);

  const buildCartInputs = () =>
    items.map((i) => ({
      productId: i.product.id,
      quantity: i.quantity,
    }));

  const buildShippingAddress = () => ({
    fullName: fullName.trim(),
    phone: phone.replace(/[^0-9]/g, ""),
    street: street.trim(),
    city: city.trim(),
    state: stateName.trim(),
    pincode: pincode.replace(/[^0-9]/g, ""),
  });

  const finalizeOnlineOrder = async (payload: RazorpaySuccessPayload) => {
    if (!user) return;
    setSubmitting(true);
    try {
      const idToken = await user.getIdToken();
      const verifyRes = await fetch(`${API_BASE_URL}/api/razorpay/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(payload),
      });
      const verifyRaw = await verifyRes.text();
      let verifyData: any = null;
      try {
        verifyData = verifyRaw ? JSON.parse(verifyRaw) : null;
      } catch {
        verifyData = null;
      }

      if (!verifyRes.ok || !verifyData?.verified || !verifyData?.order?.id) {
        throw new Error(
          verifyData?.error ||
            `Payment signature verification failed (HTTP ${verifyRes.status}).`
        );
      }

      const order = verifyData.order;
      clearCart();
      navigation.replace("OrderSuccess", {
        orderNumber: order.orderNumber,
        total: order.total,
        paymentMethod: order.paymentMethod,
        paymentStatus: "Paid",
        razorpayPaymentId: payload.razorpay_payment_id,
        orderId: order.id,
      });
    } catch (err: any) {
      console.warn("Online order verification error:", err);
      Alert.alert(
        "Verification Failed",
        err?.message ||
          "Could not verify payment. Your order was not confirmed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      navigation.navigate("Login", { redirectTo: "Checkout", reason: "checkout" });
      return;
    }

    const cleanPhone = phone.replace(/[^0-9]/g, "");
    if (!fullName.trim()) {
      Alert.alert("Missing Detail", "Please provide your full name for delivery.");
      return;
    }
    if (!cleanPhone || cleanPhone.length < 10) {
      Alert.alert("Missing Detail", "Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!street.trim()) {
      Alert.alert("Missing Detail", "Please enter your street address / house number.");
      return;
    }
    if (!city.trim() || pincode.replace(/[^0-9]/g, "").length !== 6) {
      Alert.alert("Missing Detail", "Please provide your city and 6-digit pincode.");
      return;
    }
    if (items.length === 0) {
      Alert.alert("Empty Bag", "Your bag is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const idToken = await user.getIdToken();
      const shippingAddress = buildShippingAddress();
      const cartInputs = buildCartInputs();
      const resolvedEmail = user.email || `${cleanPhone}@vedikadivine.com`;

      // 1. Server-verified Cash on Delivery (COD) flow
      if (paymentMethod === "Cash on Delivery") {
        const codRes = await fetch(`${API_BASE_URL}/api/orders/create-cod`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            items: cartInputs,
            shippingAddress,
            userEmail: resolvedEmail,
          }),
        });
        const codRaw = await codRes.text();
        let codData: any = null;
        try {
          codData = codRaw ? JSON.parse(codRaw) : null;
        } catch {
          codData = null;
        }
        if (!codRes.ok || !codData?.order?.id) {
          throw new Error(
            codData?.error || `Failed to place COD order (HTTP ${codRes.status}).`
          );
        }

        const order = codData.order;
        clearCart();
        navigation.replace("OrderSuccess", {
          orderNumber: order.orderNumber,
          total: order.total,
          paymentMethod: order.paymentMethod,
          paymentStatus: "Pending",
          orderId: order.id,
        });
        return;
      }

      // 2. Online Payment via Razorpay SDK (Server computes exact amount & saves Paid order ONLY after verification!)
      const rzpOrderRes = await fetch(`${API_BASE_URL}/api/razorpay/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          items: cartInputs,
          shippingAddress,
          userEmail: resolvedEmail,
        }),
      });

      const rzpRaw = await rzpOrderRes.text();
      let rzpOrderData: any = null;
      try {
        rzpOrderData = rzpRaw ? JSON.parse(rzpRaw) : null;
      } catch {
        rzpOrderData = null;
      }
      if (!rzpOrderRes.ok || !rzpOrderData?.orderId) {
        throw new Error(
          rzpOrderData?.error ||
            `Failed to create Razorpay payment order (HTTP ${rzpOrderRes.status}).`
        );
      }

      const hasNativeRazorpay = Boolean(
        NativeModules.RNRazorpayCheckout ||
          TurboModuleRegistry?.get?.("RNRazorpayCheckout")
      );

      if (hasNativeRazorpay) {
        // Native APK / Development Build uses react-native-razorpay native SDK directly
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const RazorpayCheckout = require("react-native-razorpay").default;
        const paymentResult = await RazorpayCheckout.open({
          description: `Sacred Pooja Samagri (${items.length} item${items.length > 1 ? "s" : ""})`,
          image: "https://www.vedikadivine.com/icon-192x192.png",
          currency: rzpOrderData.currency || "INR",
          key: rzpOrderData.keyId,
          amount: String(rzpOrderData.amount),
          name: "Vedika Divine",
          order_id: rzpOrderData.orderId,
          prefill: {
            email: user.email || `${cleanPhone}@vedikadivine.com`,
            contact: cleanPhone,
            name: fullName.trim(),
          },
          theme: { color: "#D97706" },
        });

        await finalizeOnlineOrder(paymentResult);
      } else {
        // Expo Go runtime uses Razorpay Standard Checkout JS SDK inside WebView modal
        setSubmitting(false);
        setRzpSession({
          keyId: rzpOrderData.keyId,
          orderId: rzpOrderData.orderId,
          amount: rzpOrderData.amount,
          currency: rzpOrderData.currency || "INR",
        });
      }
    } catch (err: any) {
      console.warn("Checkout / Razorpay error:", err);
      const errMsg =
        err?.description ||
        err?.error?.description ||
        err?.message ||
        "Payment was cancelled or failed. Your order was not placed.";
      Alert.alert(
        paymentMethod === "Cash on Delivery"
          ? "Order Could Not Be Placed"
          : "Payment Not Completed",
        errMsg
      );
      setSubmitting(false);
    }
  };

  if (authLoading || !user) {
    return (
      <View style={styles.container}>
        <LuxuryHeader
          title="Royal Checkout"
          subtitle="Account Sign In Required"
          showBack={true}
          onBackPress={() => navigation.goBack()}
        />
        <View style={styles.authGateBox}>
          <ActivityIndicator size="large" color={colors.gold.primary} />
          <Text style={styles.authGateTitle}>Sign In Required</Text>
          <Text style={styles.authGateSub}>
            Please login or create an account to place your order and receive your Order Tracking ID.
          </Text>
          <GoldButton
            title="Sign In / Register"
            icon={<User size={16} color="#FFFFFF" />}
            onPress={() =>
              navigation.navigate("Login", { redirectTo: "Checkout", reason: "checkout" })
            }
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LuxuryHeader
        title="Royal Checkout"
        subtitle="Express Delivery to your Sanctuary"
        showBack={true}
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Shipping Address Section */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <MapPin size={18} color={colors.gold.primary} />
            <Text style={styles.sectionTitle}>1. Delivery Address</Text>
          </View>

          {profile?.addresses && profile.addresses.length > 0 && (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: spacing.sm }}>
              {profile.addresses.map((addr, idx) => {
                const isSelected = street === addr.street && pincode === addr.pincode;
                return (
                  <TouchableOpacity
                    key={idx}
                    onPress={() => {
                      setStreet(addr.street || "");
                      setCity(addr.city || "");
                      setStateName(addr.state || "Uttar Pradesh");
                      setPincode(addr.pincode || "");
                    }}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: borderRadius.full,
                      borderWidth: 1,
                      borderColor: isSelected ? colors.gold.primary : colors.border.light,
                      backgroundColor: isSelected ? colors.gold.surface : colors.background.secondary,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "600",
                        color: isSelected ? colors.gold.dark : colors.text.secondary,
                      }}
                    >
                      {addr.label || addr.city || `Saved Address ${idx + 1}`}
                      {addr.isDefault ? " (Default)" : ""}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <View style={styles.formGroup}>
            <Text style={styles.label}>Recipient Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Maharani Ananya Sharma"
              placeholderTextColor={colors.text.muted}
              value={fullName}
              onChangeText={setFullName}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Contact Phone Number *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 9876543210"
              placeholderTextColor={colors.text.muted}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Flat / House / Street Address *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="e.g. Villa 14, Royal Palm Residency, Civil Lines"
              placeholderTextColor={colors.text.muted}
              value={street}
              onChangeText={setStreet}
              multiline
              numberOfLines={2}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.label}>City *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Lucknow"
                placeholderTextColor={colors.text.muted}
                value={city}
                onChangeText={setCity}
              />
            </View>

            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.label}>Pincode *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 226001"
                placeholderTextColor={colors.text.muted}
                value={pincode}
                onChangeText={setPincode}
                keyboardType="numeric"
                maxLength={6}
              />
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>State</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Uttar Pradesh"
              placeholderTextColor={colors.text.muted}
              value={stateName}
              onChangeText={setStateName}
            />
          </View>
        </View>

        {/* Payment Method Section */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <CreditCard size={18} color={colors.gold.primary} />
            <Text style={styles.sectionTitle}>2. Payment Method</Text>
          </View>

          {/* UPI / Online Option (Razorpay SDK) */}
          <TouchableOpacity
            style={[
              styles.paymentOption,
              paymentMethod === "UPI / Online Payment" && styles.paymentOptionActive,
            ]}
            onPress={() => setPaymentMethod("UPI / Online Payment")}
          >
            <View style={styles.paymentLeft}>
              <View style={styles.radioOuter}>
                {paymentMethod === "UPI / Online Payment" && <View style={styles.radioInner} />}
              </View>
              <CreditCard size={20} color={colors.gold.primary} />
              <View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Text style={styles.paymentTitle}>Online Payment (Razorpay)</Text>
                  <View style={styles.badgeGold}>
                    <Text style={styles.badgeGoldText}>INSTANT</Text>
                  </View>
                </View>
                <Text style={styles.paymentDesc}>UPI, GPay, PhonePe, Paytm, Cards</Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* COD Option */}
          <TouchableOpacity
            style={[
              styles.paymentOption,
              paymentMethod === "Cash on Delivery" && styles.paymentOptionActive,
            ]}
            onPress={() => setPaymentMethod("Cash on Delivery")}
          >
            <View style={styles.paymentLeft}>
              <View style={styles.radioOuter}>
                {paymentMethod === "Cash on Delivery" && <View style={styles.radioInner} />}
              </View>
              <Banknote size={20} color={colors.gold.primary} />
              <View>
                <Text style={styles.paymentTitle}>Cash on Delivery (COD)</Text>
                <Text style={styles.paymentDesc}>Pay securely at your doorstep in cash</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Order Summary Review */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>3. Order Overview</Text>

          <View style={styles.overviewRow}>
            <Text style={styles.overviewLabel}>Items Count:</Text>
            <Text style={styles.overviewValue}>{items.length} sacred items</Text>
          </View>

          <View style={styles.overviewRow}>
            <Text style={styles.overviewLabel}>Subtotal:</Text>
            <Text style={styles.overviewValue}>{formatCurrency(subtotal)}</Text>
          </View>

          <View style={styles.overviewRow}>
            <Text style={styles.overviewLabel}>Delivery Charge:</Text>
            <Text
              style={[
                styles.overviewValue,
                shippingFee === 0 && { color: colors.status.success },
              ]}
            >
              {shippingFee === 0 ? "FREE" : formatCurrency(shippingFee)}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.overviewTotalRow}>
            <Text style={styles.overviewTotalLabel}>Payable Total:</Text>
            <Text style={styles.overviewTotalValue}>{formatCurrency(total)}</Text>
          </View>
        </View>

        {/* Guarantee Badge */}
        <View style={styles.guaranteeBox}>
          <ShieldCheck size={20} color={colors.gold.primary} />
          <Text style={styles.guaranteeText}>
            100% Pure Vedic Pooja Samagri & Authenticity Guaranteed by Vedika Divine.
          </Text>
        </View>

        {/* Action Button */}
        <View style={styles.actionContainer}>
          <GoldButton
            title={
              submitting
                ? paymentMethod === "Cash on Delivery"
                  ? "Securing Order..."
                  : "Verifying Payment..."
                : paymentMethod === "Cash on Delivery"
                ? `Confirm COD Order (${formatCurrency(total)})`
                : `Pay ${formatCurrency(total)} with Razorpay`
            }
            loading={submitting}
            icon={<Lock size={16} color="#FFFFFF" />}
            onPress={handlePlaceOrder}
          />
        </View>
      </ScrollView>

      {rzpSession && (
        <RazorpayCheckoutModal
          visible={Boolean(rzpSession)}
          keyId={rzpSession.keyId}
          orderId={rzpSession.orderId}
          amount={rzpSession.amount}
          currency={rzpSession.currency}
          customerName={fullName.trim()}
          customerEmail={user.email || undefined}
          customerPhone={phone.replace(/[^0-9]/g, "")}
          description={`Vedika Divine Order (${items.length} item${items.length > 1 ? "s" : ""})`}
          onSuccess={(payload) => {
            setRzpSession(null);
            finalizeOnlineOrder(payload);
          }}
          onCancel={(reason) => {
            setRzpSession(null);
            setSubmitting(false);
            Alert.alert(
              "Payment Not Completed",
              reason || "Your online payment was cancelled. No order has been placed."
            );
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  sectionCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text.primary,
  },
  formGroup: {
    marginBottom: spacing.sm,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text.secondary,
    marginBottom: 4,
  },
  input: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    height: 44,
    color: colors.text.primary,
    fontSize: 14,
  },
  textArea: {
    height: 60,
    textAlignVertical: "top",
    paddingTop: 8,
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    marginBottom: spacing.xs,
  },
  paymentOptionActive: {
    borderColor: colors.gold.primary,
    backgroundColor: colors.gold.surface,
  },
  paymentLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingRight: spacing.xs,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.gold.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.gold.primary,
  },
  paymentTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text.primary,
  },
  paymentDesc: {
    fontSize: 11,
    color: colors.text.muted,
  },
  badgeGold: {
    backgroundColor: colors.gold.primary,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: borderRadius.xs,
  },
  badgeGoldText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  overviewRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  overviewLabel: {
    fontSize: 13,
    color: colors.text.secondary,
  },
  overviewValue: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text.primary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.subtle,
    marginVertical: spacing.xs,
  },
  overviewTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  overviewTotalLabel: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.text.primary,
  },
  overviewTotalValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.gold.primary,
  },
  guaranteeBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.gold.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border.gold,
    marginBottom: spacing.md,
  },
  guaranteeText: {
    flex: 1,
    fontSize: 11,
    color: colors.gold.dark,
    lineHeight: 16,
  },
  actionContainer: {
    marginTop: spacing.xs,
  },
  authGateBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
    gap: spacing.md,
  },
  authGateTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.text.primary,
  },
  authGateSub: {
    fontSize: 13,
    color: colors.text.secondary,
    textAlign: "center",
    lineHeight: 19,
  },
});
