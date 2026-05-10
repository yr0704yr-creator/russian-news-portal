import { NextResponse } from "next/server";
import { scraper } from "@/lib/scraper";

export async function POST() {
  try {
    const articles = await scraper.run();

    return NextResponse.json({
      success: true,
      message: "Scraping completed successfully",
      articleCount: articles.length,
      articles: articles.slice(0, 10),
    });
  } catch (error) {
    console.error("Scraper error:", error);
    return NextResponse.json(
      { error: "Scraping failed" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    status: "ok",
    message: "Scraper endpoint ready",
    sources: [
      { name: "RT News", url: "https://russian.rt.com/rss" },
      { name: "TASS", url: "https://tass.ru/rss/v2.xml" },
      { name: "Kommersant", url: "https://www.kommersant.ru/rss/lenta.xml" },
    ],
  });
}