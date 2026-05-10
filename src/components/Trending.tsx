"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, MessageCircle, Search, BarChart3, Sparkles } from "lucide-react";

interface TrendItem {
  topic: string;
  posts?: string;
  views?: string;
  queries?: string;
  growth: string;
}

interface TrendsData {
  telegram: TrendItem[];
  vk: TrendItem[];
  yandex: TrendItem[];
}

// 默认的mock数据，用于降级显示
const defaultTrends: TrendsData = {
  telegram: [
    { topic: "能源危机", posts: "125.4K", growth: "+24%" },
    { topic: "科技制裁", posts: "98.2K", growth: "+18%" },
    { topic: "卢布汇率", posts: "87.6K", growth: "+12%" },
    { topic: "军事演习", posts: "76.3K", growth: "+8%" },
    { topic: "粮食出口", posts: "65.1K", growth: "+15%" },
  ],
  vk: [
    { topic: "新能源汽车", views: "2.3M", growth: "+32%" },
    { topic: "AI技术", views: "1.8M", growth: "+28%" },
    { topic: "旅游攻略", views: "1.5M", growth: "+22%" },
    { topic: "电影推荐", views: "1.2M", growth: "+15%" },
    { topic: "美食教程", views: "980K", growth: "+19%" },
  ],
  yandex: [
    { topic: "天气预报", queries: "850K", growth: "+5%" },
    { topic: "购房政策", queries: "720K", growth: "+25%" },
    { topic: "教育改革", queries: "680K", growth: "+18%" },
    { topic: "医疗改革", queries: "590K", growth: "+12%" },
    { topic: "交通规划", queries: "520K", growth: "+8%" },
  ],
};

