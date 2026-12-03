// Royal Ivory & Warm Gold Light Luxury Color Palette for Vedika Divine Mobile App (Matches Website)

export const colors = {
  background: {
    primary: "#FFFDF9",   // Pure auspicious warm ivory temple background (website default)
    secondary: "#FFFFFF", // Clean pure white
    card: "#FFFFFF",      // Clean card surface
    surface: "#FAF6F0",   // Soft warm gold-tinted surface
  },
  gold: {
    primary: "#D97706",   // Warm amber gold (amber-600)
    light: "#F59E0B",    // Radiant bright gold (amber-500)
    lighter: "#FEF3C7",  // Soft champagne gold (amber-100)
    dark: "#92400E",     // Deep Vedic bronze gold (amber-800)
    surface: "rgba(217, 119, 6, 0.08)",
    glow: "rgba(217, 119, 6, 0.18)",
  },
  text: {
    primary: "#1C1917",   // Stone 900 (deep black/charcoal for highest contrast & readability)
    secondary: "#44403C", // Stone 700 (rich secondary text)
    muted: "#78716C",     // Stone 500 (clear readable neutral)
    tertiary: "#A8A29E",  // Stone 400 (subtle hint/caption)
    dim: "#A8A29E",
  },
  status: {
    success: "#059669",   // Emerald 600
    error: "#DC2626",     // Red 600
    warning: "#D97706",   // Amber 600
    info: "#2563EB",      // Blue 600
  },
  border: {
    subtle: "#F3E8D8",    // Warm soft amber-ivory border
    light: "#E7E5E4",     // Stone 200
    gold: "rgba(217, 119, 6, 0.35)",
  },
};

export const COLORS = {
  background: colors.background.primary, // #FFFDF9
  card: colors.background.card,          // #FFFFFF
  cardSecondary: "#FAF6F0",             // Soft ivory beige
  surface: colors.background.surface,    // #FAF6F0
  gold: colors.gold.primary,            // #D97706
  goldLight: colors.gold.light,          // #F59E0B
  goldLighter: colors.gold.lighter,      // #FEF3C7
  goldDark: colors.gold.dark,            // #92400E
  goldGlow: colors.gold.glow,
  textPrimary: colors.text.primary,      // #1C1917
  textSecondary: colors.text.secondary,  // #44403C
  textMuted: colors.text.muted,          // #78716C
  textDim: colors.text.tertiary,         // #A8A29E
  success: colors.status.success,        // #059669
  successBg: "#ECFDF5",                  // Emerald 50
  error: colors.status.error,            // #DC2626
  errorBg: "#FEF2F2",                    // Rose 50
  warning: colors.status.warning,        // #D97706
  border: colors.border.subtle,          // #F3E8D8
  borderLight: colors.border.light,      // #E7E5E4
  borderGold: colors.border.gold,
  whatsapp: "#25D366",
  whatsappDark: "#128C7E",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  huge: 32,
};

export const SPACING = spacing;

export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

export const RADIUS = borderRadius;

export const typography = {
  h1: { fontSize: 24, fontWeight: "bold" as const },
  h2: { fontSize: 20, fontWeight: "bold" as const },
  h3: { fontSize: 16, fontWeight: "bold" as const },
  body: { fontSize: 14 },
  caption: { fontSize: 12 },
};
