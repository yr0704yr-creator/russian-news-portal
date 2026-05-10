import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: "俄罗斯热点新闻 | AI聚合翻译平台",
  description: "实时同步俄罗斯互联网热点内容，AI驱动的俄语资讯情报平台，自动翻译为中文，为中文用户提供第一手的俄罗斯资讯。",
  keywords: "俄罗斯新闻, 俄语翻译, AI新闻, 热点资讯, Telegram热词, VK趋势, Yandex新闻",
  authors: [{ name: "Russian News Portal" }],
  openGraph: {
    title: "俄罗斯热点新闻 | AI聚合翻译平台",
    description: "实时同步俄罗斯互联网热点内容，AI驱动的俄语资讯情报平台",
    type: "website",
    locale: "zh_CN",
  },
  twitter: {
    card: "summary_large_image",
    title: "俄罗斯热点新闻 | AI聚合翻译平台",
    description: "实时同步俄罗斯互联网热点内容，AI驱动的俄语资讯情报平台",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body
        className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}