import type { MetadataRoute } from "next";
import { canonicalUrl, publicLearningPages } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicLearningPages.map(({ path }) => ({ url: canonicalUrl(path) }));
}
