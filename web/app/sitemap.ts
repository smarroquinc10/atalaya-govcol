import type { MetadataRoute } from "next";
import { INDEXABLE_ROUTES, SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  // Sin lastModified: no hay una fecha editorial verificada.
  return INDEXABLE_ROUTES.map((path) => ({ url: `${SITE_URL}${path}` }));
}
