"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Brain, TrendingUp, Users, AlertTriangle, Zap, ChevronRight } from "lucide-react";

const mockAnalysis = {
  sentiment: {
    positive: 35,
    neutral: 45,
    negative: 20,
  },
  topics: [
    { name: "国际关系", score: 85, trend: "up" },
    { name: "经济发展", score: 72, trend: "stable" },
    { name: "科技创新", score: 68, trend: "up" },
    { name: "社会民生", score: 55, trend: "down" },
  ],
  prediction: "未来48小时内，俄罗斯能源出口相关话题将成为新的关注焦点，预计热度上升30%以上。",
  insights: [
    {
      type: "warning",
      title: "地缘政治紧张",
      description: "多个消息源显示下周可能有重要外交事件发生，建议密切关注。",
    },
    {
      type: "info",
      title: "经济转型加速",
      description: "俄罗斯本土科技企业获得更多政策支持，国产化进程加快。",
    },
    {
      type: "success",
      title: "能源合作深化",
      description: "与中国在能源领域的合作进入新阶段，长期协议正在洽谈中。",
    },
  ],
};

function SentimentChart({ data }: { data: { positive: number; neutral: number; negative: number } }) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="relative">
      <svg viewBox="0 0 200 200" className="w-48 h-48 mx-auto">
        <circle
          cx="100"
          cy="100"
          r="80"
          fill="none"
          stroke="#1a1a2e"
          strokeWidth="20"
        />
        <motion.circle
          cx="100"
          cy="100"
          r="80"
          fill="none"
          stroke="#00d4ff"
          strokeWidth="20"
          strokeDasharray={`${2 * Math.PI * 80}`}
          strokeDashoffset={2 * Math.PI * 80 * (1 - data.positive / 100)}
          strokeLinecap="round"
          initial={{ strokeDashoffset: 2 * Math.PI * 80 }}
          animate={{ strokeDashoffset: 2 * Math.PI * 80 * (1 - data.positive / 100) }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{ transform: "rotate(-90deg)", transformOrigin: "center" }}
        />
        <motion.circle
          cx="100"
          cy="100"
          r="80"
          fill="none"
          stroke="#8b5cf6"
          strokeWidth="20"
          strokeDasharray={`${2 * Math.PI * 80}`}
          strokeDashoffset={2 * Math.PI * 80 * (1 - (data.positive + data.neutral) / 100)}
          strokeLinecap="round"
          initial={{ strokeDashoffset: 2 * Math.PI * 80 }}
          animate={{ strokeDashoffset: 2 * Math.PI * 80 * (1 - (data.positive + data.neutral) / 100) }}
          transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
          style={{ transform: "rotate(-90deg)", transformOrigin: "center" }}
        />
        <motion.circle
          cx="100"
          cy="100"
          r="80"
          fill="none"
          stroke="#ff2d55"
          strokeWidth="20"
          strokeDasharray={`${2 * Math.PI * 80}`}
          strokeDashoffset={2 * Math.PI * 80 * (1 - (data.positive + data.neutral + data.negative) / 100)}
          strokeLinecap="round"
          initial={{ strokeDashoffset: 2 * Math.PI * 80 }}
          animate={{ strokeDashoffset: 2 * Math.PI * 80 * (1 - (data.positive + data.neutral + data.negative) / 100) }}
          transition={{ duration: 1.5, ease: "easeOut", delay: 0.4 }}
          style={{ transform: "rotate(-90deg)", transformOrigin: "center" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <Brain className="w-8 h-8 text-cyber-cyan mb-2" />
        <span className="text-2xl font-bold text-white">AI</span>
        <span className="text-xs text-gray-400">情绪分析</span>
      </div>
    </div>
  );
}

