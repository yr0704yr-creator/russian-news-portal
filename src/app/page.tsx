"use client";

import Hero from "@/components/Hero";
import NewsFeed from "@/components/NewsFeed";
import Trending from "@/components/Trending";
import Community from "@/components/Community";
import Footer from "@/components/Footer";
import ParticleBackground from "@/components/ParticleBackground";

export default function Home() {
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const navItems = [
    { label: "首页", id: "hero" },
    { label: "新闻", id: "news" },
    { label: "趋势", id: "trending" },
    { label: "社区", id: "community" },
    { label: "关于", id: "footer" },
  ];

  return (
    <main className="min-h-screen bg-cyber-black relative overflow-hidden">
      <ParticleBackground />

      <nav className="fixed top-0 left-0 right-0 z-50 bg-cyber-black/80 backdrop-blur-md border-b border-cyber-gray/50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyber-red to-cyber-purple flex items-center justify-center">
              <span className="text-white font-bold text-sm">R</span>
            </div>
            <span className="text-white font-bold hidden sm:block">Russian News</span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="text-sm text-gray-400 hover:text-cyber-cyan transition-colors relative group"
              >
                {item.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-cyber-cyan transition-all duration-300 group-hover:w-full" />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-cyber-dark/50 rounded-full border border-cyber-gray">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-gray-400 font-mono">LIVE</span>
            </div>
          </div>
        </div>
      </nav>

      <section id="hero">
        <Hero />
      </section>

      <section id="news">
        <NewsFeed />
      </section>

      <section id="trending">
        <Trending />
      </section>

      <section id="community">
        <Community />
      </section>

      <footer id="footer">
        <Footer />
      </footer>
    </main>
  );
}