"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { TrendingUp, Clock, Globe, ChevronRight, Sparkles } from "lucide-react";

interface NewsCardProps {
  title: string;
  translatedTitle: string;
  source: string;
  time: string;
  category: string;
  heatScore: number;
  summary: string;
  imageUrl?: string;
  index: number;
}

export default function NewsCard({
  title,
  translatedTitle,
  source,
  time,
  category,
  heatScore,
  summary,
  imageUrl,
  index,
}: NewsCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["7.5deg", "-7.5deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-7.5deg", "7.5deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (rect) {
      const width = rect.width;
      const height = rect.height;
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const xPct = mouseX / width - 0.5;
      const yPct = mouseY / height - 0.5;
      x.set(xPct);
      y.set(yPct);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  const categoryColors: Record<string, string> = {
    政治: "text-cyber-red",
    经济: "text-cyber-cyan",
    科技: "text-cyber-purple",
    社会: "text-yellow-400",
    国际: "text-green-400",
  };

  return (
    <motion.div
      ref={cardRef}
      className="relative"
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
    >
      <div
        className={`
          relative bg-cyber-dark/80 backdrop-blur-sm border border-cyber-gray
          rounded-xl overflow-hidden cursor-pointer group
          transition-all duration-300
          ${isHovered ? "border-cyber-cyan/50 glow-cyan" : ""}
        `}
        style={{ transform: "translateZ(50px)" }}
      >
        {imageUrl && (
          <div className="relative h-40 sm:h-48 overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
              style={{ backgroundImage: `url(${imageUrl})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-cyber-dark via-cyber-dark/50 to-transparent" />
            <div className="absolute top-4 left-4">
              <span className={`px-3 py-1 text-xs font-semibold rounded-full bg-black/50 backdrop-blur-sm ${categoryColors[category] || "text-white"}`}>
                {category}
              </span>
            </div>
            <div className="absolute top-4 right-4 flex items-center gap-1 px-3 py-1 bg-cyber-red/80 backdrop-blur-sm rounded-full">
              <TrendingUp className="w-3 h-3" />
              <span className="text-xs font-mono">{heatScore}</span>
            </div>
          </div>
        )}

        {!imageUrl && (
          <div className="h-2 bg-gradient-to-r from-cyber-red via-cyber-purple to-cyber-cyan" />
        )}

        <div className="p-5">
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
            <Globe className="w-3 h-3" />
            <span>{source}</span>
            <span>•</span>
            <Clock className="w-3 h-3" />
            <span>{time}</span>
          </div>

          <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-cyber-cyan transition-colors">
            {translatedTitle}
          </h3>

          <p className="text-sm text-gray-400 mb-3 line-clamp-2">
            {title}
          </p>

          <p className="text-sm text-gray-500 line-clamp-2 mb-4">
            {summary}
          </p>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyber-purple" />
              <span className="text-xs text-cyber-purple">AI翻译</span>
            </div>
            <motion.button
              className="flex items-center gap-1 text-cyber-cyan text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity"
              whileHover={{ x: 5 }}
            >
              阅读全文
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        {isHovered && (
          <>
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
              <div className="absolute top-0 left-0 w-20 h-20 border-l-2 border-t-2 border-cyber-cyan/30" />
              <div className="absolute bottom-0 right-0 w-20 h-20 border-b-2 border-r-2 border-cyber-red/30" />
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}