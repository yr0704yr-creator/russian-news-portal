import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "俄罗斯热点新闻 | AI聚合翻译平台",
    short_name: "Russian News",
    description: "实时同步俄罗斯互联网热点内容，AI驱动的俄语资讯情报平台",
    start_url: "/",
    display: "standalone",
    background_color: "#0a0a0f",
    theme_color: "#ff2d55",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}