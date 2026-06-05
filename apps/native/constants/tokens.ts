// ─── Design Tokens ───────────────────────────────────────────────────────────
// Tek kaynak: tüm renkler, tipografi, spacing, radii ve shadow'lar burada.
// Ekranlarda hard-coded değer kullanılmaz.

export const colors = {
  primary: "#009540",
  primaryLight: "#E6F5ED",
  primaryDark: "#007A34",

  background: "#FFFFFF",
  surface: "#FFFFFF",

  text: {
    primary: "#0F172A",
    secondary: "#475569",
    tertiary: "#94A3B8",
    inverse: "#FFFFFF",
  },

  border: "#E2E8F0",
  inputBg: "#F1F5F9",

  status: {
    success: "#16A34A",
    successLight: "#F0FDF4",
    successBorder: "#BBF7D0",
    warning: "#F59E0B",
    warningLight: "#FEF9C3",
    error: "#DC2626",
    errorLight: "#FEF2F2",
    errorBorder: "#FECACA",
    info: "#2563EB",
    infoLight: "#EFF6FF",
  },
} as const;

export const typography = {
  h1: {
    fontSize: 28,
    fontWeight: "800" as const,
    letterSpacing: -0.5,
    fontFamily: "Inter_800ExtraBold",
  },
  h2: {
    fontSize: 22,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  h3: {
    fontSize: 18,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  body: {
    fontSize: 16,
    fontWeight: "400" as const,
    lineHeight: 24,
    fontFamily: "Inter_400Regular",
  },
  bodyMedium: {
    fontSize: 15,
    fontWeight: "500" as const,
    fontFamily: "Inter_500Medium",
  },
  caption: {
    fontSize: 13,
    fontWeight: "500" as const,
    fontFamily: "Inter_500Medium",
  },
  label: {
    fontSize: 14,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  button: {
    fontSize: 18,
    fontWeight: "600" as const,
    lineHeight: 28,
    fontFamily: "Inter_600SemiBold",
  },
  small: {
    fontSize: 12,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  button: 24,
  full: 9999,
} as const;

export const shadows = {
  sm: "0 1px 3px rgba(15,23,42,0.04)",
  md: "0 4px 12px rgba(15,23,42,0.06)",
  lg: "0 8px 30px rgba(15,23,42,0.08)",
} as const;
