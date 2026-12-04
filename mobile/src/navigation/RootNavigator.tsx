import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { RootStackParamList } from "./types";
import { BottomTabNavigator } from "./BottomTabNavigator";
import { colors } from "../theme/colors";
import { ProductDetailScreen } from "../screens/ProductDetailScreen";
import { CheckoutScreen } from "../screens/CheckoutScreen";
import { OrderSuccessScreen } from "../screens/OrderSuccessScreen";
import { TrackOrderScreen } from "../screens/TrackOrderScreen";
import { WishlistScreen } from "../screens/WishlistScreen";
import { SavedAddressesScreen } from "../screens/SavedAddressesScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { RegisterScreen } from "../screens/RegisterScreen";
import { ContactScreen } from "../screens/ContactScreen";
import { WholesaleScreen } from "../screens/WholesaleScreen";

// Dealer Field POS Screens
import { DealerDashboardScreen } from "../screens/dealer/DealerDashboardScreen";
import { DealerPOSScreen } from "../screens/dealer/DealerPOSScreen";
import { DealerShopsScreen } from "../screens/dealer/DealerShopsScreen";
import { DealerCommissionScreen } from "../screens/dealer/DealerCommissionScreen";
import { withStrictBottomSafeArea } from "../components/SafeBottomBoundary";

const SafeCheckoutScreen = withStrictBottomSafeArea(CheckoutScreen);
const SafeTrackOrderScreen = withStrictBottomSafeArea(TrackOrderScreen);
const SafeWishlistScreen = withStrictBottomSafeArea(WishlistScreen);
const SafeSavedAddressesScreen = withStrictBottomSafeArea(SavedAddressesScreen);
const SafeLoginScreen = withStrictBottomSafeArea(LoginScreen);
const SafeRegisterScreen = withStrictBottomSafeArea(RegisterScreen);
const SafeContactScreen = withStrictBottomSafeArea(ContactScreen);
const SafeWholesaleScreen = withStrictBottomSafeArea(WholesaleScreen);
const SafeDealerDashboardScreen = withStrictBottomSafeArea(DealerDashboardScreen);
const SafeDealerPOSScreen = withStrictBottomSafeArea(DealerPOSScreen);
const SafeDealerShopsScreen = withStrictBottomSafeArea(DealerShopsScreen);
const SafeDealerCommissionScreen = withStrictBottomSafeArea(DealerCommissionScreen);

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="MainTabs"
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: colors.background.primary },
      }}
    >
      <Stack.Screen name="MainTabs" component={BottomTabNavigator} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
      <Stack.Screen name="Checkout" component={SafeCheckoutScreen} />
      <Stack.Screen
        name="OrderSuccess"
        component={OrderSuccessScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen name="TrackOrder" component={SafeTrackOrderScreen} />
      <Stack.Screen name="Wishlist" component={SafeWishlistScreen} />
      <Stack.Screen name="SavedAddresses" component={SafeSavedAddressesScreen} />
      <Stack.Screen name="Login" component={SafeLoginScreen} />
      <Stack.Screen name="Register" component={SafeRegisterScreen} />
      <Stack.Screen name="Contact" component={SafeContactScreen} />
      <Stack.Screen name="Wholesale" component={SafeWholesaleScreen} />

      {/* Distributor / Dealer Portal Stack */}
      <Stack.Screen name="DealerDashboard" component={SafeDealerDashboardScreen} />
      <Stack.Screen name="DealerPOS" component={SafeDealerPOSScreen} />
      <Stack.Screen name="DealerShops" component={SafeDealerShopsScreen} />
      <Stack.Screen name="DealerCommission" component={SafeDealerCommissionScreen} />
    </Stack.Navigator>
  );
};
