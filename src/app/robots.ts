import type { MetadataRoute } from "next";
import { canonicalUrl } from "@/lib/seo";
import { withBasePath } from "@/lib/base-path";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [withBasePath("/api/"), withBasePath("/auth/")],
    },
    sitemap: canonicalUrl("/sitemap.xml"),
  };
}
