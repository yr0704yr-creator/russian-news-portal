"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import NewsCard from "./NewsCard";
import { Rss, Zap, TrendingUp, Filter } from "lucide-react";
import { Article } from "@/lib/db/types";

const categories = ["全部", "政治", "经济", "科技", "社会", "国际"];

interface NewsItem {
  title: string;
  translatedTitle: string;
  source: string;
  time: string;
  category: string;
  heatScore: number;
  summary: string;
  imageUrl?: string;
}

export default function NewsFeed() {
  const [activeCategory, setActiveCategory] = useState("全部");
  const [isLoading, setIsLoading] = useState(true);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchNews = async (pageNum: number = 1) => {
    setIsLoading(true);
    try {
      const url = new URL("/api/news", window.location.origin);
      url.searchParams.set("page", pageNum.toString());
      url.searchParams.set("limit", "12");
      if (activeCategory !== "全部") {
        url.searchParams.set("category", activeCategory);
      }

      const response = await fetch(url.toString());
      if (!response.ok) throw new Error("Failed to fetch news");

      const data = await response.json();
      const { articles, pagination } = data;

      // 转换API响应数据为NewsItem格式
      const formattedNews = articles.map((article: Article) => ({
        title: article.originalTitle,
        translatedTitle: article.translatedTitle || article.originalTitle,
        source: article.sourceId || "未知来源",
        time: formatTimeAgo(new Date(article.publishedAt || article.createdAt)),
        category: article.category || "未分类",
        heatScore: article.heatScore || 0,
        summary: article.summary || "暂无摘要",
        imageUrl: article.imageUrl,
      }));

      if (pageNum === 1) {
        setNews(formattedNews);
      } else {
        setNews((prev) => [...prev, ...formattedNews]);
      }

      setHasMore(pageNum < pagination.totalPages);
    } catch (error) {
      console.error("Error fetching news:", error);
      // 如果API调用失败，使用降级的mock数据
      setNews(getFallbackNews());
      setHasMore(false);
    } finally {
      setIsLoading(false);
    }
  };

  // 时间格式化函数
  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 60) {
      return `${diffInMinutes}分钟前`;
    } else if (diffInMinutes < 60 * 24) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours}小时前`;
    } else {
      const days = Math.floor(diffInMinutes / (60 * 24));
      return `${days}天前`;
    }
  };

  // 降级的mock数据
  const getFallbackNews = (): NewsItem[] => [
    {
      title: "Россия и Китай подписали новое торговое соглашение",
      translatedTitle: "俄罗斯与中国签署新的贸易协定",
      source: "RT News",
      time: "2小时前",
      category: "经济",
      heatScore: 9854,
      summary: "双方在能源、制造业和农业科技领域达成全面合作伙伴关系，预计年贸易额将突破2000亿美元。",
    },
    {
      title: "Технологический гигант представил новый искусственный интеллект",
      translatedTitle: "科技巨头发布新型人工智能系统",
      source: "TASS",
      time: "3小时前",
      category: "科技",
      heatScore: 8721,
      summary: "新一代AI系统在自然语言处理和图像识别方面取得重大突破，性能超越现有主流模型。",
    },
    {
      title: "Москва объявила о новых мерах по защите климата",
      translatedTitle: "莫斯科宣布新的气候保护措施",
      source: "Russia Today",
      time: "5小时前",
      category: "社会",
      heatScore: 6543,
      summary: "俄罗斯政府计划到2030年减少40%碳排放，加大对可再生能源投资力度。",
    },
  ];

  // 当类别改变时，重置页面并重新获取数据
  useEffect(() => {
    setPage(1);
    fetchNews(1);
  }, [activeCategory]);

  const loadMore = () => {
    if (!isLoading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchNews(nextPage);
    }
  };

  return (
    <section className="py-20 px-4 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-cyber-black via-cyber-dark to-cyber-black" />

      <div className="absolute inset-0 cyber-grid-bg opacity-30" />

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Rss className="w-6 h-6 text-cyber-cyan" />
            <h2 className="text-3xl md:text-4xl font-bold">
              <span className="text-white">热点</span>
              <span className="text-cyber-cyan">新闻流</span>
            </h2>
          </div>
          <p className="text-gray-400 max-w-2xl mx-auto">
            实时抓取俄罗斯主流媒体和社交平台，自动AI翻译，呈现原汁原味的俄语资讯
          </p>
        </motion.div>

        <motion.div
          className="flex flex-wrap justify-center gap-3 mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          viewport={{ once: true }}
        >
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`
                flex items-center gap-2 px-5 py-2 rounded-full font-medium text-sm
                transition-all duration-300
                ${activeCategory === category
                  ? "bg-gradient-to-r from-cyber-red to-cyber-purple text-white glow-red"
                  : "bg-cyber-dark/50 border border-cyber-gray text-gray-400 hover:border-cyber-cyan hover:text-cyber-cyan"
                }
              `}
            >
              {category === "全部" && <Filter className="w-4 h-4" />}
              {category === "政治" && <Zap className="w-4 h-4" />}
              {category === "经济" && <TrendingUp className="w-4 h-4" />}
              {category === "科技" && <Zap className="w-4 h-4" />}
              {category}
            </button>
          ))}
        </motion.div>

        {isLoading && news.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((_, index) => (
              <div key={index} className="bg-cyber-dark/80 backdrop-blur-sm border border-cyber-gray rounded-xl overflow-hidden animate-pulse">
                <div className="h-48 bg-cyber-gray/30" />
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                    <div className="w-20 h-3 bg-cyber-gray/50 rounded" />
                    <span>•</span>
                    <div className="w-16 h-3 bg-cyber-gray/50 rounded" />
                  </div>
                  <div className="w-full h-6 bg-cyber-gray/50 rounded mb-2" />
                  <div className="w-4/5 h-5 bg-cyber-gray/50 rounded mb-3" />
                  <div className="w-full h-12 bg-cyber-gray/50 rounded mb-4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {news.map((item, index) => (
              <NewsCard key={`${item.title}-${index}`} {...item} index={index} />
            ))}
          </div>
        )}

        {hasMore && (
          <motion.div
            className="flex justify-center mt-12"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <motion.button
              onClick={loadMore}
              disabled={isLoading}
              className="px-8 py-4 bg-cyber-dark/80 border border-cyber-cyan/30 text-cyber-cyan font-semibold rounded-lg hover:bg-cyber-cyan/10 transition-all disabled:opacity-50"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="inline-block w-5 h-5 border-2 border-cyber-cyan border-t-transparent rounded-full"
                  />
                  加载中...
                </span>
              ) : (
                "加载更多"
              )}
            </motion.button>
          </motion.div>
        )}
      </div>
    </section>
  );
}