import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS, RADIUS, SPACING } from "../theme/colors";

interface OrderStatusBadgeProps {
  status: string;
}

export const OrderStatusBadge: React.FC<OrderStatusBadgeProps> = ({ status }) => {
  const getBadgeStyle = () => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return {
          bg: "#ECFDF5",
          border: "#10B981",
          text: "#065F46",
        };
      case "shipped":
        return {
          bg: "#EFF6FF",
          border: "#3B82F6",
          text: "#1D4ED8",
        };
      case "processing":
      case "confirmed":
        return {
          bg: "#FFFBEB",
          border: "#F59E0B",
          text: "#B45309",
        };
      case "cancelled":
        return {
          bg: "#FEF2F2",
          border: "#EF4444",
          text: "#B91C1C",
        };
      default:
        return {
          bg: "#F5F5F4",
          border: "#D6D3D1",
          text: "#44403C",
        };
    }
  };

  const badge = getBadgeStyle();

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: badge.bg,
          borderColor: badge.border,
        },
      ]}
    >
      <Text style={[styles.text, { color: badge.text }]}>
        {status || "Confirmed"}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
