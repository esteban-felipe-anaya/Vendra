// Mirrors docs/branding/design-tokens.json — the single source of truth for the Vendra brand.
// Keep in sync with admin/src/theme/tokens.ts and mobile/lib/theme/tokens.dart.
export const tokens = {
  brand: {
    primary: "#5A31F4",
    primaryDark: "#4322C9",
    primaryDarker: "#33199B",
    primaryLight: "#7E5DF7",
    primaryLighter: "#E9E3FE",
    onPrimary: "#FFFFFF",
  },
  accent: {
    emerald: "#10B981",
    emeraldDark: "#0E9F70",
    emeraldLight: "#D1FAE5",
  },
  semantic: {
    success: "#10B981",
    warning: "#F59E0B",
    error: "#EF4444",
    info: "#3B82F6",
  },
  neutral: {
    0: "#FFFFFF",
    50: "#F8FAFC",
    100: "#F1F5F9",
    200: "#E2E8F0",
    300: "#CBD5E1",
    400: "#94A3B8",
    500: "#64748B",
    600: "#475569",
    700: "#334155",
    800: "#1E293B",
    900: "#0F172A",
    950: "#020617",
  },
  status: {
    placed: "#64748B",
    accepted: "#3B82F6",
    preparing: "#8B5CF6",
    ready: "#F59E0B",
    courier_assigned: "#6366F1",
    picked_up: "#0EA5E9",
    on_the_way: "#14B8A6",
    delivered: "#10B981",
    cancelled: "#EF4444",
    rejected: "#DC2626",
  } as Record<string, string>,
  radius: { sm: 6, md: 10, lg: 16, xl: 24, pill: 999 },
  font: {
    display: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
    body: "'Inter', system-ui, sans-serif",
  },
};

export const statusColor = (s: string) => tokens.status[s] ?? tokens.neutral[500];
export const statusLabel = (s: string) =>
  s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
