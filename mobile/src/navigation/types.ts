import { NavigatorScreenParams } from "@react-navigation/native";

export type MainTabParamList = {
  HomeTab: undefined;
  ShopTab: { categorySlug?: string; searchQuery?: string; filterNonce?: number } | undefined;
  CartTab: undefined;
  OrdersTab: undefined;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  ProductDetail: { productId: string; productTitle?: string };
  Checkout: undefined;
  OrderSuccess: {
    orderNumber: string;
    total: number;
    paymentMethod: string;
    paymentStatus?: "Pending" | "Paid" | "Failed";
    razorpayPaymentId?: string;
    shopPhone?: string;
    shopName?: string;
    orderId?: string;
  };
  TrackOrder: { orderNumber?: string } | undefined;
  Wishlist: undefined;
  SavedAddresses: undefined;
  Login: { redirectTo?: "Checkout" | "MainTabs"; reason?: "cart" | "checkout" } | undefined;
  Register: { redirectTo?: "Checkout" | "MainTabs"; reason?: "cart" | "checkout" } | undefined;
  Contact: undefined;
  Wholesale: undefined;

  // Distributor / Dealer Portal
  DealerDashboard: undefined;
  DealerPOS: { initialShop?: any } | undefined;
  DealerShops: undefined;
  DealerCommission: undefined;
};
