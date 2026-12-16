import type { MetadataRoute } from "next";

import { resolveBaseUrl } from "@/content/metadata";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = resolveBaseUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/private"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