function TrendChart({ data }: { data: number[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const max = Math.max(...data);
    const min = Math.min(...data);

    ctx.clearRect(0, 0, width, height);

    ctx.strokeStyle = "#ff2d55";
    ctx.lineWidth = 2;
    ctx.beginPath();

    data.forEach((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height - ((value - min) / (max - min)) * height * 0.8 - height * 0.1;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "rgba(255, 45, 85, 0.3)");
    gradient.addColorStop(1, "rgba(255, 45, 85, 0)");

    ctx.fillStyle = gradient;
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();
  }, [data]);

  return <canvas ref={canvasRef} width={200} height={80} className="w-full h-20" />;
}

function TrendCard({
  icon: Icon,
  title,
  trends,
  color,
}: {
  icon: React.ElementType;
  title: string;
  trends: { topic: string; [key: string]: string }[];
  color: string;
}) {
  const [isClient, setIsClient] = useState(false);
  const [chartData, setChartData] = useState<number[]>([]);

  useEffect(() => {
    setIsClient(true);
    setChartData(Array.from({ length: 10 }, () => Math.random() * 80 + 20));
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <motion.div
      className="bg-cyber-dark/80 backdrop-blur-sm border border-cyber-gray rounded-xl p-6 relative overflow-hidden group"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
      whileHover={{ scale: 1.02 }}
    >
      <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${color}`} />

      <div className="flex items-center gap-3 mb-6">
        <div className={`p-3 rounded-lg bg-cyber-gray ${color.replace("from-", "bg-").replace("to-", "/50")}`}>
          <Icon className={`w-6 h-6 ${color.includes("cyan") ? "text-cyber-cyan" : color.includes("red") ? "text-cyber-red" : "text-cyber-purple"}`} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <p className="text-xs text-gray-500">实时热度指数</p>
        </div>
      </div>

      <TrendChart data={chartData} />

      <div className="mt-4 space-y-3">
        {trends.slice(0, 5).map((trend, index) => (
          <motion.div
            key={trend.topic}
            className="flex items-center justify-between p-3 bg-cyber-gray/50 rounded-lg hover:bg-cyber-gray transition-colors cursor-pointer"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            viewport={{ once: true }}
            whileHover={{ x: 5 }}
          >
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500 font-mono w-4">{index + 1}</span>
              <span className="text-sm text-white">{trend.topic}</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-gray-400">
                {trend.posts || trend.views || trend.queries}
              </span>
              <span className={`text-xs font-mono ${
                trend.growth.startsWith("+") ? "text-green-400" : "text-cyber-red"
              }`}>
                {trend.growth}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </motion.div>
  );
}

export default function Trending() {
  const [activeSource, setActiveSource] = useState<"telegram" | "vk" | "yandex">('telegram');
  const [trendsData, setTrendsData] = useState<TrendsData>(defaultTrends);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 从API获取趋势数据
  const fetchTrends = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/trends?platform=all');
      if (!response.ok) throw new Error('Failed to fetch trends');
      
      const data = await response.json();
      
      // 如果API返回的数据结构与预期不符，使用默认数据
      if (data.trends && data.trends.telegram && data.trends.vk && data.trends.yandex) {
        setTrendsData(data.trends);
      } else if (data.trends && Array.isArray(data.trends)) {
        // 如果API返回的是数组，尝试转换为预期的格式
        const formattedData = { ...defaultTrends };
        data.trends.forEach((trend: any) => {
          if (trend.platform && trend.keyword) {
            const platform = trend.platform as keyof TrendsData;
            if (formattedData[platform]) {
              formattedData[platform].push({
                topic: trend.keyword,
                posts: trend.platform === 'telegram' ? `${(trend.volume / 1000).toFixed(1)}K` : undefined,
                views: trend.platform === 'vk' ? `${(trend.volume / 1000000).toFixed(1)}M` : undefined,
                queries: trend.platform === 'yandex' ? `${(trend.volume / 1000).toFixed(0)}K` : undefined,
                growth: `+${Math.abs(trend.growth)}%`
              });
            }
          }
        });
        setTrendsData(formattedData);
      }
    } catch (err) {
      console.error('Error fetching trends:', err);
      setError('获取趋势数据失败，显示默认数据');
      // 保持使用默认数据
    } finally {
      setIsLoading(false);
    }
  };

  // 组件挂载时获取数据
  useEffect(() => {
    fetchTrends();
  }, []);

  return (
    <section className="py-20 px-4 relative">
      <div className="absolute inset-0 bg-cyber-dark" />

      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyber-red/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyber-cyan/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <BarChart3 className="w-6 h-6 text-cyber-red" />
            <h2 className="text-3xl md:text-4xl font-bold">
              <span className="text-white">热点</span>
              <span className="text-cyber-red">趋势</span>
              <span className="text-white">监控</span>
            </h2>
          </div>
          <p className="text-gray-400 max-w-2xl mx-auto">
            多平台实时数据追踪，AI智能分析趋势走向
          </p>
        </motion.div>

        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-cyber-dark/80 border border-cyber-gray rounded-full p-1">
            {[
              { id: "telegram", label: "Telegram", icon: MessageCircle },
              { id: "vk", label: "VK", icon: TrendingUp },
              { id: "yandex", label: "Yandex", icon: Search },
            ].map((source) => (
              <button
                key={source.id}
                onClick={() => setActiveSource(source.id as typeof activeSource)}
                className={`
                  flex items-center gap-2 px-6 py-3 rounded-full font-medium text-sm
                  transition-all duration-300
                  ${activeSource === source.id
                    ? "bg-cyber-red text-white"
                    : "text-gray-400 hover:text-white"
                  }
                `}
              >
                <source.icon className="w-4 h-4" />
                {source.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-cyber-red/10 border border-cyber-red/30 rounded-lg text-center">
            <p className="text-cyber-red text-sm">{error}</p>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((_, index) => (
              <div key={index} className="bg-cyber-dark/80 backdrop-blur-sm border border-cyber-gray rounded-xl p-6 animate-pulse">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-lg bg-cyber-gray" />
                  <div>
                    <div className="w-24 h-6 bg-cyber-gray/50 rounded mb-1" />
                    <div className="w-16 h-3 bg-cyber-gray/50 rounded" />
                  </div>
                </div>
                <div className="w-full h-20 bg-cyber-gray/30 rounded mb-4" />
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-cyber-gray/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 bg-cyber-gray/50 rounded-full" />
                        <div className="w-24 h-4 bg-cyber-gray/50 rounded" />
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-3 bg-cyber-gray/50 rounded" />
                        <div className="w-8 h-3 bg-cyber-gray/50 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <TrendCard
              icon={MessageCircle}
              title="Telegram 热词"
              trends={trendsData.telegram}
              color="from-cyber-cyan to-cyber-purple"
            />
            <TrendCard
              icon={TrendingUp}
              title="VK 趋势"
              trends={trendsData.vk}
              color="from-cyber-red to-cyber-purple"
            />
            <TrendCard
              icon={Search}
              title="Yandex 搜索"
              trends={trendsData.yandex}
              color="from-cyber-purple to-cyber-cyan"
            />
          </div>
        )}

        <motion.div
          className="mt-12 p-6 bg-cyber-dark/60 border border-cyber-gray rounded-xl"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          viewport={{ once: true }}
        >
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-5 h-5 text-cyber-purple" />
            <h3 className="text-lg font-bold text-white">AI 趋势分析</h3>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed">
            基于当前数据模型分析，预计未来24小时内：
            <span className="text-cyber-cyan">「能源危机」</span>话题热度将持续上升，
            <span className="text-cyber-red">「科技制裁」</span>相关讨论可能达到峰值，
            <span className="text-cyber-purple">「AI技术」</span>领域将吸引更多年轻用户关注。
          </p>
        </motion.div>
      </div>
    </section>
  );
}