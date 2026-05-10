export interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewsSource {
  id: string;
  name: string;
  url: string;
  type: string;
  isActive: boolean;
  lastFetchedAt?: string;
  createdAt: string;
}

export interface Article {
  id: string;
  sourceId?: string;
  originalTitle: string;
  translatedTitle?: string;
  originalContent?: string;
  translatedContent?: string;
  summary?: string;
  imageUrl?: string;
  author?: string;
  publishedAt?: string;
  category?: string;
  tags?: string[];
  status: string;
  viewCount: number;
  heatScore: number;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface Translation {
  id: string;
  articleId: string;
  originalText: string;
  translatedText?: string;
  sourceLang: string;
  targetLang: string;
  model?: string;
  quality?: number;
  createdAt: string;
}

export interface Trend {
  id: string;
  platform: string;
  keyword: string;
  volume: number;
  growth: number;
  sentiment?: {
    positive: number;
    neutral: number;
    negative: number;
  };
  fetchedAt: string;
}

export interface AIAnalysis {
  id: string;
  articleId: string;
  sentiment?: {
    positive: number;
    neutral: number;
    negative: number;
  };
  category?: string;
  entities?: unknown[];
  summary?: string;
  prediction?: string;
  createdAt: string;
}

export interface SEOMetadata {
  id: string;
  articleId: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  ogImage?: string;
  canonicalUrl?: string;
  createdAt: string;
}

export interface ScraperLog {
  id: string;
  sourceId: string;
  status?: string;
  itemsScraped: number;
  error?: string;
  startedAt: string;
  completedAt?: string;
}