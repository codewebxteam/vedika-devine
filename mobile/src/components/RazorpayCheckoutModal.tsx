import React, { useMemo } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Linking,
} from "react-native";
import { WebView, WebViewMessageEvent } from "react-native-webview";
import { SafeAreaView } from "react-native-safe-area-context";
import { X, ShieldCheck } from "lucide-react-native";
import { colors, spacing } from "../theme/colors";
import { API_BASE_URL } from "../config/api";

export interface RazorpaySuccessPayload {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface RazorpayCheckoutModalProps {
  visible: boolean;
  keyId: string;
  orderId: string;
  amount: number; // in paise
  currency: string;
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  description?: string;
  onSuccess: (payload: RazorpaySuccessPayload) => void;
  onCancel: (reason?: string) => void;
}

/**
 * Renders Razorpay Standard Checkout Web SDK inside an in-app modal.
 * Used seamlessly in Expo Go where native RNRazorpayCheckout binaries aren't compiled in,
 * while compiled APK / Dev Builds invoke react-native-razorpay native SDK directly.
 */
export const RazorpayCheckoutModal: React.FC<RazorpayCheckoutModalProps> = ({
  visible,
  keyId,
  orderId,
  amount,
  currency,
  customerName,
  customerEmail,
  customerPhone,
  description = "Sacred Pooja Samagri Order",
  onSuccess,
  onCancel,
}) => {
  const htmlContent = useMemo(() => {
    const config = JSON.stringify({
      key: keyId,
      amount,
      currency: currency || "INR",
      name: "Vedika Divine",
      description,
      image: "https://www.vedikadivine.com/icon-192x192.png",
      order_id: orderId,
      prefill: {
        name: customerName,
        email: customerEmail || "",
        contact: customerPhone.startsWith("+") ? customerPhone : `+91${customerPhone.replace(/[^0-9]/g, "")}`,
      },
      theme: {
        color: "#D97706",
      },
    });

    return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <title>Vedika Divine Secure Payment</title>
    <style>
      body {
        margin: 0;
        padding: 0;
        background: #FFFDF9;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        color: #1C1917;
      }
      .loader {
        width: 40px;
        height: 40px;
        border: 3px solid #F3E8D8;
        border-top-color: #D97706;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
        margin-bottom: 14px;
      }
      @keyframes spin { to { transform: rotate(360deg); } }
      p { font-size: 14px; font-weight: 600; margin: 0; }
      span { font-size: 12px; color: #78716C; margin-top: 6px; }
    </style>
  </head>
  <body>
    <div class="loader"></div>
    <p>Opening Razorpay Checkout...</p>
    <span>Please complete your payment securely</span>
    <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
    <script>
      (function () {
        function post(data) {
          if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
            window.ReactNativeWebView.postMessage(JSON.stringify(data));
          }
        }
        window.addEventListener("load", function () {
          if (typeof window.Razorpay === "undefined") {
            post({ event: "PAYMENT_FAILED", error: "Failed to load Razorpay SDK. Check internet connection." });
            return;
          }
          try {
            var options = ${config};
            options.handler = function (response) {
              post({ event: "PAYMENT_SUCCESS", payload: response });
            };
            options.modal = {
              ondismiss: function () {
                post({ event: "PAYMENT_CANCELLED", error: "Payment cancelled by user." });
              }
            };
            var rzp = new window.Razorpay(options);
            rzp.on("payment.failed", function (resp) {
              var msg = (resp && resp.error && resp.error.description) || "Payment failed.";
              post({ event: "PAYMENT_FAILED", error: msg });
            });
            rzp.open();
          } catch (err) {
            post({ event: "PAYMENT_FAILED", error: (err && err.message) || "Unable to open Razorpay Checkout." });
          }
        });
      })();
    </script>
  </body>
</html>`;
  }, [keyId, orderId, amount, currency, customerName, customerEmail, customerPhone, description]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.event === "PAYMENT_SUCCESS" && data.payload) {
        onSuccess(data.payload as RazorpaySuccessPayload);
      } else if (data.event === "PAYMENT_CANCELLED") {
        onCancel(data.error || "Payment cancelled. Your order has not been placed.");
      } else if (data.event === "PAYMENT_FAILED") {
        onCancel(data.error || "Payment failed. Your order has not been placed.");
      }
    } catch {
      onCancel("Unexpected payment response.");
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={() => onCancel("Payment cancelled.")}
    >
      <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <ShieldCheck size={18} color={colors.status.success} />
            <Text style={styles.headerTitle}>Razorpay Secure Checkout</Text>
          </View>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => onCancel("Payment cancelled by user.")}
          >
            <X size={20} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        <WebView
          originWhitelist={["*"]}
          source={{ html: htmlContent, baseUrl: API_BASE_URL }}
          onMessage={handleMessage}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color={colors.gold.primary} />
            </View>
          )}
          onShouldStartLoadWithRequest={(req) => {
            const url = req.url || "";
            if (
              url.startsWith("upi://") ||
              url.startsWith("tez://") ||
              url.startsWith("gpay://") ||
              url.startsWith("phonepe://") ||
              url.startsWith("paytmmp://") ||
              url.startsWith("bhim://") ||
              url.startsWith("credpay://") ||
              url.startsWith("intent://")
            ) {
              Linking.openURL(url).catch(() => {});
              return false;
            }
            return true;
          }}
        />
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFDF9",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: "#F3E8D8",
    backgroundColor: "#FFFFFF",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text.primary,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: "#FAF6F0",
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#FFFDF9",
    justifyContent: "center",
    alignItems: "center",
  },
});
