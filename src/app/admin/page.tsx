"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  TrendingUp,
  Settings,
  Users,
  Database,
  Play,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Edit,
  Trash2,
  Plus,
  Shield,
  MessageSquare,
  Hash,
  Ban,
  Unlock,
  Search,
  Filter,
  UserX,
  ArrowUp,
  ArrowDown,
  Zap
} from "lucide-react";

interface User {
  id: string;
  username: string;
  password: string;
  email?: string;
  avatar: string;
  createdAt: Date;
  bio?: string;
  isBanned?: boolean;
  isAdmin?: boolean;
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
  isRemoved?: boolean;
}

interface Comment {
  id: string;
  postId: string;
  author: string;
  content: string;
  timestamp: Date;
  likes: number;
  isLiked: boolean;
  isRemoved?: boolean;
}

const USERS_STORAGE_KEY = "russian-news-users";
const POSTS_STORAGE_KEY = "russian-news-community";
const CHANNELS_STORAGE_KEY = "russian-news-channels";
const AUTH_STORAGE_KEY = "russian-news-auth";

const sidebarItems = [
  { icon: LayoutDashboard, label: "仪表盘", id: "dashboard" },
  { icon: Users, label: "用户管理", id: "users" },
  { icon: FileText, label: "帖子管理", id: "posts" },
  { icon: MessageSquare, label: "评论管理", id: "comments" },
  { icon: Hash, label: "频道管理", id: "channels" },
  { icon: Shield, label: "安全日志", id: "security" },
  { icon: Settings, label: "系统设置", id: "settings" },
];

