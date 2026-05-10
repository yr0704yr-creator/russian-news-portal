# 部署指南

## 📋 项目概述
俄罗斯热点新闻 AI 聚合翻译门户网站 - 基于 Next.js 14 + React 18

## 🚀 快速部署方案

---

## 方案一：Vercel 一键部署（推荐 ⭐）

### 前置要求
- GitHub / GitLab 账号
- Vercel 账号（免费）

### 步骤
1. **上传代码到 Git 仓库**
   ```bash
   # 初始化 Git
   git init
   git add .
   git commit -m "Initial commit"
   
   # 创建 GitHub 仓库并推送
   git remote add origin https://github.com/你的用户名/russian-news-portal.git
   git push -u origin main
   ```

2. **连接到 Vercel**
   - 访问 [vercel.com](https://vercel.com/)
   - 点击「Add New Project」
   - 选择你的仓库
   - 点击「Deploy」

3. **完成！**
   - 部署后获得 `*.vercel.app` 域名
   - 自动 HTTPS，无需配置
   - 推送代码自动更新

---

## 方案二：Docker 部署

### 前置要求
- Docker 已安装
- Docker Compose 已安装

### 使用 Docker Compose 部署
```bash
# 1. 构建并启动
docker-compose up -d --build

# 2. 查看日志
docker-compose logs -f

# 3. 访问应用
# 浏览器打开 http://your-server-ip:3000
```

### 常用命令
```bash
# 停止服务
docker-compose down

# 重启服务
docker-compose restart

# 更新代码后重新构建
git pull
docker-compose up -d --build
```

---

## 方案三：传统 VPS 部署（Ubuntu 22.04）

### 1. 服务器初始化
```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# 验证安装
node -v
npm -v

# 安装 PM2
sudo npm install -g pm2

# 安装 Nginx
sudo apt install -y nginx
```

### 2. 部署项目
```bash
# 创建项目目录
sudo mkdir -p /var/www/russian-news-portal
sudo chown -R $USER:$USER /var/www/russian-news-portal
cd /var/www/russian-news-portal

# 克隆代码
git clone https://github.com/你的用户名/russian-news-portal.git .

# 安装依赖
npm install

# 构建项目
npm run build

# 使用 PM2 启动
pm2 start npm --name "russian-news" -- start
pm2 save
pm2 startup
```

### 3. 配置 Nginx 反向代理
```bash
# 创建配置文件
sudo nano /etc/nginx/sites-available/russian-news
```

**配置内容：**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    client_max_body_size 10M;
}
```

**启用配置：**
```bash
# 创建软链接
sudo ln -s /etc/nginx/sites-available/russian-news /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

### 4. 配置 SSL（Let's Encrypt）
```bash
# 安装 Certbot
sudo apt install -y certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo certbot renew --dry-run
```

---

## 方案四：本地开发环境

### Windows 本地运行
1. **下载并安装 Node.js**
   - 访问 [nodejs.org](https://nodejs.org/)
   - 下载 LTS 版本（20.x）
   - 安装完成后重启终端

2. **运行项目**
   ```bash
   # 进入项目目录
   cd f:\ai素材\AI   网站学习\网站搭建项目训练\6\russian-news-portal
   
   # 安装依赖
   npm install
   
   # 开发模式运行
   npm run dev
   
   # 或构建后运行
   npm run build
   npm start
   ```

3. **访问应用**
   - 浏览器打开：`http://localhost:3000`
   - 管理员后台：`http://localhost:3000/admin`

---

## 🔐 管理员账号

- **用户名：** `admin`
- **密码：** `admin123`

⚠️ **重要：部署后请立即修改管理员密码！**

---

## 📁 项目配置文件说明

| 文件 | 用途 |
|------|------|
| `Dockerfile` | Docker 镜像构建配置 |
| `docker-compose.yml` | Docker Compose 编排配置 |
| `.dockerignore` | Docker 构建忽略文件 |
| `next.config.js` | Next.js 配置（已配置 security headers） |

---

## 🛠️ 监控和维护

### PM2 常用命令
```bash
# 查看应用状态
pm2 status

# 查看日志
pm2 logs russian-news

# 重启应用
pm2 restart russian-news

# 停止应用
pm2 stop russian-news
```

### 备份数据
```bash
# 定期备份（添加到 crontab）
0 2 * * * tar -czf /backup/russian-news-$(date +\%Y\%m\%d).tar.gz /var/www/russian-news-portal
```

---

## 🔒 安全建议

1. **修改默认管理员密码**
2. **启用防火墙**
   ```bash
   sudo ufw allow 22/tcp
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw enable
   ```
3. **定期更新系统和依赖**
4. **配置日志轮转**
5. **使用强密码**

---

## 📞 常见问题

### Q: 构建失败怎么办？
A: 确保 Node.js 版本 >= 18，运行 `rm -rf node_modules package-lock.json && npm install` 重新安装依赖。

### Q: 端口 3000 被占用？
A: 修改 `next.config.js` 或 `docker-compose.yml` 中的端口配置。

### Q: 如何更新到最新版本？
A: 
```bash
git pull
npm install
npm run build
pm2 restart russian-news
```

---

## 🎯 推荐部署方案

| 使用场景 | 推荐方案 |
|----------|----------|
| 个人/小项目 | Vercel（免费、简单） |
| 中等规模项目 | Docker + VPS |
| 企业级项目 | Docker + Kubernetes |

---

**需要帮助？** 查看 [Next.js 官方文档](https://nextjs.org/docs)
