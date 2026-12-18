import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/** Public routes listed in /sitemap.xml (paths relative to the site URL). */
const SITEMAP_PATHS = ["/", "/privacy"] as const;

/** /sitemap.xml: absolute URLs built from `siteConfig.url`. */
export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_PATHS.map((path) => ({
    url: path === "/" ? `${siteConfig.url}/` : `${siteConfig.url}${path}`,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.3,
  }));
}
