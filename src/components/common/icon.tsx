import {
  Accessibility,
  Brain,
  Building2,
  CircleCheck,
  Clock,
  HeartHandshake,
  Hospital,
  LayoutGrid,
  ListChecks,
  MapPin,
  Microscope,
  Newspaper,
  Phone,
  Search,
  Siren,
  SlidersHorizontal,
  Stethoscope,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";
import type { IconName } from "@/content/landing";

/**
 * Content icon name -> lucide component. `satisfies Record<IconName, ...>`
 * makes type-checking fail if a name in `iconNames` has no mapping.
 */
export const iconMap = {
  Accessibility,
  Brain,
  Building2,
  CircleCheck,
  Clock,
  HeartHandshake,
  Hospital,
  LayoutGrid,
  ListChecks,
  MapPin,
  Microscope,
  Newspaper,
  Phone,
  Search,
  Siren,
  SlidersHorizontal,
  Stethoscope,
} as const satisfies Record<IconName, LucideIcon>;

export type IconProps = LucideProps & { name: IconName };

/**
 * Renders a content icon. Decorative by default (`aria-hidden`); pass an
 * `aria-label` to expose it to assistive technology instead.
 */
export function Icon({ name, "aria-label": ariaLabel, ...props }: IconProps) {
  const Component = iconMap[name];
  return ariaLabel ? (
    <Component role="img" aria-label={ariaLabel} {...props} />
  ) : (
    <Component aria-hidden="true" focusable="false" {...props} />
  );
}
