/**
 * Literal theme colors for generated images (Open Graph / Twitter cards).
 *
 * `next/og` renders images outside the browser, so CSS variables and Tailwind
 * tokens are not available there. This is the single place those literal values
 * live; each one mirrors a token in `src/app/globals.css`, and
 * `tests/unit/seo.test.ts` fails if they drift apart. Do not use these in
 * components: use theme tokens (`bg-primary`, ...) instead.
 */
export const ogThemeColors = {
  /** `--primary` */
  primary: "#024860",
  /** `--primary-foreground` */
  primaryForeground: "#ffffff",
  /** `--primary-200` */
  primary200: "#ccdadf",
  /** `--accent` */
  accent: "#14b8a6",
} as const;

/** Maps each key of `ogThemeColors` to its CSS custom property in globals.css. */
export const ogThemeTokenNames: Readonly<Record<keyof typeof ogThemeColors, string>> = {
  primary: "primary",
  primaryForeground: "primary-foreground",
  primary200: "primary-200",
  accent: "accent",
};
