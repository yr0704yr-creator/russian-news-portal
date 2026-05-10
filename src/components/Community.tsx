"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, MessageCircle, ThumbsUp, Clock, User, Send, Hash, 
  ChevronDown, ChevronRight, Pin, Flame, Image, Link2, Smile,
  Search, Share2, Bookmark, Eye, TrendingUp, ArrowUpDown,
  BarChart3, Zap, Shield, AlertTriangle
} from "lucide-react";
import {
  sanitizeInput,
  stripHtml,
  detectXSS,
  checkRateLimit,
  validateInput,
  hashPassword,
  secureCompare
} from "@/lib/security";

interface Post {
  id: string;
  title: string;
  content: string;
  author: string;
  authorAvatar: string;
  likes: number;
  comments: number;
  views: number;
  timestamp: Date;
  tags: string[];
  isLiked: boolean;
  isPinned: boolean;
  isHot: boolean;
  isCollected: boolean;
}

interface Comment {
  id: string;
  postId: string;
  author: string;
  content: string;
  timestamp: Date;
  likes: number;
  isLiked: boolean;
}

interface Channel {
  id: string;
  name: string;
  icon: string;
  description: string;
  creatorId: string;
  creatorName: string;
  createdAt: Date;
  followers: number;
  isFollowed: boolean;
}

interface SubComment {
  id: string;
  commentId: string;
  author: string;
  content: string;
  timestamp: Date;
}

interface User {
  id: string;
  username: string;
  password: string;
  email?: string;
  avatar: string;
  createdAt: Date;
  bio?: string;
  isAdmin?: boolean;
  isBanned?: boolean;
}

interface AuthState {
  isLoggedIn: boolean;
  user: User | null;
}

const USERS_STORAGE_KEY = "russian-news-users";
const AUTH_STORAGE_KEY = "russian-news-auth";
const STORAGE_KEY = "russian-news-community";

const CHANNELS_STORAGE_KEY = "russian-news-channels";
const CHANNEL_FOLLOWS_KEY = "russian-news-channel-follows";

const defaultChannels: Channel[] = [
  { id: "all", name: "全部", icon: "🔥", description: "综合讨论区", creatorId: "system", creatorName: "系统", createdAt: new Date(), followers: 0, isFollowed: true },
  { id: "market", name: "市场资讯", icon: "📈", description: "俄罗斯市场动态", creatorId: "system", creatorName: "系统", createdAt: new Date(), followers: 0, isFollowed: true },
  { id: "trade", name: "跨境贸易", icon: "🌍", description: "中俄贸易交流", creatorId: "system", creatorName: "系统", createdAt: new Date(), followers: 0, isFollowed: true },
  { id: "tech", name: "科技数码", icon: "💻", description: "俄罗斯科技资讯", creatorId: "system", creatorName: "系统", createdAt: new Date(), followers: 0, isFollowed: true },
  { id: "travel", name: "旅游生活", icon: "✈️", description: "俄罗斯旅游攻略", creatorId: "system", creatorName: "系统", createdAt: new Date(), followers: 0, isFollowed: true },
  { id: "ask", name: "问答求助", icon: "❓", description: "有问必答", creatorId: "system", creatorName: "系统", createdAt: new Date(), followers: 0, isFollowed: true },
];

