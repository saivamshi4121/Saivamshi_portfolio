import type { MetadataRoute } from "next";
import { routes, siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map(({ path }) => ({ url: new URL(path, siteUrl).href }));
}