function TopicBar({ name, score, trend }: { name: string; score: number; trend: string }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-white">{name}</span>
        <div className="flex items-center gap-2">
          <span className="text-sm font-mono text-cyber-cyan">{score}</span>
          {trend === "up" && <TrendingUp className="w-4 h-4 text-green-400" />}
          {trend === "down" && <TrendingUp className="w-4 h-4 text-cyber-red rotate-180" />}
          {trend === "stable" && <span className="w-4 h-0.5 bg-gray-400" />}
        </div>
      </div>
      <div className="h-2 bg-cyber-gray rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-cyber-cyan to-cyber-purple rounded-full"
          initial={{ width: 0 }}
          whileInView={{ width: `${score}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          viewport={{ once: true }}
        />
      </div>
    </div>
  );
}

function InsightCard({ type, title, description }: { type: string; title: string; description: string }) {
  const colors = {
    warning: "border-yellow-500/50 bg-yellow-500/10",
    info: "border-cyber-cyan/50 bg-cyber-cyan/10",
    success: "border-green-500/50 bg-green-500/10",
  };

  const icons = {
    warning: AlertTriangle,
    info: Zap,
    success: Users,
  };

  const Icon = icons[type as keyof typeof icons];

  return (
    <motion.div
      className={`p-4 rounded-lg border ${colors[type as keyof typeof colors]}`}
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
      whileHover={{ scale: 1.02 }}
    >
      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 mt-0.5 ${type === "warning" ? "text-yellow-500" : type === "info" ? "text-cyber-cyan" : "text-green-400"}`} />
        <div>
          <h4 className="text-sm font-semibold text-white mb-1">{title}</h4>
          <p className="text-xs text-gray-400">{description}</p>
        </div>
      </div>
    </motion.div>
  );
}

export default function AIAnalysis() {
  return (
    <section className="py-20 px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-cyber-black via-cyber-dark to-cyber-black" />

      <div className="absolute inset-0 cyber-grid-bg opacity-20" />

      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-cyber-cyan to-transparent" />

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Brain className="w-6 h-6 text-cyber-purple" />
            <h2 className="text-3xl md:text-4xl font-bold">
              <span className="text-white">AI</span>
              <span className="text-cyber-purple">智能</span>
              <span className="text-white">分析</span>
            </h2>
          </div>
          <p className="text-gray-400 max-w-2xl mx-auto">
            基于多模态AI模型，深度分析俄语资讯内容，生成洞察报告
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div
            className="bg-cyber-dark/80 backdrop-blur-sm border border-cyber-gray rounded-xl p-8"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h3 className="text-lg font-bold text-white mb-6">用户情绪分析</h3>
            <div className="flex items-center justify-between">
              <SentimentChart data={mockAnalysis.sentiment} />
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-cyber-cyan" />
                  <span className="text-sm text-white">正面 {mockAnalysis.sentiment.positive}%</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-cyber-purple" />
                  <span className="text-sm text-white">中性 {mockAnalysis.sentiment.neutral}%</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-cyber-red" />
                  <span className="text-sm text-white">负面 {mockAnalysis.sentiment.negative}%</span>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="bg-cyber-dark/80 backdrop-blur-sm border border-cyber-gray rounded-xl p-8"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <h3 className="text-lg font-bold text-white mb-6">话题热度排行</h3>
            <div className="space-y-4">
              {mockAnalysis.topics.map((topic, index) => (
                <TopicBar key={topic.name} {...topic} />
              ))}
            </div>
          </motion.div>

          <motion.div
            className="bg-cyber-dark/80 backdrop-blur-sm border border-cyber-gray rounded-xl p-8"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            viewport={{ once: true }}
          >
            <h3 className="text-lg font-bold text-white mb-6">趋势预测</h3>
            <div className="flex items-start gap-4 p-4 bg-cyber-gray/50 rounded-lg">
              <TrendingUp className="w-6 h-6 text-cyber-red flex-shrink-0 mt-1" />
              <p className="text-gray-300 text-sm leading-relaxed">
                {mockAnalysis.prediction}
              </p>
            </div>
            <motion.button
              className="mt-6 flex items-center gap-2 text-cyber-cyan text-sm font-medium"
              whileHover={{ x: 5 }}
            >
              查看完整报告
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </motion.div>

          <motion.div
            className="bg-cyber-dark/80 backdrop-blur-sm border border-cyber-gray rounded-xl p-8"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
          >
            <h3 className="text-lg font-bold text-white mb-6">深度洞察</h3>
            <div className="space-y-4">
              {mockAnalysis.insights.map((insight, index) => (
                <InsightCard key={index} {...insight} />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}