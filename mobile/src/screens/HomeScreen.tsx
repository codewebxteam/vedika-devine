import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  RefreshControl,
  Linking,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import {
  Sparkles,
  ShieldCheck,
  Flame,
  ChevronRight,
  Truck,
  ArrowRight,
} from "lucide-react-native";
import { COLORS, SPACING, RADIUS } from "../theme/colors";
import { LuxuryHeader } from "../components/LuxuryHeader";
import { HomeHeroShowcase } from "../components/HomeHeroShowcase";
import { ProductCard } from "../components/ProductCard";
import {
  getProducts,
  getFeaturedProducts,
  getCategories,
  Product,
  Category,
  CATEGORIES,
  APP_CONFIG,
} from "@vedika/backend";

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [categories, setCategories] = useState<Category[]>([...CATEGORIES]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const [fetchedCategories, fetchedFeatured, allProducts] = await Promise.all([
        getCategories(),
        getFeaturedProducts(8),
        getProducts(),
      ]);

      if (fetchedCategories && fetchedCategories.length > 0) {
        setCategories(fetchedCategories);
      } else {
        setCategories([...CATEGORIES]);
      }

      if (fetchedFeatured && fetchedFeatured.length > 0) {
        setFeaturedProducts(fetchedFeatured);
      } else {
        setFeaturedProducts(allProducts.slice(0, 8));
      }
    } catch (e) {
      console.warn("Error loading home data:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleWhatsAppSupport = () => {
    Linking.openURL(
      `https://wa.me/91${APP_CONFIG.PHONE_RAW}?text=${encodeURIComponent(
        "Namaste Vedika Divine, I have an enquiry regarding sacred pooja samagri."
      )}`
    );
  };

  return (
    <View style={styles.container}>
      <LuxuryHeader />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
            tintColor={COLORS.gold}
          />
        }
      >
        {/* 1. Royal Temple Arch & Gold Halo Hero Showcase */}
        <HomeHeroShowcase
          onExplorePress={() =>
            navigation.navigate("ShopTab", {
              categorySlug: "all",
              filterNonce: Date.now(),
            })
          }
          onWhatsAppPress={handleWhatsAppSupport}
        />

        {/* 2. Trust Badges Row (Matches Website Reassurance) */}
        <View style={styles.trustRow}>
          <View style={styles.trustItem}>
            <Truck size={14} color={COLORS.gold} />
            <Text style={styles.trustText}>
              Free Delivery ₹{APP_CONFIG.FREE_SHIPPING_THRESHOLD}+
            </Text>
          </View>
          <View style={styles.trustDivider} />
          <View style={styles.trustItem}>
            <Flame size={14} color={COLORS.gold} />
            <Text style={styles.trustText}>100% Pure Vedic</Text>
          </View>
          <View style={styles.trustDivider} />
          <View style={styles.trustItem}>
            <ShieldCheck size={14} color={COLORS.gold} />
            <Text style={styles.trustText}>Online & COD</Text>
          </View>
        </View>

        {/* 3. Shop by Real Category Carousel (Matches Website CategoryPills) */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTag}>CURATED COLLECTIONS</Text>
            <Text style={styles.sectionTitle}>Shop by Sacred Category</Text>
          </View>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("ShopTab", {
                categorySlug: "all",
                filterNonce: Date.now(),
              })
            }
            style={styles.viewAllRow}
          >
            <Text style={styles.viewAllText}>Explore All</Text>
            <ChevronRight size={14} color={COLORS.goldDark} />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={styles.categoryCard}
              activeOpacity={0.82}
              onPress={() =>
                navigation.navigate("ShopTab", {
                  categorySlug: cat.slug,
                  filterNonce: Date.now(),
                })
              }
            >
              <View style={styles.categoryImageBox}>
                {cat.image ? (
                  <Image
                    source={{ uri: cat.image }}
                    style={styles.categoryImage}
                    resizeMode="contain"
                  />
                ) : (
                  <Sparkles size={28} color={COLORS.gold} />
                )}
              </View>
              <View style={styles.categoryFooter}>
                <Text style={styles.categoryName} numberOfLines={2}>
                  {cat.name}
                </Text>
                <Text style={styles.categoryAction}>Shop Collection →</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* 4. Featured Sacred Collections Grid (Matches Website HomePage) */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTag}>VEDIC PURITY & CONSECRATION</Text>
            <Text style={styles.sectionTitle}>Featured Sacred Offerings</Text>
          </View>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("ShopTab", {
                categorySlug: "all",
                filterNonce: Date.now(),
              })
            }
            style={styles.viewAllRow}
          >
            <Text style={styles.viewAllText}>View Catalog</Text>
            <ChevronRight size={14} color={COLORS.goldDark} />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={COLORS.gold} />
            <Text style={styles.loadingText}>Loading sacred catalog...</Text>
          </View>
        ) : (
          <View style={styles.productsGrid}>
            {featuredProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod as any} />
            ))}
          </View>
        )}

        {/* 5. Wholesale & Dealer Partner Card (Matches Website Wholesale Banner) */}
        <View style={styles.dealerBanner}>
          <Text style={styles.dealerTag}>WHOLESALE & DISTRIBUTOR NETWORK</Text>
          <Text style={styles.dealerTitle}>Become a Vedika Divine Partner</Text>
          <Text style={styles.dealerSub}>
            Direct factory pricing on master cartons (24/48 units) for Pooja Bhandars, Ashrams & Regional Distributors across India.
          </Text>
          <TouchableOpacity
            style={styles.dealerBtn}
            onPress={() => navigation.navigate("Wholesale")}
            activeOpacity={0.8}
          >
            <Text style={styles.dealerBtnText}>Explore Wholesale Cartons</Text>
            <ArrowRight size={14} color="#FFFFFF" strokeWidth={2.5} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: SPACING.huge,
  },
  trustRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    marginHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  trustItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  trustText: {
    fontSize: 10,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  trustDivider: {
    width: 1,
    height: 14,
    backgroundColor: COLORS.border,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  sectionTag: {
    fontSize: 9,
    fontWeight: "800",
    color: COLORS.goldDark,
    letterSpacing: 1,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  viewAllRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  viewAllText: {
    fontSize: 11,
    color: COLORS.goldDark,
    fontWeight: "700",
  },
  categoryScroll: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  categoryCard: {
    width: 132,
    borderRadius: RADIUS.lg,
    overflow: "hidden",
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    shadowColor: "#D97706",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  categoryImageBox: {
    width: "100%",
    height: 98,
    backgroundColor: COLORS.cardSecondary,
    padding: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryImage: {
    width: "100%",
    height: "100%",
  },
  categoryFooter: {
    padding: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: "#FFFFFF",
    justifyContent: "space-between",
    minHeight: 54,
  },
  categoryName: {
    color: COLORS.textPrimary,
    fontSize: 11,
    fontWeight: "700",
    lineHeight: 14,
  },
  categoryAction: {
    color: COLORS.goldDark,
    fontSize: 9,
    fontWeight: "800",
    marginTop: 4,
  },
  loadingBox: {
    paddingVertical: SPACING.huge,
    alignItems: "center",
    gap: 8,
  },
  loadingText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  productsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
  },
  dealerBanner: {
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "rgba(217, 119, 6, 0.3)",
    marginTop: SPACING.md,
    shadowColor: "#D97706",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  dealerTag: {
    fontSize: 9,
    fontWeight: "800",
    color: COLORS.goldDark,
    letterSpacing: 1,
    marginBottom: 4,
  },
  dealerTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },
  dealerSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
    marginTop: 4,
    marginBottom: SPACING.md,
  },
  dealerBtn: {
    backgroundColor: "#1C1917",
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  dealerBtnText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 12,
  },
});
