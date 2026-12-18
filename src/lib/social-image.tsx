import { ImageResponse } from "next/og";
import { ogThemeColors } from "@/config/og-theme";
import { siteConfig } from "@/config/site";
import { hero } from "@/content/landing";

/** Shared settings for the Open Graph and Twitter card images. */
export const socialImageSize = { width: 1200, height: 630 } as const;
export const socialImageContentType = "image/png";
export const socialImageAlt = `${siteConfig.name}: ${hero.headline}`;

/**
 * Renders the 1200x630 social card: the Smart Healthcare mark (same shapes as
 * `public/logo.svg`), the site name, the hero headline and the trust line, on
 * the primary theme color. All text comes from site config and landing content.
 */
export function renderSocialImage(): ImageResponse {
  const c = ogThemeColors;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        backgroundColor: c.primary,
        color: c.primaryForeground,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <svg width="96" height="96" viewBox="0 0 40 40">
          <rect x="2" y="2" width="36" height="36" rx="10" fill={c.primaryForeground} />
          <path d="M16.5 10h7v6.5H30v7h-6.5V30h-7v-6.5H10v-7h6.5z" fill={c.primary} />
          <circle cx="30" cy="10" r="3.5" fill={c.accent} />
        </svg>
        <div style={{ display: "flex", fontSize: 48, fontWeight: 700 }}>{siteConfig.name}</div>
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 72,
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: -1,
          maxWidth: 1000,
        }}
      >
        {hero.headline}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 32 }}>
        <div
          style={{
            display: "flex",
            width: 64,
            height: 8,
            borderRadius: 4,
            backgroundColor: c.accent,
          }}
        />
        <div style={{ display: "flex", color: c.primary200 }}>{hero.trustLine}</div>
      </div>
    </div>,
    { ...socialImageSize },
  );
}
