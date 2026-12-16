import type { Metadata } from "next";
import { site } from "./site";

export function resolveBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL;
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  return (url || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")).replace(/\/$/, "");
}

export function publicMetadata(
  path: string,
  { title, description, socialDescription = description }: {
    title: string;
    description: string;
    socialDescription?: string;
  },
): Metadata {
  const image = {
    url: "/hero/castle.jpg",
    width: 1200,
    height: 896,
    alt: "TechXcelerate's castle artwork",
  };

  return {
    metadataBase: new URL(resolveBaseUrl()),
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      siteName: `${site.name} 2027`,
      locale: "en_IN",
      title,
      description: socialDescription,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: socialDescription,
      images: [image],
    },
  };
}