export default function Community() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [subComments, setSubComments] = useState<SubComment[]>([]);
  const [channels, setChannels] = useState<Channel[]>(defaultChannels);
  const [followedChannelIds, setFollowedChannelIds] = useState<string[]>(["all", "market", "trade", "tech", "travel", "ask"]);
  const [activeChannel, setActiveChannel] = useState("all");
  const [showPostModal, setShowPostModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState<Post | null>(null);
  const [newPost, setNewPost] = useState({ title: "", content: "", tags: [] as string[] });
  const [newComment, setNewComment] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"hot" | "new" | "reply">("hot");
  const [replyTarget, setReplyTarget] = useState<{ commentId: string; author: string } | null>(null);
  const [authState, setAuthState] = useState<AuthState>({ isLoggedIn: false, user: null });
  const [showAuthModal, setShowAuthModal] = useState<"login" | "register" | null>(null);
  const [authForm, setAuthForm] = useState({ username: "", password: "", confirmPassword: "", email: "" });
  const [authError, setAuthError] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [newChannel, setNewChannel] = useState({ name: "", icon: "📌", description: "" });
  const [showChannelManager, setShowChannelManager] = useState(false);

  useEffect(() => {
    const savedAuth = localStorage.getItem(AUTH_STORAGE_KEY);
    if (savedAuth) {
      const { isLoggedIn, user } = JSON.parse(savedAuth);
      setAuthState({ isLoggedIn, user: user ? { ...user, createdAt: new Date(user.createdAt) } : null });
    }

    const savedChannels = localStorage.getItem(CHANNELS_STORAGE_KEY);
    if (savedChannels) {
      const parsed = JSON.parse(savedChannels);
      const loadedChannels = parsed.map((c: Channel) => ({ ...c, createdAt: new Date(c.createdAt) }));
      setChannels([...defaultChannels, ...loadedChannels.filter((c: Channel) => !defaultChannels.find(dc => dc.id === c.id))]);
    }

    const savedFollows = localStorage.getItem(CHANNEL_FOLLOWS_KEY);
    if (savedFollows) {
      setFollowedChannelIds(JSON.parse(savedFollows));
    }

    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      const { posts: savedPosts, comments: savedComments } = JSON.parse(savedData);
      setPosts(savedPosts.map((p: Post) => ({ ...p, timestamp: new Date(p.timestamp) })));
      setComments(savedComments.map((c: Comment) => ({ ...c, timestamp: new Date(c.timestamp) })));
    } else {
      initMockData();
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authState));
  }, [authState]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ posts, comments }));
  }, [posts, comments]);

  useEffect(() => {
    const userChannels = channels.filter(c => c.creatorId !== "system");
    localStorage.setItem(CHANNELS_STORAGE_KEY, JSON.stringify(userChannels));
  }, [channels]);

  useEffect(() => {
    localStorage.setItem(CHANNEL_FOLLOWS_KEY, JSON.stringify(followedChannelIds));
  }, [followedChannelIds]);

  const getUsers = (): User[] => {
    const savedUsers = localStorage.getItem(USERS_STORAGE_KEY);
    return savedUsers ? JSON.parse(savedUsers).map((u: User) => ({ ...u, createdAt: new Date(u.createdAt) })) : [];
  };

  const saveUsers = (users: User[]) => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  };

  const handleCreateChannel = () => {
    if (!newChannel.name.trim() || !authState.user) return;

    const channel: Channel = {
      id: Date.now().toString(),
      name: newChannel.name,
      icon: newChannel.icon,
      description: newChannel.description,
      creatorId: authState.user.id,
      creatorName: authState.user.username,
      createdAt: new Date(),
      followers: 1,
      isFollowed: true,
    };

    setChannels([...channels, channel]);
    setFollowedChannelIds([...followedChannelIds, channel.id]);
    setNewChannel({ name: "", icon: "📌", description: "" });
    setShowCreateChannel(false);
  };

  const handleFollowChannel = (channelId: string) => {
    if (!followedChannelIds.includes(channelId)) {
      setFollowedChannelIds([...followedChannelIds, channelId]);
      setChannels(channels.map(c => c.id === channelId ? { ...c, followers: c.followers + 1 } : c));
    } else {
      if (channelId !== "all") {
        setFollowedChannelIds(followedChannelIds.filter(id => id !== channelId));
        setChannels(channels.map(c => c.id === channelId ? { ...c, followers: Math.max(0, c.followers - 1) } : c));
      }
    }
  };

  const getFollowedChannels = () => {
    return channels.filter(c => followedChannelIds.includes(c.id));
  };

  const handleRegister = () => {
    const { username, password, confirmPassword, email } = authForm;
    setAuthError("");

    const rateLimit = checkRateLimit("register");
    if (!rateLimit.allowed) {
      setAuthError(`注册过于频繁，请 ${Math.ceil(rateLimit.resetIn / 1000)} 秒后重试`);
      return;
    }

    if (detectXSS(username) || detectXSS(password) || detectXSS(email)) {
      setAuthError("输入包含可疑内容，已被拦截");
      return;
    }

    const usernameValidation = validateInput(username, "username");
    if (!usernameValidation.valid) {
      setAuthError(usernameValidation.error!);
      return;
    }

    const passwordValidation = validateInput(password, "password");
    if (!passwordValidation.valid) {
      setAuthError(passwordValidation.error!);
      return;
    }

    if (password !== confirmPassword) {
      setAuthError("两次密码输入不一致");
      return;
    }

    const sanitizedUsername = sanitizeInput(username);
    const sanitizedEmail = email ? sanitizeInput(email) : "";

    const users = getUsers();
    if (users.find(u => u.username === sanitizedUsername)) {
      setAuthError("用户名已存在");
      return;
    }

    const newUser: User = {
      id: Date.now().toString(),
      username: sanitizedUsername,
      password: hashPassword(password),
      email: sanitizedEmail || undefined,
      avatar: "",
      createdAt: new Date(),
    };

    users.push(newUser);
    saveUsers(users);

    setAuthState({ isLoggedIn: true, user: { ...newUser, password: "" } });
    setShowAuthModal(null);
    setAuthForm({ username: "", password: "", confirmPassword: "", email: "" });
  };

  const handleLogin = () => {
    const { username, password } = authForm;
    setAuthError("");

    const rateLimit = checkRateLimit("login", username);
    if (!rateLimit.allowed) {
      setAuthError(`登录过于频繁，请 ${Math.ceil(rateLimit.resetIn / 1000)} 秒后重试`);
      return;
    }

    if (!username.trim() || !password.trim()) {
      setAuthError("用户名和密码不能为空");
      return;
    }

    if (detectXSS(username) || detectXSS(password)) {
      setAuthError("输入包含可疑内容，已被拦截");
      return;
    }

    const sanitizedUsername = sanitizeInput(username);
    
    // 检查默认管理员账号
    if (username === "admin" && password === "admin123") {
      const adminUser: User = {
        id: "admin",
        username: "admin",
        password: "",
        avatar: "",
        createdAt: new Date(),
        isAdmin: true
      };
      setAuthState({ isLoggedIn: true, user: adminUser });
      setShowAuthModal(null);
      setAuthForm({ username: "", password: "", confirmPassword: "", email: "" });
      return;
    }

    const users = getUsers();
    const user = users.find(u => u.username === sanitizedUsername && secureCompare(u.password, hashPassword(password)));

    if (!user) {
      setAuthError("用户名或密码错误");
      return;
    }

    setAuthState({ isLoggedIn: true, user: { ...user, password: "" } });
    setShowAuthModal(null);
    setAuthForm({ username: "", password: "", confirmPassword: "", email: "" });
  };

  const handleLogout = () => {
    setAuthState({ isLoggedIn: false, user: null });
    setShowUserMenu(false);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("请选择图片文件");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("图片大小不能超过2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setAvatarPreview(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAvatar = () => {
    if (!avatarPreview || !authState.user) return;

    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === authState.user!.id);
    if (userIndex !== -1) {
      users[userIndex].avatar = avatarPreview;
      saveUsers(users);
      setAuthState({ ...authState, user: { ...authState.user, avatar: avatarPreview } });
    }
    setShowAvatarModal(false);
    setAvatarPreview(null);
  };

  const getDefaultAvatar = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  const initMockData = () => {
    const mockPosts: Post[] = [
      {
        id: "1",
        title: "2024年俄罗斯电商市场分析报告",
        content: "根据最新数据，2024年俄罗斯电商市场规模预计达到3.8万亿卢布，同比增长25%。主要增长驱动力包括：\n\n1. 本土平台崛起（Wildberries、Ozon）\n2. 跨境电商恢复增长\n3. 移动支付普及\n4. 消费者对品质商品需求提升\n\n有兴趣的朋友可以一起探讨进入俄罗斯市场的机会！",
        author: "跨境电商达人",
        authorAvatar: "K",
        likes: 128,
        comments: 23,
        views: 1542,
        timestamp: new Date(Date.now() - 3600000),
        tags: ["市场", "电商"],
        isLiked: false,
        isPinned: true,
        isHot: true,
        isCollected: false,
      },
      {
        id: "2",
        title: "求助：俄罗斯物流问题",
        content: "有没有大佬知道现在发俄罗斯的物流时效怎么样？之前用的专线最近有点慢，想换一家。主要发电子产品，希望能推荐靠谱的物流商。",
        author: "新手卖家小王",
        authorAvatar: "W",
        likes: 45,
        comments: 18,
        views: 678,
        timestamp: new Date(Date.now() - 7200000),
        tags: ["物流", "求助"],
        isLiked: false,
        isPinned: false,
        isHot: false,
        isCollected: false,
      },
      {
        id: "3",
        title: "Yandex AI助手体验分享",
        content: "最近试用了Yandex新出的AI助手，感觉功能挺强大的！俄语翻译准确率很高，还能生成文案、写代码。推荐大家试试，免费版就很好用。",
        author: "科技爱好者",
        authorAvatar: "T",
        likes: 89,
        comments: 12,
        views: 934,
        timestamp: new Date(Date.now() - 10800000),
        tags: ["科技", "AI"],
        isLiked: false,
        isPinned: false,
        isHot: true,
        isCollected: false,
      },
      {
        id: "4",
        title: "俄罗斯旅游攻略2024",
        content: "计划今年夏天去俄罗斯旅游，有没有去过的朋友分享一下攻略？主要想去莫斯科和圣彼得堡，求推荐必去景点和特色美食！",
        author: "旅行爱好者",
        authorAvatar: "L",
        likes: 67,
        comments: 34,
        views: 1256,
        timestamp: new Date(Date.now() - 14400000),
        tags: ["旅游", "攻略"],
        isLiked: false,
        isPinned: false,
        isHot: false,
        isCollected: false,
      },
      {
        id: "5",
        title: "中俄贸易最新政策解读",
        content: "最近中俄贸易又有新政策出台，关税优惠范围扩大了。有没有做外贸的朋友一起讨论下新政策带来的机遇和挑战？",
        author: "外贸老司机",
        authorAvatar: "M",
        likes: 156,
        comments: 45,
        views: 2341,
        timestamp: new Date(Date.now() - 18000000),
        tags: ["贸易", "政策"],
        isLiked: false,
        isPinned: true,
        isHot: true,
        isCollected: false,
      },
    ];

    const mockComments: Comment[] = [
      { id: "c1", postId: "1", author: "小明", content: "分析得很到位！", timestamp: new Date(Date.now() - 3000000), likes: 5, isLiked: false },
      { id: "c2", postId: "1", author: "跨境新手", content: "请问进入俄罗斯市场需要注意什么？", timestamp: new Date(Date.now() - 2500000), likes: 3, isLiked: false },
      { id: "c3", postId: "2", author: "物流专家", content: "可以试试菜鸟的俄罗斯专线，时效比较稳定", timestamp: new Date(Date.now() - 6000000), likes: 8, isLiked: false },
      { id: "c4", postId: "3", author: "AI爱好者", content: "确实好用，Yandex在NLP方面做得很不错", timestamp: new Date(Date.now() - 9000000), likes: 4, isLiked: false },
    ];

    setPosts(mockPosts);
    setComments(mockComments);
  };

  const handlePost = () => {
    if (!newPost.title.trim() || !newPost.content.trim() || !authState.user) return;

    const rateLimit = checkRateLimit("post", authState.user.id);
    if (!rateLimit.allowed) {
      alert(`发帖过于频繁，请 ${Math.ceil(rateLimit.resetIn / 1000)} 秒后重试`);
      return;
    }

    if (detectXSS(newPost.title) || detectXSS(newPost.content)) {
      alert("内容包含可疑内容，已被拦截");
      return;
    }

    const postValidation = validateInput(newPost.content, "post");
    if (!postValidation.valid) {
      alert(postValidation.error!);
      return;
    }

    const sanitizedTitle = sanitizeInput(newPost.title);
    const sanitizedContent = sanitizeInput(newPost.content);
    const sanitizedTags = newPost.tags.map(tag => sanitizeInput(tag));

    const post: Post = {
      id: Date.now().toString(),
      title: sanitizedTitle,
      content: stripHtml(sanitizedContent),
      author: authState.user.username,
      authorAvatar: authState.user.avatar || getDefaultAvatar(authState.user.username),
      likes: 0,
      comments: 0,
      views: 0,
      timestamp: new Date(),
      tags: sanitizedTags,
      isLiked: false,
      isPinned: false,
      isHot: false,
      isCollected: false,
    };

    setPosts([post, ...posts]);
    setNewPost({ title: "", content: "", tags: [] });
    setShowPostModal(false);
  };

  const handleComment = () => {
    if (!newComment.trim() || !authState.user || !showDetailModal) return;

    const rateLimit = checkRateLimit("comment", authState.user.id);
    if (!rateLimit.allowed) {
      alert(`评论过于频繁，请 ${Math.ceil(rateLimit.resetIn / 1000)} 秒后重试`);
      return;
    }

    if (detectXSS(newComment)) {
      alert("评论包含可疑内容，已被拦截");
      return;
    }

    const commentValidation = validateInput(newComment, "comment");
    if (!commentValidation.valid) {
      alert(commentValidation.error!);
      return;
    }

    const sanitizedContent = sanitizeInput(newComment);

    const comment: Comment = {
      id: Date.now().toString(),
      postId: showDetailModal.id,
      author: authState.user.username,
      content: stripHtml(sanitizedContent),
      timestamp: new Date(),
      likes: 0,
      isLiked: false,
    };

    setComments([comment, ...comments]);
    setPosts(posts.map(p => 
      p.id === showDetailModal!.id ? { ...p, comments: p.comments + 1 } : p
    ));
    setNewComment("");
    setReplyTarget(null);
  };

  const handleReply = (commentId: string, author: string) => {
    setReplyTarget({ commentId, author });
  };

  const handleLike = (postId: string) => {
    setPosts(posts.map(p => 
      p.id === postId 
        ? { ...p, likes: p.isLiked ? p.likes - 1 : p.likes + 1, isLiked: !p.isLiked }
        : p
    ));
  };

  const handleCollect = (postId: string) => {
    setPosts(posts.map(p => 
      p.id === postId ? { ...p, isCollected: !p.isCollected } : p
    ));
  };

  const handleShare = (post: Post) => {
    if (navigator.share) {
      navigator.share({
        title: post.title,
        text: post.content.substring(0, 100) + "...",
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("链接已复制到剪贴板");
    }
  };

  const handleCommentLike = (commentId: string) => {
    setComments(comments.map(c => 
      c.id === commentId
        ? { ...c, likes: c.isLiked ? c.likes - 1 : c.likes + 1, isLiked: !c.isLiked }
        : c
    ));
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return "刚刚";
    if (minutes < 60) return `${minutes}分钟前`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}小时前`;
    const days = Math.floor(hours / 24);
    return `${days}天前`;
  };

  const formatNumber = (num: number) => {
    if (num >= 10000) return `${(num / 10000).toFixed(1)}万`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
    return num.toString();
  };

  const [onlineCount, setOnlineCount] = useState(5500);

  useEffect(() => {
    const realOnline = Math.floor(Math.random() * 5000) + 500;
    const count = realOnline > 10000 ? realOnline * 5 : realOnline * 10;
    setOnlineCount(count);
  }, []);

  const getOnlineCount = () => onlineCount;

  const availableTags = ["市场", "电商", "科技", "旅游", "求助", "贸易", "AI", "政策", "攻略", "经济"];

  const filteredPosts = activeChannel === "all"
    ? posts 
    : posts.filter(p => {
        const channel = channels.find(c => c.id === activeChannel);
        if (!channel) return true;
        const tagMap: Record<string, string[]> = {
          market: ["市场", "电商", "经济"],
          trade: ["贸易", "跨境", "政策"],
          tech: ["科技", "AI", "数码"],
          travel: ["旅游", "攻略", "生活"],
          ask: ["求助", "问答"],
        };
        if (channel.creatorId === "system" && tagMap[activeChannel]) {
          return p.tags.some(t => tagMap[activeChannel]?.includes(t));
        }
        return p.tags.includes(channel.name);
      });

  const searchedPosts = filteredPosts.filter(post => 
    post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const sortedPosts = [...searchedPosts].sort((a, b) => {
    if (sortBy === "hot") {
      const scoreA = a.likes * 2 + a.comments * 3 + a.views * 0.1;
      const scoreB = b.likes * 2 + b.comments * 3 + b.views * 0.1;
      return scoreB - scoreA;
    }
    if (sortBy === "new") {
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    }
    if (sortBy === "reply") {
      return b.comments - a.comments;
    }
    return 0;
  });

  const pinnedPosts = sortedPosts.filter(p => p.isPinned);
  const normalPosts = sortedPosts.filter(p => !p.isPinned);

  return (
    <section className="relative py-16 px-4 sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyber-black/50 to-transparent" />

      <div className="relative max-w-6xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-cyber-dark/50 backdrop-blur-sm border border-cyber-gray rounded-xl p-4 sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Users className="text-cyber-purple" size={20} />
                  <span className="text-white font-semibold">我关注的频道</span>
                </div>
                {authState.isLoggedIn && authState.user && (
                  <button
                    onClick={() => setShowChannelManager(true)}
                    className="text-gray-400 hover:text-cyber-cyan transition-colors"
                    title="管理频道"
                  >
                    <BarChart3 size={18} />
                  </button>
                )}
              </div>
              
              <nav className="space-y-1">
                {getFollowedChannels().map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => setActiveChannel(channel.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
                      activeChannel === channel.id
                        ? "bg-cyber-cyan/10 text-cyber-cyan border-l-2 border-cyber-cyan"
                        : "text-gray-400 hover:bg-cyber-gray/50"
                    }`}
                  >
                    <span className="text-lg">{channel.icon}</span>
                    <div className="flex-1 text-left">
                      <div className="text-sm font-medium">{channel.name}</div>
                      <div className="text-xs text-gray-500">{channel.creatorId === "system" ? "" : `${channel.creatorName} · `}{channel.followers}人关注</div>
                    </div>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </nav>
              
              {!authState.isLoggedIn && (
                <div className="mt-4 pt-4 border-t border-cyber-gray">
                  <p className="text-gray-500 text-xs text-center mb-2">登录后可创建和关注更多频道</p>
                  <button
                    onClick={() => setShowAuthModal("login")}
                    className="w-full px-3 py-2 bg-cyber-cyan/20 text-cyber-cyan rounded-lg text-sm hover:bg-cyber-cyan/30 transition-colors"
                  >
                    登录 / 注册
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">俄罗斯资讯吧</h2>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-gray-400">{formatNumber(posts.length)} 条帖子</span>
                  <span className="text-cyber-cyan">
                    <span className="w-2 h-2 bg-green-500 rounded-full inline-block mr-1 animate-pulse"></span>
                    当前在线: {formatNumber(getOnlineCount())} 人
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {authState.isLoggedIn && authState.user ? (
                  <>
                    {(authState.user.username === "admin" || authState.user.isAdmin) && (
                      <a
                        href="/admin"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-cyber-dark border border-cyber-cyan rounded-lg text-cyber-cyan hover:bg-cyber-cyan/10 transition-all"
                      >
                        <Shield size={16} />
                        <span>管理</span>
                      </a>
                    )}
                    <motion.button
                      onClick={() => {
                        if (!authState.user) {
                          setShowAuthModal("login");
                          return;
                        }
                        setShowPostModal(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyber-red to-cyber-purple text-white rounded-lg font-medium hover:opacity-90 transition-all"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Send size={16} />
                      <span>发帖</span>
                    </motion.button>
                    <div className="relative">
                      <button
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        className="flex items-center gap-2 px-3 py-2 bg-cyber-dark/50 border border-cyber-gray rounded-lg hover:border-cyber-cyan/50 transition-colors"
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyber-cyan to-cyber-purple flex items-center justify-center overflow-hidden">
                          {authState.user.avatar ? (
                            <img src={authState.user.avatar} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-white font-bold text-sm">{getDefaultAvatar(authState.user.username)}</span>
                          )}
                        </div>
                        <span className="text-white text-sm font-medium">{authState.user.username}</span>
                        <ChevronDown size={16} className="text-gray-400" />
                      </button>
                      
                      <AnimatePresence>
                        {showUserMenu && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="absolute right-0 mt-2 w-48 bg-cyber-dark border border-cyber-gray rounded-xl shadow-xl overflow-hidden z-50"
                          >
                            <button
                              onClick={() => { setShowAvatarModal(true); setShowUserMenu(false); }}
                              className="w-full flex items-center gap-2 px-4 py-3 text-gray-300 hover:bg-cyber-gray/50 transition-colors"
                            >
                              <Image size={16} />
                              <span>更换头像</span>
                            </button>
                            <button
                              onClick={handleLogout}
                              className="w-full flex items-center gap-2 px-4 py-3 text-gray-300 hover:bg-cyber-red/20 hover:text-cyber-red transition-colors"
                            >
                              <User size={16} />
                              <span>退出登录</span>
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </>
                ) : (
                  <>
                    <motion.button
                      onClick={() => setShowAuthModal("login")}
                      className="flex items-center gap-2 px-4 py-2 bg-cyber-dark/50 border border-cyber-gray text-white rounded-lg font-medium hover:border-cyber-cyan/50 transition-all"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <User size={16} />
                      <span>登录</span>
                    </motion.button>
                    <motion.button
                      onClick={() => setShowAuthModal("register")}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyber-cyan to-cyber-purple text-white rounded-lg font-medium hover:opacity-90 transition-all"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Users size={16} />
                      <span>注册</span>
                    </motion.button>
                  </>
                )}
              </div>
            </div>

            <div className="bg-cyber-dark/50 backdrop-blur-sm border border-cyber-gray rounded-xl p-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜索帖子标题、内容或标签..."
                    className="w-full pl-10 pr-4 py-2 bg-cyber-black/50 border border-cyber-gray rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyber-cyan"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex bg-cyber-black/50 border border-cyber-gray rounded-lg p-1">
                    <button
                      onClick={() => setSortBy("hot")}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-sm transition-colors ${
                        sortBy === "hot" ? "bg-cyber-cyan text-black" : "text-gray-400 hover:text-white"
                      }`}
                    >
                      <Flame size={14} />
                      <span>热门</span>
                    </button>
                    <button
                      onClick={() => setSortBy("new")}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-sm transition-colors ${
                        sortBy === "new" ? "bg-cyber-cyan text-black" : "text-gray-400 hover:text-white"
                      }`}
                    >
                      <Clock size={14} />
                      <span>最新</span>
                    </button>
                    <button
                      onClick={() => setSortBy("reply")}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-sm transition-colors ${
                        sortBy === "reply" ? "bg-cyber-cyan text-black" : "text-gray-400 hover:text-white"
                      }`}
                    >
                      <MessageCircle size={14} />
                      <span>回复</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <AnimatePresence>
                {[...pinnedPosts, ...normalPosts].map((post) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`bg-cyber-dark/50 backdrop-blur-sm border rounded-xl p-5 hover:border-cyber-cyan/30 transition-colors ${
                      post.isPinned ? "border-yellow-500/50" : "border-cyber-gray"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyber-cyan to-cyber-purple flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {post.authorAvatar && post.authorAvatar.startsWith("data:") ? (
                          <img src={post.authorAvatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-white font-bold">{post.authorAvatar}</span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {post.isPinned && (
                            <span className="flex items-center gap-1 px-2 py-0.5 bg-yellow-500/20 text-yellow-400 rounded text-xs">
                              <Pin size={12} />
                              置顶
                            </span>
                          )}
                          {post.isHot && (
                            <span className="flex items-center gap-1 px-2 py-0.5 bg-cyber-red/20 text-cyber-red rounded text-xs">
                              <Flame size={12} />
                              热门
                            </span>
                          )}
                          {post.tags.map(tag => (
                            <span key={tag} className="px-2 py-0.5 bg-cyber-gray text-gray-400 rounded text-xs">
                              #{tag}
                            </span>
                          ))}
                        </div>

                        <h3 
                          className="text-lg font-semibold text-white hover:text-cyber-cyan cursor-pointer mb-2 transition-colors line-clamp-2"
                          onClick={() => setShowDetailModal(post)}
                        >
                          {post.title}
                        </h3>

                        <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                          {post.content}
                        </p>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>{post.author}</span>
                            <span>{formatTime(post.timestamp)}</span>
                            <span className="flex items-center gap-1"><Eye size={12} />{formatNumber(post.views)}</span>
                          </div>

                          <div className="flex items-center gap-3">
                            <button 
                              onClick={() => handleLike(post.id)}
                              className={`flex items-center gap-1 transition-colors ${post.isLiked ? "text-cyber-red" : "text-gray-500 hover:text-cyber-red"}`}
                            >
                              <ThumbsUp size={14} className={post.isLiked ? "fill-current" : ""} />
                              <span className="text-sm">{formatNumber(post.likes)}</span>
                            </button>
                            <button 
                              onClick={() => setShowDetailModal(post)}
                              className="flex items-center gap-1 text-gray-500 hover:text-cyber-cyan transition-colors"
                            >
                              <MessageCircle size={14} />
                              <span className="text-sm">{formatNumber(post.comments)}</span>
                            </button>
                            <button 
                              onClick={() => handleCollect(post.id)}
                              className={`flex items-center gap-1 transition-colors ${post.isCollected ? "text-yellow-400" : "text-gray-500 hover:text-yellow-400"}`}
                            >
                              <Bookmark size={14} className={post.isCollected ? "fill-current" : ""} />
                            </button>
                            <button 
                              onClick={() => handleShare(post)}
                              className="flex items-center gap-1 text-gray-500 hover:text-cyber-cyan transition-colors"
                            >
                              <Share2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {filteredPosts.length === 0 && (
              <div className="text-center py-16">
                <Users className="mx-auto text-gray-600 mb-4" size={48} />
                <p className="text-gray-400">暂无帖子，快来发布第一条吧！</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showPostModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowPostModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-cyber-dark border border-cyber-gray rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-white">发表新帖</h3>
                  <button 
                    onClick={() => setShowPostModal(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4">
                  {authState.isLoggedIn && authState.user ? (
                    <div className="flex items-center gap-3 px-4 py-3 bg-cyber-cyan/10 border border-cyber-cyan/30 rounded-lg">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyber-cyan to-cyber-purple flex items-center justify-center overflow-hidden">
                        {authState.user.avatar ? (
                          <img src={authState.user.avatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-white font-bold">{getDefaultAvatar(authState.user.username)}</span>
                        )}
                      </div>
                      <div>
                        <div className="text-white font-medium">{authState.user.username}</div>
                        <div className="text-gray-500 text-xs">当前登录用户</div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-gray-400 mb-3">登录后才能发布帖子</p>
                      <button
                        onClick={() => { setShowPostModal(false); setShowAuthModal("login"); }}
                        className="px-6 py-2 bg-cyber-cyan text-black rounded-lg font-medium"
                      >
                        去登录
                      </button>
                    </div>
                  )}

                  <div>
                    <label className="block text-gray-400 text-sm mb-2">标题</label>
                    <input
                      type="text"
                      value={newPost.title}
                      onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                      placeholder="输入帖子标题"
                      className="w-full bg-cyber-black/50 border border-cyber-gray rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-cyber-cyan"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 text-sm mb-2">内容</label>
                    <textarea
                      value={newPost.content}
                      onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                      placeholder="分享你的观点..."
                      className="w-full h-48 bg-cyber-black/50 border border-cyber-gray rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyber-cyan resize-none"
                    />
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <Hash size={16} className="text-gray-500" />
                    {["市场", "电商", "科技", "旅游", "求助", "贸易"].map(tag => (
                      <button
                        key={tag}
                        className="px-3 py-1 bg-cyber-gray text-gray-400 rounded-full text-xs hover:bg-cyber-gray/80"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 text-gray-500 text-xs">
                    <Image size={16} />
                    <span>图片</span>
                    <span className="mx-2">|</span>
                    <Link2 size={16} />
                    <span>链接</span>
                    <span className="mx-2">|</span>
                    <Smile size={16} />
                    <span>表情</span>
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => setShowPostModal(false)}
                    className="px-6 py-2 bg-cyber-gray text-gray-300 rounded-lg hover:bg-cyber-gray/80"
                  >
                    取消
                  </button>
                  <motion.button
                    onClick={handlePost}
                    disabled={!newPost.title.trim() || !newPost.content.trim() || !authorName.trim()}
                    className="px-6 py-2 bg-cyber-cyan text-black rounded-lg font-medium disabled:opacity-50"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    发布
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDetailModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowDetailModal(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-cyber-dark border border-cyber-gray rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyber-cyan to-cyber-purple flex items-center justify-center overflow-hidden">
                      {showDetailModal.authorAvatar && showDetailModal.authorAvatar.startsWith("data:") ? (
                        <img src={showDetailModal.authorAvatar} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-white font-bold">{showDetailModal.authorAvatar}</span>
                      )}
                    </div>
                    <div>
                      <div className="text-white font-medium">{showDetailModal.author}</div>
                      <div className="text-gray-500 text-xs">{formatTime(showDetailModal.timestamp)}</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowDetailModal(null)}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <h2 className="text-xl font-bold text-white mb-4">{showDetailModal.title}</h2>

                <div className="flex items-center gap-4 mb-6">
                  {showDetailModal.tags.map(tag => (
                    <span key={tag} className="px-2 py-1 bg-cyber-gray text-gray-400 rounded text-xs">
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="bg-cyber-black/50 rounded-lg p-4 mb-6">
                  <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">
                    {showDetailModal.content}
                  </p>
                </div>

                <div className="flex items-center gap-6 mb-6">
                  <button 
                    onClick={() => handleLike(showDetailModal.id)}
                    className={`flex items-center gap-2 transition-colors ${showDetailModal.isLiked ? "text-cyber-red" : "text-gray-500 hover:text-cyber-red"}`}
                  >
                    <ThumbsUp size={18} className={showDetailModal.isLiked ? "fill-current" : ""} />
                    <span>{formatNumber(showDetailModal.likes)}</span>
                  </button>
                  <div className="flex items-center gap-2 text-gray-500">
                    <MessageCircle size={18} />
                    <span>{formatNumber(showDetailModal.comments)} 评论</span>
                  </div>
                </div>

                <div className="border-t border-cyber-gray pt-4">
                  <h4 className="text-white font-medium mb-4">评论 ({showDetailModal.comments})</h4>

                  {authState.isLoggedIn && authState.user ? (
                    <div className="flex gap-3 mb-4">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyber-cyan to-cyber-purple flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {authState.user.avatar ? (
                          <img src={authState.user.avatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-white font-bold text-sm">{getDefaultAvatar(authState.user.username)}</span>
                        )}
                      </div>
                      <div className="flex-1">
                        {replyTarget && (
                          <div className="flex items-center justify-between mb-2 px-3 py-1 bg-cyber-gray/30 rounded-lg">
                            <span className="text-sm text-gray-400">回复 <span className="text-cyber-cyan">{replyTarget.author}</span></span>
                            <button onClick={() => { setReplyTarget(null); setNewComment(""); }} className="text-gray-500 hover:text-white text-xs">✕</button>
                          </div>
                        )}
                        <textarea
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder={replyTarget ? `回复 ${replyTarget.author}...` : "写下你的评论..."}
                          className="w-full h-16 bg-cyber-black/50 border border-cyber-gray rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-cyber-cyan resize-none"
                        />
                        <div className="flex justify-end mt-2">
                          <motion.button
                            onClick={handleComment}
                            disabled={!newComment.trim()}
                            className="px-4 py-2 bg-cyber-cyan text-black rounded-lg text-sm font-medium disabled:opacity-50"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            {replyTarget ? "回复" : "发表评论"}
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4 mb-4 bg-cyber-black/30 rounded-lg">
                      <p className="text-gray-400 mb-3">登录后才能评论</p>
                      <button
                        onClick={() => { setShowDetailModal(null); setShowAuthModal("login"); }}
                        className="px-6 py-2 bg-cyber-cyan text-black rounded-lg font-medium"
                      >
                        去登录
                      </button>
                    </div>
                  )}

                  <div className="space-y-4">
                    {comments
                      .filter(c => c.postId === showDetailModal.id)
                      .map(comment => (
                        <div key={comment.id} className="flex gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyber-cyan to-cyber-purple flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-sm">{comment.author.charAt(0).toUpperCase()}</span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-white font-medium text-sm">{comment.author}</span>
                              <span className="text-gray-500 text-xs">{formatTime(comment.timestamp)}</span>
                            </div>
                            <p className="text-gray-400 text-sm mb-2">{comment.content}</p>
                            <div className="flex items-center gap-4">
                              <button 
                                onClick={() => handleCommentLike(comment.id)}
                                className={`flex items-center gap-1 text-xs transition-colors ${comment.isLiked ? "text-cyber-red" : "text-gray-500 hover:text-cyber-red"}`}
                              >
                                <ThumbsUp size={12} className={comment.isLiked ? "fill-current" : ""} />
                                <span>{comment.likes}</span>
                              </button>
                              <button 
                                onClick={() => { 
                                  setReplyTarget({ commentId: comment.id, author: comment.author });
                                  setNewComment(`@${comment.author} `);
                                }}
                                className="text-xs text-gray-500 hover:text-cyber-cyan transition-colors"
                              >
                                回复
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>

                  {comments.filter(c => c.postId === showDetailModal.id).length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      暂无评论，来抢沙发吧！
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAuthModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => { setShowAuthModal(null); setAuthForm({ username: "", password: "", confirmPassword: "", email: "" }); setAuthError(""); }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-cyber-dark border border-cyber-gray rounded-xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-white">
                    {showAuthModal === "login" ? "登录" : "注册新用户"}
                  </h3>
                  <button 
                    onClick={() => { setShowAuthModal(null); setAuthForm({ username: "", password: "", confirmPassword: "", email: "" }); setAuthError(""); }}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                {authError && (
                  <div className="mb-4 px-4 py-3 bg-cyber-red/20 border border-cyber-red/50 rounded-lg text-cyber-red text-sm">
                    {authError}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">用户名</label>
                    <input
                      type="text"
                      value={authForm.username}
                      onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                      placeholder="输入用户名"
                      className="w-full bg-cyber-black/50 border border-cyber-gray rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-cyber-cyan"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 text-sm mb-2">密码</label>
                    <input
                      type="password"
                      value={authForm.password}
                      onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                      placeholder="输入密码"
                      className="w-full bg-cyber-black/50 border border-cyber-gray rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-cyber-cyan"
                    />
                  </div>

                  {showAuthModal === "register" && (
                    <>
                      <div>
                        <label className="block text-gray-400 text-sm mb-2">确认密码</label>
                        <input
                          type="password"
                          value={authForm.confirmPassword}
                          onChange={(e) => setAuthForm({ ...authForm, confirmPassword: e.target.value })}
                          placeholder="再次输入密码"
                          className="w-full bg-cyber-black/50 border border-cyber-gray rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-cyber-cyan"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-400 text-sm mb-2">邮箱（选填）</label>
                        <input
                          type="email"
                          value={authForm.email}
                          onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                          placeholder="输入邮箱（选填）"
                          className="w-full bg-cyber-black/50 border border-cyber-gray rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-cyber-cyan"
                        />
                      </div>
                    </>
                  )}
                </div>

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => { setShowAuthModal(null); setAuthForm({ username: "", password: "", confirmPassword: "", email: "" }); setAuthError(""); }}
                    className="px-6 py-2 bg-cyber-gray text-gray-300 rounded-lg hover:bg-cyber-gray/80"
                  >
                    取消
                  </button>
                  <motion.button
                    onClick={showAuthModal === "login" ? handleLogin : handleRegister}
                    className="px-6 py-2 bg-cyber-cyan text-black rounded-lg font-medium"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {showAuthModal === "login" ? "登录" : "注册"}
                  </motion.button>
                </div>

                <div className="mt-4 text-center text-sm text-gray-400">
                  {showAuthModal === "login" ? (
                    <>
                      还没有账号？
                      <button
                        onClick={() => { setAuthError(""); setAuthForm({ username: "", password: "", confirmPassword: "", email: "" }); setShowAuthModal("register"); }}
                        className="text-cyber-cyan hover:underline ml-1"
                      >
                        立即注册
                      </button>
                    </>
                  ) : (
                    <>
                      已有账号？
                      <button
                        onClick={() => { setAuthError(""); setAuthForm({ username: "", password: "", confirmPassword: "", email: "" }); setShowAuthModal("login"); }}
                        className="text-cyber-cyan hover:underline ml-1"
                      >
                        立即登录
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAvatarModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => { setShowAvatarModal(false); setAvatarPreview(null); }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-cyber-dark border border-cyber-gray rounded-xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-white">更换头像</h3>
                  <button 
                    onClick={() => { setShowAvatarModal(false); setAvatarPreview(null); }}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex flex-col items-center">
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-cyber-cyan to-cyber-purple flex items-center justify-center mb-4 overflow-hidden border-4 border-cyber-gray">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="" className="w-full h-full object-cover" />
                    ) : authState.user?.avatar ? (
                      <img src={authState.user.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white font-bold text-4xl">{authState.user ? getDefaultAvatar(authState.user.username) : "?"}</span>
                    )}
                  </div>

                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                    <span className="flex items-center gap-2 px-4 py-2 bg-cyber-cyan text-black rounded-lg font-medium hover:bg-cyber-cyan/80 transition-colors">
                      <Image size={16} />
                      选择图片
                    </span>
                  </label>
                  <p className="text-gray-500 text-xs mt-2">支持 JPG、PNG 格式，最大 2MB</p>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => { setShowAvatarModal(false); setAvatarPreview(null); }}
                    className="px-6 py-2 bg-cyber-gray text-gray-300 rounded-lg hover:bg-cyber-gray/80"
                  >
                    取消
                  </button>
                  <motion.button
                    onClick={handleSaveAvatar}
                    disabled={!avatarPreview}
                    className="px-6 py-2 bg-cyber-cyan text-black rounded-lg font-medium disabled:opacity-50"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    保存
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showChannelManager && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowChannelManager(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-cyber-dark border border-cyber-gray rounded-xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-cyber-gray">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-white">频道管理</h3>
                  <button 
                    onClick={() => setShowChannelManager(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6">
                <div className="mb-6">
                  <h4 className="text-white font-medium mb-3">发现频道</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {channels.filter(c => !followedChannelIds.includes(c.id) && c.id !== "all").map(channel => (
                      <div
                        key={channel.id}
                        className="p-3 bg-cyber-black/50 border border-cyber-gray rounded-lg hover:border-cyber-cyan/50 transition-colors"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xl">{channel.icon}</span>
                          <span className="text-white font-medium text-sm">{channel.name}</span>
                        </div>
                        <p className="text-gray-500 text-xs mb-2 line-clamp-1">{channel.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500 text-xs">{channel.followers}人关注</span>
                          <button
                            onClick={() => handleFollowChannel(channel.id)}
                            className="px-3 py-1 bg-cyber-cyan/20 text-cyber-cyan rounded text-xs hover:bg-cyber-cyan/30 transition-colors"
                          >
                            + 关注
                          </button>
                        </div>
                      </div>
                    ))}
                    {channels.filter(c => !followedChannelIds.includes(c.id) && c.id !== "all").length === 0 && (
                      <p className="col-span-full text-gray-500 text-sm text-center py-4">已关注所有频道</p>
                    )}
                  </div>
                </div>
                
                <div className="mb-6">
                  <h4 className="text-white font-medium mb-3">我关注的频道</h4>
                  <div className="space-y-2">
                    {getFollowedChannels().filter(c => c.id !== "all").map(channel => (
                      <div
                        key={channel.id}
                        className="flex items-center justify-between p-3 bg-cyber-black/50 border border-cyber-gray rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{channel.icon}</span>
                          <div>
                            <div className="text-white font-medium text-sm">{channel.name}</div>
                            <div className="text-gray-500 text-xs">
                              {channel.creatorId === "system" ? "" : `创建者: ${channel.creatorName} · `}{channel.followers}人关注
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleFollowChannel(channel.id)}
                          className="px-3 py-1 bg-cyber-red/20 text-cyber-red rounded text-xs hover:bg-cyber-red/30 transition-colors"
                        >
                          取消关注
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="p-6 border-t border-cyber-gray">
                <motion.button
                  onClick={() => { setShowChannelManager(false); setShowCreateChannel(true); }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-cyber-cyan to-cyber-purple text-white rounded-lg font-medium hover:opacity-90 transition-all"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <Zap size={18} />
                  <span>创建新频道</span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCreateChannel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowCreateChannel(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-cyber-dark border border-cyber-gray rounded-xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-white">创建频道</h3>
                  <button 
                    onClick={() => setShowCreateChannel(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">频道名称</label>
                    <input
                      type="text"
                      value={newChannel.name}
                      onChange={(e) => setNewChannel({ ...newChannel, name: e.target.value })}
                      placeholder="输入频道名称"
                      className="w-full bg-cyber-black/50 border border-cyber-gray rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-cyber-cyan"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 text-sm mb-2">选择图标</label>
                    <div className="flex flex-wrap gap-2">
                      {["📌", "💼", "🏠", "🚗", "💻", "📱", "🎮", "🎯", "💡", "🔥", "⭐", "🌟", "🎪", "🏆", "📚", "🎨"].map(emoji => (
                        <button
                          key={emoji}
                          onClick={() => setNewChannel({ ...newChannel, icon: emoji })}
                          className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center transition-colors ${
                            newChannel.icon === emoji
                              ? "bg-cyber-cyan/20 border border-cyber-cyan"
                              : "bg-cyber-black/50 border border-cyber-gray hover:border-cyber-cyan/50"
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-400 text-sm mb-2">频道描述</label>
                    <textarea
                      value={newChannel.description}
                      onChange={(e) => setNewChannel({ ...newChannel, description: e.target.value })}
                      placeholder="简单描述一下你的频道"
                      className="w-full h-24 bg-cyber-black/50 border border-cyber-gray rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-cyber-cyan resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => setShowCreateChannel(false)}
                    className="px-6 py-2 bg-cyber-gray text-gray-300 rounded-lg hover:bg-cyber-gray/80"
                  >
                    取消
                  </button>
                  <motion.button
                    onClick={handleCreateChannel}
                    disabled={!newChannel.name.trim()}
                    className="px-6 py-2 bg-cyber-cyan text-black rounded-lg font-medium disabled:opacity-50"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    创建
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}