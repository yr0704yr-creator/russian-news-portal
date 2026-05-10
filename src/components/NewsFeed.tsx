"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import NewsCard from "./NewsCard";
import { Rss, Zap, TrendingUp, Filter } from "lucide-react";

const mockNews = [
  {
    title: "Россия и Китай подписали новое торговое соглашение",
    translatedTitle: "俄罗斯与中国签署新的贸易协定",
    source: "RT News",
    time: "2小时前",
    category: "经济",
    热度: 9854,
    summary: "双方在能源、制造业和农业科技领域达成全面合作伙伴关系，预计年贸易额将突破2000亿美元。",
  },
  {
    title: "Технологический гигант представил новый искусственный интеллект",
    translatedTitle: "科技巨头发布新型人工智能系统",
    source: "TASS",
    time: "3小时前",
    category: "科技",
    热度: 8721,
    summary: "新一代AI系统在自然语言处理和图像识别方面取得重大突破，性能超越现有主流模型。",
  },
  {
    title: "Москва объявила о новых мерах по защите климата",
    translatedTitle: "莫斯科宣布新的气候保护措施",
    source: "Russia Today",
    time: "5小时前",
    category: "社会",
    热度: 6543,
    summary: "俄罗斯政府计划到2030年减少40%碳排放，加大对可再生能源投资力度。",
  },
  {
    title: "Санкционная политика ЕС вызывает разногласия",
    translatedTitle: "欧盟制裁政策引发内部分歧",
    source: "Kommersant",
    time: "6小时前",
    category: "国际",
    热度: 5432,
    summary: "多个欧盟成员国对持续制裁俄罗斯表示担忧，认为制裁效果有限且伤及自身经济。",
  },
  {
    title: "Космическая программа России достигла новых высот",
    translatedTitle: "俄罗斯航天计划达到新高度",
    source: "Roscosmos",
    time: "8小时前",
    category: "科技",
    热度: 9876,
    summary: "俄罗斯成功发射新一代空间站模块，并在国际空间站合作项目中发挥关键作用。",
  },
  {
    title: "Экономисты прогнозируют рост российского рынка",
    translatedTitle: "经济学家预测俄罗斯市场增长",
    source: "Vedomosti",
    time: "10小时前",
    category: "经济",
    热度: 4321,
    summary: "多家国际金融机构上调俄罗斯经济增长预期，预计明年GDP增速将超过3%。",
  },
];

const categories = ["全部", "政治", "经济", "科技", "社会", "国际"];

export default function NewsFeed() {
  const [activeCategory, setActiveCategory] = useState("全部");
  const [isLoading, setIsLoading] = useState(false);

  const filteredNews = activeCategory === "全部"
    ? mockNews
    : mockNews.filter((news) => news.category === activeCategory);

  const loadMore = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1500);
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNews.map((news, index) => (
            <NewsCard key={`${news.title}-${index}`} {...news} index={index} />
          ))}
        </div>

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
      </div>
    </section>
  );
}