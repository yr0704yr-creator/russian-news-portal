# 🚀 Vercel 快速部署指南

## 📋 准备工作

- GitHub / GitLab 账号
- Vercel 账号（免费注册）

---

## 🎯 部署步骤（5 分钟完成）

### 步骤 1：创建 GitHub 仓库

1. 访问 [github.com/new](https://github.com/new)
2. 填写仓库名称：`russian-news-portal`
3. 选择「Public」或「Private」
4. 点击「Create repository」

### 步骤 2：上传代码到 GitHub

**在项目目录中打开终端（PowerShell/CMD），依次执行：**

```bash
# 1. 初始化 Git
git init

# 2. 添加所有文件
git add .

# 3. 提交代码
git commit -m "Initial commit: 俄罗斯热点新闻门户"

# 4. 关联远程仓库（替换为你的用户名）
git remote add origin https://github.com/你的用户名/russian-news-portal.git

# 5. 推送到 GitHub
git branch -M main
git push -u origin main
```

### 步骤 3：部署到 Vercel

1. 访问 [vercel.com](https://vercel.com/) 并登录
2. 点击右上角「Add New Project」
3. 在「Import Git Repository」中找到你的仓库
4. 点击「Import」
5. 保持默认配置，点击「Deploy」
6. 等待 1-2 分钟，部署完成！

### 步骤 4：访问你的网站

部署完成后，你会获得一个类似：
`https://russian-news-portal-abc123.vercel.app` 的地址

点击即可访问！

---

## 🔧 配置环境变量（可选）

如果需要配置 API 密钥等环境变量：

1. 在 Vercel 项目页面，点击「Settings」→「Environment Variables」
2. 添加需要的变量（如 `SUPABASE_URL`、`OPENAI_API_KEY` 等）
3. 重新部署项目

---

## 🎨 自定义域名（可选）

1. 在 Vercel 项目页面，点击「Settings」→「Domains」
2. 输入你的域名（如 `news.yourdomain.com`）
3. 按照提示在域名商处配置 DNS 解析
4. Vercel 会自动配置 HTTPS

---

## 📊 Vercel 免费版额度

| 资源 | 免费额度 |
|------|----------|
| 带宽 | 100 GB/月 |
| Serverless 函数调用 | 100,000 次/日 |
| 构建时长 | 100 GB-hours/月 |
| 并发数 | 无限制 |

---

## 🔐 管理员登录

- **后台地址：** `你的域名/admin`
- **用户名：** `admin`
- **密码：** `admin123`

⚠️ **重要：部署后请立即修改密码！**

---

## 🔄 自动更新

每次你向 GitHub 推送代码，Vercel 都会自动重新部署！

```bash
# 修改代码后，只需要：
git add .
git commit -m "更新说明"
git push
```

Vercel 会检测到更新并自动重新部署。

---

## 🛠️ 常见问题

### Q: 部署失败怎么办？
A: 检查 Vercel 构建日志，确保：
- Node.js 版本 >= 18
- 所有依赖在 package.json 中
- 没有语法错误

### Q: 如何查看部署日志？
A: 在 Vercel 项目页面 → 「Deployments」→ 点击某次部署查看日志

### Q: 如何回滚到上一个版本？
A: 在「Deployments」页面 → 点击历史版本右侧的「⋮」→「Redeploy」

---

## 🎊 完成！

你的网站现在已经上线，可以支持大量用户同时访问了！Vercel 的全球 CDN 和自动扩缩容会确保网站快速稳定运行。

需要帮助？查看 [Vercel 文档](https://vercel.com/docs)
