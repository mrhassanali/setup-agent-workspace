/** Id of the page `<main>` element; the skip link targets it. */
export const MAIN_CONTENT_ID = "main-content";

/**
 * Skip-to-content link. Must be the first focusable element in `<body>`.
 * Visually hidden until focused. The target `<main>` has `tabIndex={-1}` so
 * activating the link moves keyboard focus into it.
 */
export function SkipLink() {
  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      className="bg-primary text-primary-foreground focus-visible:ring-ring sr-only z-50 rounded-md font-semibold focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:px-4 focus:py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
    >
      Skip to content
    </a>
  );
}
