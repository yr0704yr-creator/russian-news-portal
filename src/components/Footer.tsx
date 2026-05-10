"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Rss,
  Mail,
  Github,
  Twitter,
  Globe,
  Database,
  Shield,
  Cpu,
  Server,
  Activity,
} from "lucide-react";

function DataStreamFooter() {
  const [isClient, setIsClient] = useState(false);
  const [data, setData] = useState<{ text: string; duration: number; delay: number }[]>([]);

  useEffect(() => {
    setIsClient(true);
    const chars = "01".split("");
    const newData = Array.from({ length: 50 }, () => ({
      text: Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join(""),
      duration: 3 + Math.random() * 2,
      delay: Math.random() * 2,
    }));
    setData(newData);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div className="absolute bottom-0 left-0 right-0 h-32 overflow-hidden opacity-10 pointer-events-none">
      {data.map((row, i) => (
        <div
          key={i}
          className="font-mono text-xs text-cyber-cyan leading-none"
          style={{
            position: "absolute",
            bottom: `${i * 2}%`,
            animation: `data-stream ${row.duration}s linear infinite`,
            animationDelay: `${row.delay}s`,
          }}
        >
          {row.text}
        </div>
      ))}
    </div>
  );
}

function StatusIndicator() {
  const [status, setStatus] = useState({
    api: "online",
    database: "online",
    ai: "online",
  });

  return (
    <div className="flex items-center gap-6">
      {Object.entries(status).map(([key, value]) => (
        <div key={key} className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${value === "online" ? "bg-green-400 animate-pulse" : "bg-cyber-red"}`} />
          <span className="text-xs text-gray-500 uppercase">{key}</span>
        </div>
      ))}
    </div>
  );
}

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const links = {
    产品: ["新闻源", "趋势监控", "AI分析", "移动应用"],
    技术: ["API文档", "数据说明", "技术架构", "开源项目"],
    关于: ["关于我们", "加入团队", "联系方式", "合作伙伴"],
    法律: ["用户协议", "隐私政策", "Cookie政策"],
  };

  const stats = [
    { label: "数据节点", value: "156", icon: Globe },
    { label: "日处理", value: "100万+", icon: Database },
    { label: "AI模型", value: "12", icon: Cpu },
    { label: "服务可用性", value: "99.9%", icon: Server },
  ];

  return (
    <footer className="relative bg-cyber-dark border-t border-cyber-gray">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyber-cyan to-transparent" />

      <DataStreamFooter />

      <div className="max-w-7xl mx-auto px-4 pt-16 pb-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyber-red to-cyber-purple flex items-center justify-center">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Russian News</h3>
                <p className="text-xs text-gray-500">AI聚合翻译平台</p>
              </div>
            </div>

            <p className="text-gray-400 text-sm mb-6 max-w-md">
              实时同步俄罗斯互联网热点内容，AI驱动的俄语资讯情报平台。
              自动翻译为中文，为全球华语用户提供第一手的俄罗斯资讯。
            </p>

            <div className="flex gap-4">
              {[
                { icon: Twitter, href: "#" },
                { icon: Github, href: "#" },
                { icon: Mail, href: "#" },
                { icon: Rss, href: "#" },
              ].map((item, index) => (
                <motion.a
                  key={index}
                  href={item.href}
                  className="w-10 h-10 rounded-lg bg-cyber-gray/50 flex items-center justify-center text-gray-400 hover:text-cyber-cyan hover:bg-cyber-gray transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <item.icon className="w-5 h-5" />
                </motion.a>
              ))}
            </div>
          </div>

          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <h4 className="text-sm font-semibold text-white mb-4">{category}</h4>
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="text-sm text-gray-400 hover:text-cyber-cyan transition-colors"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-cyber-gray/30 rounded-xl mb-8">
          {stats.map((stat, index) => (
            <div key={stat.label} className="text-center">
              <stat.icon className="w-5 h-5 text-cyber-cyan mx-auto mb-2" />
              <div className="text-2xl font-bold text-white font-mono">{stat.value}</div>
              <div className="text-xs text-gray-500">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-cyber-gray">
          <div className="flex items-center gap-6 mb-4 md:mb-0">
            <StatusIndicator />
          </div>

          <div className="text-sm text-gray-500">
            © {currentYear} Russian News Portal. All rights reserved.
          </div>

          <div className="flex items-center gap-2 mt-4 md:mt-0">
            <Shield className="w-4 h-4 text-green-400" />
            <span className="text-xs text-gray-500">SOC 2 认证</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes data-stream {
          0% {
            transform: translateY(0);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(-100vh);
            opacity: 0;
          }
        }
      `}</style>
    </footer>
  );
}