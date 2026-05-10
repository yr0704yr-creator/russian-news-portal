"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import dynamic from "next/dynamic";

const Globe = dynamic(() => import("./Globe"), { ssr: false });

function CursorFollower() {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const springConfig = { damping: 25, stiffness: 200 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
    };

    window.addEventListener("mousemove", moveCursor);
    return () => window.removeEventListener("mousemove", moveCursor);
  }, [cursorX, cursorY]);

  return (
    <motion.div
      className="fixed top-0 left-0 w-20 h-20 pointer-events-none z-50"
      style={{
        x: cursorXSpring,
        y: cursorYSpring,
      }}
    >
      <div className="absolute inset-0 border border-cyber-cyan/50 rounded-full" />
      <div className="absolute inset-4 border border-cyber-red/50 rounded-full animate-pulse" />
    </motion.div>
  );
}

function DataStream() {
  const characters = "俄罗热点新闻数据同步中".split("");
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div className="absolute right-0 top-1/4 h-96 overflow-hidden opacity-20">
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="font-mono text-xs text-cyber-cyan"
          initial={{ y: -100 }}
          animate={{ y: "100vh" }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
          style={{ x: Math.random() * 100 }}
        >
          {characters[Math.floor(Math.random() * characters.length)]}
          {Math.random() > 0.5 ? "█" : "▓"}
        </motion.div>
      ))}
    </div>
  );
}

function StatsCounter() {
  const stats = [
    { label: "实时新闻", value: 12847, suffix: "+" },
    { label: "翻译文章", value: 8432, suffix: "+" },
    { label: "活跃源", value: 156, suffix: "" },
    { label: "AI分析", value: 3421, suffix: "+" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 + index * 0.1 }}
          className="hud-corner bg-cyber-dark/50 backdrop-blur-sm border border-cyber-gray px-4 py-3"
        >
          <div className="text-2xl md:text-3xl font-bold text-cyber-cyan font-mono">
            {stat.value.toLocaleString()}{stat.suffix}
          </div>
          <div className="text-xs text-gray-400 uppercase tracking-wider">
            {stat.label}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-cyber-black via-cyber-dark to-cyber-black" />

      <div className="absolute inset-0 cyber-grid-bg" />

      <Globe />

      <CursorFollower />

      <DataStream />

      <motion.div
        className="relative z-10 text-center px-4 max-w-5xl mx-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <motion.div
          className="inline-block mb-6 px-4 py-2 bg-cyber-dark/80 border border-cyber-cyan/30"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <span className="text-cyber-cyan font-mono text-sm tracking-wider">
            ▸ LIVE DATA FEED ACTIVE
          </span>
        </motion.div>

        <motion.h1
          className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <span className="text-white">实时同步</span>
          <br />
          <span className="text-gradient">俄罗斯互联网热点</span>
        </motion.h1>

        <motion.p
          className="text-lg md:text-xl text-gray-400 mb-8 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          AI驱动的俄语资讯情报平台
          <br />
          <span className="text-cyber-cyan">自动翻译</span> · <span className="text-cyber-red">智能分析</span> · <span className="text-cyber-purple">实时更新</span>
        </motion.p>

        <motion.div
          className="flex flex-wrap justify-center gap-4 mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <button className="px-8 py-4 bg-gradient-to-r from-cyber-red to-cyber-purple text-white font-semibold rounded hover:opacity-90 transition-all glow-red">
            开始探索
          </button>
          <button className="px-8 py-4 bg-transparent border border-cyber-cyan text-cyber-cyan font-semibold rounded hover:bg-cyber-cyan/10 transition-all">
            了解更多
          </button>
        </motion.div>

        <StatsCounter />
      </motion.div>

      <motion.div
        className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-cyber-black to-transparent"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      />

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <motion.div
          className="w-6 h-10 border-2 border-cyber-cyan/50 rounded-full flex justify-center"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <motion.div
            className="w-1.5 h-1.5 bg-cyber-cyan rounded-full mt-2"
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        </motion.div>
      </div>
    </section>
  );
}