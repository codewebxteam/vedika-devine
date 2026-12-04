import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, {
  Path,
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  RadialGradient,
  Stop,
  G,
} from "react-native-svg";
import {
  Sparkles,
  ArrowRight,
  MessageCircle,
  Play,
  Flame,
  X,
  ShieldCheck,
} from "lucide-react-native";
import { COLORS, SPACING, RADIUS } from "../theme/colors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const HERO_IMAGE = require("../../assets/hero.png");

interface HomeHeroShowcaseProps {
  onExplorePress: () => void;
  onWhatsAppPress: () => void;
}

export const HomeHeroShowcase: React.FC<HomeHeroShowcaseProps> = ({
  onExplorePress,
  onWhatsAppPress,
}) => {
  const [storyModalOpen, setStoryModalOpen] = useState(false);

  const stageWidth = Math.min(SCREEN_WIDTH - 24, 410);
  const archHeight = Math.round(stageWidth * 0.72);

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={["#FFFDF9", "#FEF7E7", "#FAF0D7"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradientCanvas}
      >
        {/* Subtle Corner Botanical Leaves (Top-Left & Top-Right) */}
        <Svg
          width={96}
          height={96}
          viewBox="0 0 120 120"
          style={styles.topLeftFoliage}
          pointerEvents="none"
        >
          <Path
            d="M-6 8 Q 34 34 48 82"
            stroke="#58684C"
            strokeWidth={2}
            strokeOpacity={0.45}
            fill="none"
          />
          <Path
            d="M14 22 C 2 8 28 -2 38 14 C 48 28 24 38 14 22 Z"
            fill="#697C5B"
            fillOpacity={0.35}
          />
          <Path
            d="M34 48 C 20 34 46 22 58 38 C 70 54 46 64 34 48 Z"
            fill="#58684C"
            fillOpacity={0.3}
          />
        </Svg>

        <Svg
          width={96}
          height={96}
          viewBox="0 0 120 120"
          style={styles.topRightFoliage}
          pointerEvents="none"
        >
          <Path
            d="M126 12 Q 86 38 72 86"
            stroke="#58684C"
            strokeWidth={2}
            strokeOpacity={0.45}
            fill="none"
          />
          <Path
            d="M106 24 C 118 10 92 0 82 16 C 72 30 96 40 106 24 Z"
            fill="#697C5B"
            fillOpacity={0.35}
          />
          <Path
            d="M86 52 C 100 38 74 26 62 42 C 50 58 74 68 86 52 Z"
            fill="#58684C"
            fillOpacity={0.3}
          />
        </Svg>

        {/* Sacred Top Capsule Tag */}
        <View style={styles.topTextSection}>
          <View style={styles.pillBadge}>
            <Sparkles size={11} color={COLORS.gold} fill={COLORS.gold} />
            <Text style={styles.pillText}>SACRED POOJA SAMAGRI & DIVINE LIVING</Text>
          </View>

          {/* Editorial Luxury Heading with Golden Swoosh Underline */}
          <Text style={styles.heroHeading}>
            Sanctify Your{" "}
            <Text style={styles.heroHeadingGold}>Mandir</Text>
          </Text>
          <Svg
            width={150}
            height={12}
            viewBox="0 0 220 14"
            style={styles.titleSwoosh}
          >
            <Defs>
              <SvgLinearGradient id="swooshGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="0%" stopColor="#D97706" stopOpacity="0.25" />
                <Stop offset="50%" stopColor="#D97706" stopOpacity="1" />
                <Stop offset="100%" stopColor="#92400E" stopOpacity="0.4" />
              </SvgLinearGradient>
            </Defs>
            <Path
              d="M4 10 C 60 2, 160 2, 216 9"
              stroke="url(#swooshGrad)"
              strokeWidth={3.2}
              strokeLinecap="round"
              fill="none"
            />
          </Svg>

          <Text style={styles.heroSubtext}>
            Pure Bhimseni Kapur, Cow Ghee Diyas, 51-Herb Hawan Samagri, Bamboo-Free Dhoop & Temple Candles.
          </Text>
        </View>

        {/* Centerpiece: Royal Temple Arch & Triple Concentric Gold Halo */}
        <View style={[styles.stageContainer, { width: stageWidth, height: archHeight + 22 }]}>
          <Svg
            width={stageWidth}
            height={archHeight}
            viewBox="0 0 360 265"
            style={styles.archSvg}
            pointerEvents="none"
          >
            <Defs>
              <RadialGradient id="haloSpotlight" cx="50%" cy="48%" r="48%">
                <Stop offset="0%" stopColor="#FDE68A" stopOpacity="0.72" />
                <Stop offset="55%" stopColor="#FCD34D" stopOpacity="0.22" />
                <Stop offset="100%" stopColor="#FFFDF9" stopOpacity="0" />
              </RadialGradient>
              <SvgLinearGradient id="archGoldStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor="#B45309" />
                <Stop offset="35%" stopColor="#ECC95F" />
                <Stop offset="65%" stopColor="#D4AF37" />
                <Stop offset="100%" stopColor="#92400E" />
              </SvgLinearGradient>
              <SvgLinearGradient id="archInteriorFill" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.95" />
                <Stop offset="65%" stopColor="#FEF3C7" stopOpacity="0.45" />
                <Stop offset="100%" stopColor="#F5EAD3" stopOpacity="0.25" />
              </SvgLinearGradient>
            </Defs>

            {/* Warm Radiant Halo Spotlight */}
            <Circle cx="180" cy="128" r="126" fill="url(#haloSpotlight)" />

            {/* Outer Scalloped Vedic Temple Mihrab/Torana Arch */}
            <Path
              d="M 46 250 L 46 130 C 46 66, 98 30, 152 16 C 166 12, 174 6, 180 2 C 186 6, 194 12, 208 16 C 262 30, 314 66, 314 130 L 314 250 Z"
              fill="url(#archInteriorFill)"
              stroke="url(#archGoldStroke)"
              strokeWidth={2.2}
            />

            {/* Inner Temple Arch Filigree Line */}
            <Path
              d="M 56 246 L 56 132 C 56 74, 104 40, 154 27 C 167 23, 174 18, 180 14 C 186 18, 193 23, 206 27 C 256 40, 304 74, 304 132 L 304 246"
              fill="none"
              stroke="#D4AF37"
              strokeWidth={1}
              strokeOpacity={0.55}
            />

            {/* Triple Concentric Gold Halo Rings behind Product Showcase */}
            <G>
              <Circle
                cx="180"
                cy="132"
                r="102"
                fill="none"
                stroke="#D4AF37"
                strokeWidth={2}
                strokeOpacity={0.65}
              />
              <Circle
                cx="180"
                cy="132"
                r="88"
                fill="none"
                stroke="#ECC95F"
                strokeWidth={1.3}
                strokeDasharray="4 6"
                strokeOpacity={0.75}
              />
              <Circle
                cx="180"
                cy="132"
                r="72"
                fill="none"
                stroke="#F59E0B"
                strokeWidth={1}
                strokeOpacity={0.35}
              />
            </G>

            {/* Sacred Kalash / Crown Dot at Arch Apex */}
            <Circle cx="180" cy="14" r="3" fill="#D4AF37" />
          </Svg>

          {/* Subtle Floating Sparkles around the Halo */}
          <Text style={styles.sparkleLeft}>✦</Text>
          <Text style={styles.sparkleRight}>✦</Text>

          {/* Marble Altar Pedestal Base */}
          <LinearGradient
            colors={["#FFFFFF", "#F8F1E4", "#EFE3CC"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.pedestalBase}
          >
            <View style={styles.pedestalGoldRim} />
          </LinearGradient>

          {/* Hero Sacred Product Composition Image (Exact Website hero.png) */}
          <Image
            source={HERO_IMAGE}
            style={[
              styles.heroImage,
              { width: stageWidth * 0.88, height: archHeight * 0.84 },
            ]}
            resizeMode="contain"
          />

          {/* Floating Glassmorphic Altar Highlight Pill + Watch Craft Trigger */}
          <TouchableOpacity
            style={styles.floatingStoryCard}
            onPress={() => setStoryModalOpen(true)}
            activeOpacity={0.88}
          >
            <View style={styles.storyPlayCircle}>
              <Play size={11} color="#F59E0B" fill="#F59E0B" style={{ marginLeft: 1 }} />
            </View>
            <View style={styles.storyTextBox}>
              <Text style={styles.storyTitle} numberOfLines={1}>
                Vanilla Dream • Pooja Kit
              </Text>
              <Text style={styles.storySub} numberOfLines={1}>
                Tap for Kushinagar Craft Story
              </Text>
            </View>
            <View style={styles.purityTag}>
              <Flame size={10} color={COLORS.goldDark} />
              <Text style={styles.purityTagText}>VEDIC</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Primary Action Buttons */}
        <View style={styles.ctaRow}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={onExplorePress}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryBtnText}>Shop Sacred Catalog</Text>
            <View style={styles.primaryArrowBubble}>
              <ArrowRight size={13} color="#1C1917" strokeWidth={3} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={onWhatsAppPress}
            activeOpacity={0.85}
          >
            <MessageCircle size={16} color={COLORS.whatsapp} />
            <Text style={styles.secondaryBtnText}>WhatsApp</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom 3D Golden Ribbon Transition Curve */}
        <Svg
          width="100%"
          height={24}
          viewBox="0 0 400 28"
          preserveAspectRatio="none"
          style={styles.bottomRibbon}
        >
          <Defs>
            <SvgLinearGradient id="ribbonGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#B45309" stopOpacity="0.45" />
              <Stop offset="50%" stopColor="#D4AF37" stopOpacity="0.95" />
              <Stop offset="100%" stopColor="#92400E" stopOpacity="0.45" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d="M 0 18 C 90 4, 160 26, 240 12 C 310 0, 360 18, 400 8 L 400 28 L 0 28 Z"
            fill="#FFFDF9"
          />
          <Path
            d="M 0 18 C 90 4, 160 26, 240 12 C 310 0, 360 18, 400 8"
            stroke="url(#ribbonGold)"
            strokeWidth={2}
            fill="none"
          />
        </Svg>
      </LinearGradient>

      {/* Kushinagar Craftsmanship Story Modal */}
      <Modal
        visible={storyModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setStoryModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setStoryModalOpen(false)}
            >
              <X size={18} color={COLORS.textPrimary} />
            </TouchableOpacity>

            <View style={styles.modalHeaderRow}>
              <View style={styles.modalIconBox}>
                <Flame size={18} color="#F59E0B" fill="#F59E0B" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Sacred Vedic Craftsmanship</Text>
                <Text style={styles.modalSubtitle}>
                  M/S RMPG Vedika Divine Home Industries
                </Text>
              </View>
            </View>

            <View style={styles.modalImageStage}>
              <Image
                source={HERO_IMAGE}
                style={styles.modalImage}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.modalBodyText}>
              Handcrafted in small batches at Kushinagar, Uttar Pradesh with 100% pure Bhimseni kapur, consecrated cow ghee wicks, 51-herb hawan samagri, and clean soy wax candles.
            </Text>

            <View style={styles.modalBadgeRow}>
              <ShieldCheck size={14} color={COLORS.goldDark} />
              <Text style={styles.modalBadgeText}>
                Zero Synthetic Adulteration • Temple & Home Grade
              </Text>
            </View>

            <TouchableOpacity
              style={styles.modalCtaBtn}
              onPress={() => {
                setStoryModalOpen(false);
                onExplorePress();
              }}
            >
              <Text style={styles.modalCtaText}>Explore Full Collection</Text>
              <ArrowRight size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    marginBottom: SPACING.md,
  },
  gradientCanvas: {
    paddingTop: SPACING.md,
    position: "relative",
    overflow: "hidden",
  },
  topLeftFoliage: {
    position: "absolute",
    top: -4,
    left: -6,
  },
  topRightFoliage: {
    position: "absolute",
    top: -4,
    right: -6,
  },
  topTextSection: {
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    zIndex: 2,
  },
  pillBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    shadowColor: "#D97706",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 1,
    marginBottom: SPACING.sm,
  },
  pillText: {
    fontSize: 9.5,
    fontWeight: "800",
    color: COLORS.goldDark,
    letterSpacing: 0.7,
  },
  heroHeading: {
    fontSize: 27,
    fontWeight: "900",
    color: COLORS.textPrimary,
    textAlign: "center",
    letterSpacing: -0.4,
    lineHeight: 32,
  },
  heroHeadingGold: {
    color: COLORS.gold,
  },
  titleSwoosh: {
    marginTop: 1,
    marginBottom: SPACING.xs,
  },
  heroSubtext: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 16.5,
    maxWidth: 330,
  },
  stageContainer: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: SPACING.sm,
    position: "relative",
  },
  archSvg: {
    position: "absolute",
    top: 0,
    alignSelf: "center",
  },
  sparkleLeft: {
    position: "absolute",
    top: 32,
    left: 24,
    fontSize: 14,
    color: "rgba(217, 119, 6, 0.55)",
  },
  sparkleRight: {
    position: "absolute",
    top: 44,
    right: 26,
    fontSize: 16,
    color: "rgba(217, 119, 6, 0.45)",
  },
  pedestalBase: {
    position: "absolute",
    bottom: 18,
    width: "86%",
    height: 26,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: "rgba(212, 175, 55, 0.45)",
    shadowColor: "#92400E",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 3,
    overflow: "hidden",
  },
  pedestalGoldRim: {
    height: 2,
    width: "100%",
    backgroundColor: "rgba(212, 175, 55, 0.5)",
  },
  heroImage: {
    marginBottom: 22,
    zIndex: 3,
  },
  floatingStoryCard: {
    position: "absolute",
    bottom: 0,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    paddingVertical: 6,
    paddingHorizontal: 10,
    shadowColor: "#1C1917",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 5,
    maxWidth: "92%",
  },
  storyPlayCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#1C1917",
    alignItems: "center",
    justifyContent: "center",
  },
  storyTextBox: {
    flexShrink: 1,
    paddingRight: 2,
  },
  storyTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },
  storySub: {
    fontSize: 9.5,
    color: COLORS.textMuted,
    fontWeight: "500",
  },
  purityTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: COLORS.goldLighter,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  purityTagText: {
    fontSize: 8.5,
    fontWeight: "900",
    color: COLORS.goldDark,
    letterSpacing: 0.4,
  },
  ctaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
    zIndex: 4,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: "#1C1917",
    borderRadius: RADIUS.full,
    paddingVertical: 11,
    paddingHorizontal: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  primaryArrowBubble: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#F59E0B",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtn: {
    backgroundColor: "#FFFFFF",
    borderRadius: RADIUS.full,
    paddingVertical: 11,
    paddingHorizontal: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  secondaryBtnText: {
    color: COLORS.textPrimary,
    fontSize: 12.5,
    fontWeight: "800",
  },
  bottomRibbon: {
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(28, 25, 23, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.lg,
  },
  modalCard: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    padding: SPACING.lg,
    position: "relative",
  },
  modalCloseBtn: {
    position: "absolute",
    top: SPACING.md,
    right: SPACING.md,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  modalHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    paddingRight: SPACING.xl,
    marginBottom: SPACING.md,
  },
  modalIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#1C1917",
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },
  modalSubtitle: {
    fontSize: 11,
    color: COLORS.goldDark,
    fontWeight: "600",
    marginTop: 1,
  },
  modalImageStage: {
    backgroundColor: "#FAF3E3",
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  modalImage: {
    width: "100%",
    height: 170,
  },
  modalBodyText: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: SPACING.sm,
  },
  modalBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.goldLighter,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
  },
  modalBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.goldDark,
    flex: 1,
  },
  modalCtaBtn: {
    backgroundColor: "#1C1917",
    borderRadius: RADIUS.full,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  modalCtaText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 13,
  },
});
