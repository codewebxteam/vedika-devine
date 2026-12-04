import React from "react";
import { View, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../theme/colors";

/**
 * Computes a strict bottom safe inset that respects the device's system
 * navigation bar (3-button bar or gesture pill) and enforces a generous
 * minimum cushion on Android edge-to-edge screens.
 */
export function useStrictBottomInset(): number {
  const insets = useSafeAreaInsets();
  const minPad = Platform.OS === "android" ? 20 : 10;
  return Math.max(insets.bottom || 0, minPad);
}

/**
 * Wraps full-screen stack pages so no content, button, or footer can ever
 * slide behind the phone's system navigation bar.
 */
export function withStrictBottomSafeArea<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  backgroundColor: string = colors.background.primary
): React.FC<P> {
  const SafeWrapped: React.FC<P> = (props) => {
    const bottomSafe = useStrictBottomInset();
    return (
      <View style={{ flex: 1, backgroundColor, paddingBottom: bottomSafe }}>
        <WrappedComponent {...props} />
      </View>
    );
  };
  SafeWrapped.displayName = `SafeBottom(${
    WrappedComponent.displayName || WrappedComponent.name || "Screen"
  })`;
  return SafeWrapped;
}
