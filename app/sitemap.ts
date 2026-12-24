import type { MetadataRoute } from "next";
import { getAllContentInCategory } from "@/lib/content";

const site = "https://sukaseven.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site }, ...getAllContentInCategory("work").map((c) => ({ url: `${site}/${c.slug}` }))];
}
