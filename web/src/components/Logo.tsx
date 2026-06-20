import { tokens } from "@/theme/tokens";

/** Vendra mark + wordmark. `mark` renders the icon only. */
export default function Logo({ size = 32, mark = false }: { size?: number; mark?: boolean }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <svg width={size} height={size} viewBox="0 0 256 256" fill="none" aria-label="Vendra">
        <rect x="8" y="8" width="240" height="240" rx="56" fill={tokens.brand.primary} />
        <path d="M70 74 L122 182 L150 124" stroke="#fff" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M150 124 C168 88 176 72 198 58" stroke="#fff" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M166 56 L202 50 L196 86" stroke="#fff" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {!mark && (
        <span
          style={{
            fontFamily: tokens.font.display,
            fontWeight: 800,
            fontSize: size * 0.66,
            letterSpacing: "-0.03em",
            color: tokens.neutral[900],
          }}
        >
          Vendra
        </span>
      )}
    </span>
  );
}
