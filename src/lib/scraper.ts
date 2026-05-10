import Parser from "rss-parser";

interface NewsSource {
  name: string;
  url: string;
  rssUrl: string;
  type: "rss" | "html" | "api";
  category: string;
  selectors?: {
    title?: string;
    content?: string;
    date?: string;
    image?: string;
  };
}

const RUSSIAN_NEWS_SOURCES: NewsSource[] = [
  {
    name: "RT News",
    url: "https://russian.rt.com",
    rssUrl: "https://russian.rt.com/rss",
    type: "rss",
    category: "综合",
  },
  {
    name: "TASS",
    url: "https://tass.ru",
    rssUrl: "https://tass.ru/rss/v2.xml",
    type: "rss",
    category: "综合",
  },
  {
    name: "Kommersant",
    url: "https://www.kommersant.ru",
    rssUrl: "https://www.kommersant.ru/rss/lenta.xml",
    type: "rss",
    category: "财经",
  },
  {
    name: "Vedomosti",
    url: "https://www.vedomosti.ru",
    rssUrl: "https://www.vedomosti.ru/rss/news.xml",
    type: "rss",
    category: "财经",
  },
  {
    name: "RBK",
    url: "https://www.rbc.ru",
    rssUrl: "https://www.rbc.ru/rss/v8/rbcnews/news.rss",
    type: "rss",
    category: "财经",
  },
  {
    name: "Izvestia",
    url: "https://izvestia.ru",
    rssUrl: "https://izvestia.ru/rss.xml",
    type: "rss",
    category: "综合",
  },
  {
    name: "NTV",
    url: "https://www.ntv.ru",
    rssUrl: "https://www.ntv.ru/rss.xml",
    type: "rss",
    category: "综合",
  },
  {
    name: "Gazeta.Ru",
    url: "https://www.gazeta.ru",
    rssUrl: "https://www.gazeta.ru/export/rss/full.xml",
    type: "rss",
    category: "综合",
  },
  {
    name: "Forbes Russia",
    url: "https://forbes.ru",
    rssUrl: "https://forbes.ru/rss.xml",
    type: "rss",
    category: "商业",
  },
  {
    name: "Expert",
    url: "https://expert.ru",
    rssUrl: "https://expert.ru/rss.xml",
    type: "rss",
    category: "商业",
  },
  {
    name: "Market Leader",
    url: "https://marketleader.ru",
    rssUrl: "https://marketleader.ru/rss",
    type: "rss",
    category: "消费市场",
  },
  {
    name: "Retail.ru",
    url: "https://retail.ru",
    rssUrl: "https://retail.ru/export/rss/news/",
    type: "rss",
    category: "消费市场",
  },
  {
    name: "E-commerce News",
    url: "https://ecommerce.ru",
    rssUrl: "https://ecommerce.ru/rss/",
    type: "rss",
    category: "消费市场",
  },
  {
    name: "Telegram News",
    url: "https://t.me/s/russianews",
    rssUrl: "https://rss.app/feeds/4Oq2LkL07G6xX7Y8Z9A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X4Y5Z6",
    type: "rss",
    category: "社交媒体",
  },
  {
    name: "Yandex News",
    url: "https://news.yandex.ru",
    rssUrl: "https://news.yandex.ru/index.rss",
    type: "rss",
    category: "综合",
  },
];

export interface Article {
  originalTitle: string;
  translatedTitle?: string;
  originalContent: string;
  summary: string;
  author: string;
  publishedAt: string;
  imageUrl: string | null;
  sourceName: string;
  sourceUrl: string;
  sourceRssUrl: string;
  category: string;
  externalLink: string;
  tags?: string[];
  metadata: Record<string, unknown>;
}

class RussianNewsScraper {
  private parser: Parser;

  constructor() {
    this.parser = new Parser({
      customFields: {
        item: [
          ["media:content", "mediaContent"],
          ["media:thumbnail", "mediaThumbnail"],
          ["enclosure", "enclosure"],
          ["dc:creator", "creator"],
        ],
      },
    });
  }

  async fetchFromRSS(source: NewsSource): Promise<Article[]> {
    try {
      const feed = await this.parser.parseURL(source.rssUrl);

      const articles: Article[] = feed.items.slice(0, 30).map((item) => {
        const enclosure = (item as Record<string, unknown>).enclosure as { url?: string } | undefined;
        const mediaContent = (item as Record<string, unknown>).mediaContent as { url?: string } | undefined;
        
        return {
          originalTitle: item.title || "",
          originalContent: item.contentSnippet || item.content || "",
          summary: item.contentSnippet?.slice(0, 250) || "",
          author: (item as Record<string, unknown>).creator as string || item.author || source.name,
          publishedAt: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
          imageUrl: enclosure?.url || mediaContent?.url || null,
          sourceName: source.name,
          sourceUrl: source.url,
          sourceRssUrl: source.rssUrl,
          category: source.category,
          externalLink: item.link || source.url,
          metadata: {
            link: item.link,
            guid: item.guid,
            sourceType: source.type,
          },
        };
      });

      return articles;
    } catch (error) {
      console.error(`Error fetching from ${source.name}:`, error);
      return [];
    }
  }

  private categorizeArticle(content: string): string {
    const categories: Record<string, string[]> = {
      "政治": ["политика", "government", "президент", "парламент", "выборы", "政策", "选举"],
      "经济": ["экономика", "финансы", "бизнес", "рынок", "торговля", "经济", "金融"],
      "消费市场": ["торговля", "ритейл", "покупки", "рынок потребителей", "零售", "消费", "市场"],
      "科技": ["технологии", "наука", "инновации", "IT", "космос", "科技", "技术"],
      "社会": ["общество", "культура", "образование", "здравоохранение", "社会", "文化"],
      "国际": ["международный", "внешняя политика", "сша", "европа", "китай", "国际"],
    };

    const lowerContent = content.toLowerCase();

    for (const [category, keywords] of Object.entries(categories)) {
      if (keywords.some((kw) => lowerContent.includes(kw))) {
        return category;
      }
    }

    return "其他";
  }

  private extractTags(content: string): string[] {
    const tagPattern = /#\w+/g;
    const matches = content.match(tagPattern);
    return matches ? [...new Set(matches)].slice(0, 5) : [];
  }

  async scrapeSource(source: NewsSource): Promise<Article[]> {
    console.log(`Scraping ${source.name}...`);

    switch (source.type) {
      case "rss":
        return await this.fetchFromRSS(source);
      default:
        console.log(`Unsupported source type: ${source.type}`);
        return [];
    }
  }

  async run(): Promise<Article[]> {
    console.log("Starting news scrape...");

    const allArticles: Article[] = [];

    for (const sourceConfig of RUSSIAN_NEWS_SOURCES) {
      const articles = await this.scrapeSource(sourceConfig);
      allArticles.push(...articles);

      await new Promise((resolve) => setTimeout(resolve, 1500));
    }

    allArticles.sort((a, b) => 
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

    console.log(`News scrape completed. Total articles: ${allArticles.length}`);
    return allArticles;
  }

  async runByCategory(category: string): Promise<Article[]> {
    const allArticles = await this.run();
    return allArticles.filter(article => article.category === category);
  }

  getSources(): NewsSource[] {
    return RUSSIAN_NEWS_SOURCES;
  }

  getCategories(): string[] {
    return [...new Set(RUSSIAN_NEWS_SOURCES.map(source => source.category))];
  }
}

export const scraper = new RussianNewsScraper();

export const UPDATE_INTERVAL = 3 * 60 * 60 * 1000;