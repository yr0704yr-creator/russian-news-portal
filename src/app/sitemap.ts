import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://russiannews.example.com";

  const routes = [
    "",
    "/news",
    "/trends",
    "/analysis",
    "/about",
    "/admin",
  ];

  const routesWithMetadata = routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "always" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  return routesWithMetadata;
}