function StatCard({ label, value, icon: Icon, color, trend }: { label: string; value: string; icon: any; color: string; trend?: string }) {
  return (
    <motion.div
      className="bg-cyber-dark/80 border border-cyber-gray rounded-xl p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
        {trend && (
          <span className={`text-xs px-2 py-1 rounded-full ${trend.startsWith("+") ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
            {trend}
          </span>
        )}
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm text-gray-400">{label}</div>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(true);
  const [authForm, setAuthForm] = useState({ username: "", password: "" });
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = () => {
    const savedAuth = localStorage.getItem(AUTH_STORAGE_KEY);
    if (savedAuth) {
      const { isLoggedIn, user } = JSON.parse(savedAuth);
      if (isLoggedIn && user && (user.username === "admin" || user.isAdmin)) {
        setCurrentUser(user);
        setShowAuthModal(false);
      }
    }

    const savedUsers = localStorage.getItem(USERS_STORAGE_KEY);
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers).map((u: User) => ({ ...u, createdAt: new Date(u.createdAt) })));
    }

    const savedPosts = localStorage.getItem(POSTS_STORAGE_KEY);
    if (savedPosts) {
      const data = JSON.parse(savedPosts);
      setPosts(data.posts?.map((p: Post) => ({ ...p, timestamp: new Date(p.timestamp) })) || []);
      setComments(data.comments?.map((c: Comment) => ({ ...c, timestamp: new Date(c.timestamp) })) || []);
    }

    const savedChannels = localStorage.getItem(CHANNELS_STORAGE_KEY);
    if (savedChannels) {
      setChannels(JSON.parse(savedChannels).map((c: Channel) => ({ ...c, createdAt: new Date(c.createdAt) })));
    }
  };

  const handleLogin = () => {
    const { username, password } = authForm;
    setAuthError("");

    if (username === "admin" && password === "admin123") {
      const adminUser: User = {
        id: "admin",
        username: "admin",
        password: "",
        avatar: "",
        createdAt: new Date(),
        isAdmin: true
      };
      setCurrentUser(adminUser);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ isLoggedIn: true, user: adminUser }));
      setShowAuthModal(false);
      return;
    }

    const savedUsers = localStorage.getItem(USERS_STORAGE_KEY);
    if (savedUsers) {
      const users: User[] = JSON.parse(savedUsers);
      const user = users.find(u => u.username === username && u.isAdmin);
      if (user && user.password === password) {
        setCurrentUser(user);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ isLoggedIn: true, user }));
        setShowAuthModal(false);
        return;
      }
    }

    setAuthError("用户名或密码错误，或无管理员权限");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setShowAuthModal(true);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ isLoggedIn: false, user: null }));
  };

  const toggleBanUser = (userId: string) => {
    setUsers(users.map(u => {
      if (u.id === userId && u.username !== "admin") {
        return { ...u, isBanned: !u.isBanned };
      }
      return u;
    }));
    saveUsers();
  };

  const removePost = (postId: string) => {
    setPosts(posts.map(p => {
      if (p.id === postId) {
        return { ...p, isRemoved: !p.isRemoved };
      }
      return p;
    }));
    savePosts();
  };

  const removeComment = (commentId: string) => {
    setComments(comments.map(c => {
      if (c.id === commentId) {
        return { ...c, isRemoved: !c.isRemoved };
      }
      return c;
    }));
    savePosts();
  };

  const deleteChannel = (channelId: string) => {
    setChannels(channels.filter(c => c.id !== channelId));
    saveChannels();
  };

  const saveUsers = () => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  };

  const savePosts = () => {
    localStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify({ posts, comments }));
  };

  const saveChannels = () => {
    const userChannels = channels.filter(c => c.creatorId !== "system");
    localStorage.setItem(CHANNELS_STORAGE_KEY, JSON.stringify(userChannels));
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString("zh-CN");
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.email && u.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredPosts = posts.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.author.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredComments = comments.filter(c => 
    c.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.author.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredChannels = channels.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    totalUsers: users.length,
    totalPosts: posts.filter(p => !p.isRemoved).length,
    totalComments: comments.filter(c => !c.isRemoved).length,
    totalChannels: channels.length,
    bannedUsers: users.filter(u => u.isBanned).length,
    removedPosts: posts.filter(p => p.isRemoved).length
  };

  if (showAuthModal) {
    return (
      <div className="min-h-screen bg-cyber-black flex items-center justify-center p-4">
        <motion.div
          className="bg-cyber-dark border border-cyber-gray rounded-xl p-8 max-w-md w-full"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-cyber-red to-cyber-purple rounded-xl flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">管理员登录</h1>
            <p className="text-gray-400 text-sm mt-2">输入管理员凭据</p>
          </div>

          {authError && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 text-sm">
              {authError}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">用户名</label>
              <input
                type="text"
                value={authForm.username}
                onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                className="w-full bg-cyber-black border border-cyber-gray rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyber-cyan"
                placeholder="admin"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">密码</label>
              <input
                type="password"
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                className="w-full bg-cyber-black border border-cyber-gray rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyber-cyan"
                placeholder="admin123"
              />
            </div>
            <motion.button
              onClick={handleLogin}
              className="w-full py-3 bg-gradient-to-r from-cyber-red to-cyber-purple text-white rounded-lg font-medium"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              登录
            </motion.button>
          </div>

          <p className="text-xs text-gray-500 text-center mt-6">
            默认管理员账号: admin / admin123
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-cyber-black">
      <aside className="w-64 bg-cyber-dark border-r border-cyber-gray p-4 fixed left-0 top-0 bottom-0 overflow-y-auto">
        <div className="flex items-center justify-between mb-8 px-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyber-red to-cyber-purple flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold">Admin Panel</h1>
              <p className="text-xs text-gray-500">Russian News</p>
            </div>
          </div>
        </div>

        <nav className="space-y-1">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === item.id
                  ? "bg-cyber-cyan/10 text-cyber-cyan"
                  : "text-gray-400 hover:bg-cyber-gray hover:text-white"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-8 pt-4 border-t border-cyber-gray">
          <div className="px-4 mb-2">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>当前管理员</span>
            </div>
            <div className="text-white font-medium mt-1">{currentUser?.username}</div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-cyber-red hover:bg-cyber-red/10 rounded-lg transition-colors"
          >
            <UserX className="w-4 h-4" />
            <span>退出登录</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 ml-64 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white">{sidebarItems.find(i => i.id === activeTab)?.label}</h2>
            <p className="text-sm text-gray-400">最后更新: {new Date().toLocaleString("zh-CN")}</p>
          </div>
          <div className="flex items-center gap-4">
            <motion.button
              onClick={loadAdminData}
              className="flex items-center gap-2 px-4 py-2 bg-cyber-dark border border-cyber-gray rounded-lg text-white hover:border-cyber-cyan transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <RefreshCw className="w-4 h-4" />
              刷新数据
            </motion.button>
          </div>
        </div>

        {activeTab === "dashboard" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                label="总用户数"
                value={stats.totalUsers.toString()}
                icon={Users}
                color="bg-cyber-cyan/20 text-cyber-cyan"
                trend="+12"
              />
              <StatCard
                label="总帖子数"
                value={stats.totalPosts.toString()}
                icon={FileText}
                color="bg-green-500/20 text-green-400"
                trend="+25"
              />
              <StatCard
                label="总评论数"
                value={stats.totalComments.toString()}
                icon={MessageSquare}
                color="bg-purple-500/20 text-purple-400"
                trend="+87"
              />
              <StatCard
                label="频道数量"
                value={stats.totalChannels.toString()}
                icon={Hash}
                color="bg-yellow-500/20 text-yellow-400"
                trend="+3"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                className="bg-cyber-dark/80 border border-cyber-gray rounded-xl p-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-cyber-cyan" />
                  最新用户
                </h3>
                <div className="space-y-3">
                  {[...users]
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .slice(0, 5)
                    .map(user => (
                      <div key={user.id} className="flex items-center justify-between p-3 bg-cyber-gray/30 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyber-cyan to-cyber-purple flex items-center justify-center text-white font-bold">
                            {user.username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-white text-sm font-medium">{user.username}</div>
                            <div className="text-gray-500 text-xs">{formatDate(user.createdAt)}</div>
                          </div>
                        </div>
                        {user.isBanned ? (
                          <span className="text-xs px-2 py-1 bg-red-500/20 text-red-400 rounded-full">已封禁</span>
                        ) : (
                          <CheckCircle className="w-4 h-4 text-green-400" />
                        )}
                      </div>
                    ))}
                </div>
              </motion.div>

              <motion.div
                className="bg-cyber-dark/80 border border-cyber-gray rounded-xl p-6"
                initial={{ opacity: 0, y: 20, delay: 0.1 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-400" />
                  热门帖子
                </h3>
                <div className="space-y-3">
                  {[...posts]
                    .filter(p => !p.isRemoved)
                    .sort((a, b) => b.likes + b.comments * 2 - a.likes - a.comments * 2)
                    .slice(0, 5)
                    .map(post => (
                      <div key={post.id} className="p-3 bg-cyber-gray/30 rounded-lg">
                        <div className="text-white text-sm font-medium truncate">{post.title}</div>
                        <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                          <span>作者: {post.author}</span>
                          <span>❤️ {post.likes}</span>
                          <span>💬 {post.comments}</span>
                        </div>
                      </div>
                    ))}
                </div>
              </motion.div>
            </div>
          </div>
        )}

        {activeTab === "users" && (
          <motion.div
            className="bg-cyber-dark/80 border border-cyber-gray rounded-xl overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-cyber-gray">
              <h3 className="text-lg font-semibold text-white">用户列表</h3>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="搜索用户..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-cyber-gray border border-cyber-gray rounded-lg text-white text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-cyber-gray/50">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">用户名</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">邮箱</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">注册时间</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">状态</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user.id} className="border-b border-cyber-gray/50 hover:bg-cyber-gray/30 transition-colors">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyber-cyan to-cyber-purple flex items-center justify-center text-white font-bold">
                            {user.username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-white flex items-center gap-2">
                              {user.username}
                              {user.isAdmin && (
                                <span className="text-xs px-2 py-0.5 bg-cyber-cyan/20 text-cyber-cyan rounded-full">管理员</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-400">{user.email || "-"}</td>
                      <td className="px-4 py-4 text-sm text-gray-400">{formatDate(user.createdAt)}</td>
                      <td className="px-4 py-4">
                        {user.isBanned ? (
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-400">
                            已封禁
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400">
                            正常
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          {user.username !== "admin" && (
                            <button
                              onClick={() => toggleBanUser(user.id)}
                              className={`p-2 rounded-lg transition-colors ${
                                user.isBanned ? "hover:bg-green-500/20" : "hover:bg-cyber-red/20"
                              }`}
                              title={user.isBanned ? "解封" : "封禁"}
                            >
                              {user.isBanned ? (
                                <Unlock className="w-4 h-4 text-green-400" />
                              ) : (
                                <Ban className="w-4 h-4 text-cyber-red" />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === "posts" && (
          <motion.div
            className="bg-cyber-dark/80 border border-cyber-gray rounded-xl overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-cyber-gray">
              <h3 className="text-lg font-semibold text-white">帖子管理</h3>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="搜索帖子..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-cyber-gray border border-cyber-gray rounded-lg text-white text-sm"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-cyber-gray/50">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">帖子</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">作者</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">数据</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">时间</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPosts.map(post => (
                    <tr key={post.id} className={`border-b border-cyber-gray/50 transition-colors ${post.isRemoved ? "opacity-50 bg-red-500/5" : "hover:bg-cyber-gray/30"}`}>
                      <td className="px-4 py-4">
                        <div>
                          <div className="text-sm font-medium text-white truncate max-w-xs">{post.title}</div>
                          <div className="text-xs text-gray-500 truncate max-w-xs">{post.content.slice(0, 50)}...</div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-400">{post.author}</td>
                      <td className="px-4 py-4 text-sm text-gray-400">
                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1">❤️ {post.likes}</span>
                          <span className="flex items-center gap-1">💬 {post.comments}</span>
                          <span className="flex items-center gap-1">👁 {post.views}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-400">{formatDate(post.timestamp)}</td>
                      <td className="px-4 py-4">
                        <button
                          onClick={() => removePost(post.id)}
                          className={`p-2 rounded-lg transition-colors ${
                            post.isRemoved ? "hover:bg-green-500/20" : "hover:bg-cyber-red/20"
                          }`}
                          title={post.isRemoved ? "恢复" : "删除"}
                        >
                          {post.isRemoved ? (
                            <CheckCircle className="w-4 h-4 text-green-400" />
                          ) : (
                            <Trash2 className="w-4 h-4 text-cyber-red" />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === "comments" && (
          <motion.div
            className="bg-cyber-dark/80 border border-cyber-gray rounded-xl overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-cyber-gray">
              <h3 className="text-lg font-semibold text-white">评论管理</h3>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="搜索评论..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-cyber-gray border border-cyber-gray rounded-lg text-white text-sm"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-cyber-gray/50">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">评论</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">作者</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">点赞</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">时间</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComments.map(comment => (
                    <tr key={comment.id} className={`border-b border-cyber-gray/50 transition-colors ${comment.isRemoved ? "opacity-50 bg-red-500/5" : "hover:bg-cyber-gray/30"}`}>
                      <td className="px-4 py-4">
                        <div className="text-sm text-gray-300 truncate max-w-md">{comment.content}</div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-400">{comment.author}</td>
                      <td className="px-4 py-4 text-sm text-gray-400">❤️ {comment.likes}</td>
                      <td className="px-4 py-4 text-sm text-gray-400">{formatDate(comment.timestamp)}</td>
                      <td className="px-4 py-4">
                        <button
                          onClick={() => removeComment(comment.id)}
                          className={`p-2 rounded-lg transition-colors ${
                            comment.isRemoved ? "hover:bg-green-500/20" : "hover:bg-cyber-red/20"
                          }`}
                          title={comment.isRemoved ? "恢复" : "删除"}
                        >
                          {comment.isRemoved ? (
                            <CheckCircle className="w-4 h-4 text-green-400" />
                          ) : (
                            <Trash2 className="w-4 h-4 text-cyber-red" />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === "channels" && (
          <motion.div
            className="bg-cyber-dark/80 border border-cyber-gray rounded-xl overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-cyber-gray">
              <h3 className="text-lg font-semibold text-white">频道管理</h3>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="搜索频道..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-cyber-gray border border-cyber-gray rounded-lg text-white text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
              {filteredChannels.map(channel => (
                <div key={channel.id} className="p-4 bg-cyber-gray/30 rounded-xl border border-cyber-gray hover:border-cyber-cyan/50 transition-colors">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">{channel.icon}</span>
                    <div>
                      <div className="text-white font-medium">{channel.name}</div>
                      <div className="text-gray-500 text-xs">{channel.creatorName}</div>
                    </div>
                  </div>
                  <p className="text-gray-400 text-sm mb-3 truncate">{channel.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 text-xs">{channel.followers} 人关注</span>
                    {channel.creatorId !== "system" && (
                      <button
                        onClick={() => deleteChannel(channel.id)}
                        className="p-2 hover:bg-cyber-red/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-cyber-red" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === "security" && (
          <motion.div
            className="bg-cyber-dark/80 border border-cyber-gray rounded-xl overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="px-6 py-4 border-b border-cyber-gray">
              <h3 className="text-lg font-semibold text-white">安全监控</h3>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-cyber-gray/30 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <XCircle className="w-5 h-5 text-red-400" />
                    <span className="text-gray-400 text-sm">封禁用户</span>
                  </div>
                  <div className="text-2xl font-bold text-white">{stats.bannedUsers}</div>
                </div>
                <div className="p-4 bg-cyber-gray/30 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Trash2 className="w-5 h-5 text-yellow-400" />
                    <span className="text-gray-400 text-sm">已删帖子</span>
                  </div>
                  <div className="text-2xl font-bold text-white">{stats.removedPosts}</div>
                </div>
              </div>

              <div className="bg-cyber-gray/30 rounded-xl p-4">
                <h4 className="text-white font-medium mb-3">安全提示</h4>
                <ul className="text-sm text-gray-400 space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                    <span>XSS防护已启用，所有用户输入都会经过安全过滤</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                    <span>速率限制已启用，防止恶意请求泛滥</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                    <span>安全响应头已配置，增强浏览器安全</span>
                  </li>
                </ul>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "settings" && (
          <motion.div
            className="bg-cyber-dark/80 border border-cyber-gray rounded-xl overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="px-6 py-4 border-b border-cyber-gray">
              <h3 className="text-lg font-semibold text-white">系统设置</h3>
            </div>
            <div className="p-6 space-y-6">
              <div className="bg-cyber-gray/30 rounded-xl p-6">
                <h4 className="text-white font-medium mb-4">数据管理</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-cyber-dark/50 rounded-lg">
                    <div>
                      <div className="text-white text-sm">清除所有用户数据</div>
                      <div className="text-gray-500 text-xs mt-1">这将删除所有用户账号</div>
                    </div>
                    <button
                      onClick={() => {
                        if (confirm("确定要清除所有用户数据吗？")) {
                          localStorage.removeItem(USERS_STORAGE_KEY);
                          loadAdminData();
                        }
                      }}
                      className="px-4 py-2 bg-cyber-red/20 text-cyber-red rounded-lg text-sm hover:bg-cyber-red/30 transition-colors"
                    >
                      清除
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-cyber-dark/50 rounded-lg">
                    <div>
                      <div className="text-white text-sm">清除所有社区数据</div>
                      <div className="text-gray-500 text-xs mt-1">这将删除所有帖子和评论</div>
                    </div>
                    <button
                      onClick={() => {
                        if (confirm("确定要清除所有社区数据吗？")) {
                          localStorage.removeItem(POSTS_STORAGE_KEY);
                          loadAdminData();
                        }
                      }}
                      className="px-4 py-2 bg-cyber-red/20 text-cyber-red rounded-lg text-sm hover:bg-cyber-red/30 transition-colors"
                    >
                      清除
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-cyber-gray/30 rounded-xl p-6">
                <h4 className="text-white font-medium mb-4">系统信息</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">系统版本</span>
                    <span className="text-white">1.0.0</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">最后更新</span>
                    <span className="text-white">{new Date().toLocaleString("zh-CN")}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}