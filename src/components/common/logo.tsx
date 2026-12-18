import Image from "next/image";
import { cn } from "@/lib/utils";

export const LOGO_SRC = "/logo.svg";
export const LOGO_ALT = "Smart Healthcare";

export type LogoProps = {
  className?: string;
  /** Rendered height in px; width keeps the SVG aspect ratio (5:1). */
  height?: number;
  priority?: boolean;
};

/** Smart Healthcare logo (mark + wordmark) from `public/logo.svg`. */
export function Logo({ className, height = 32, priority = false }: LogoProps) {
  return (
    <Image
      src={LOGO_SRC}
      alt={LOGO_ALT}
      width={height * 5}
      height={height}
      priority={priority}
      className={cn("h-auto w-auto", className)}
    />
  );
}
