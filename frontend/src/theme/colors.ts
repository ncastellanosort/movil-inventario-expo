export const colors = {
  // Backgrounds
  bg: "#0f172a",
  surface: "#1e293b",
  surfaceHover: "#334155",
  border: "#334155",

  // Brand
  accent: "#f59e0b",
  accentDark: "#d97706",
  info: "#6366f1",

  // Semantic
  success: "#10b981",
  danger: "#ef4444",
  warning: "#f59e0b",

  // Text
  textPrimary: "#f8fafc",
  textSecondary: "#94a3b8",
  textMuted: "#64748b",
  textInverse: "#0f172a",

  // Chart palette
  chart: [
    "#6366f1",
    "#f59e0b",
    "#10b981",
    "#ec4899",
    "#06b6d4",
    "#a855f7",
    "#f97316",
    "#84cc16",
  ],

  // Status (for invoices)
  statusPaid: "#10b981",
  statusPending: "#f59e0b",
  statusCancelled: "#ef4444",

  // Misc
  white: "#ffffff",
  chartFill: "rgba(99, 102, 241, 0.15)",
  chartFillEnd: "rgba(99, 102, 241, 0.01)",
} as const;

export type ColorKeys = keyof typeof colors;
