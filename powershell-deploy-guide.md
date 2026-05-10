# 🚀 Windows PowerShell 完整部署指南

## 📋 准备工作

### 1. 安装必要工具

#### Git
- 下载地址：https://git-scm.com/download/win
- 安装时选择：「Use Git from Windows Command Prompt」

#### Node.js
- 下载地址：https://nodejs.org/zh-cn/download/
- 安装LTS版本（推荐20.x）

## 🔧 步骤1：配置环境

1. **打开Windows PowerShell**
   - 按下 `Win + X` 键
   - 选择「Windows PowerShell」或「Windows PowerShell (管理员)」

2. **导航到项目目录**
   ```powershell
   cd "f:\ai素材\AI   网站学习\网站搭建项目训练\6\russian-news-portal"
   ```

3. **验证工具安装**
   ```powershell
   git --version
   node --version
   npm --version
   ```

## 🐙 步骤2：创建GitHub仓库

### 方法A：通过GitHub网站创建（推荐）
1. 访问：https://github.com/new
2. **仓库名称**：`russian-news-portal`
3. **可见性**：选择「Public」
4. 点击「Create repository」

### 方法B：通过PowerShell创建（需要GitHub CLI）
```powershell
# 安装GitHub CLI
winget install --id GitHub.cli

# 登录GitHub
gh auth login

# 创建仓库
gh repo create russian-news-portal --public --source=. --push
```

## 📁 步骤3：初始化本地Git仓库

1. **初始化Git**
   ```powershell
   git init
   ```

2. **配置Git用户信息**
   ```powershell
   git config --global user.name "你的GitHub用户名"
   git config --global user.email "你的GitHub邮箱"
   ```

3. **创建.gitignore文件**
   ```powershell
   New-Item -Path .gitignore -ItemType File -Value @"
# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

node_modules
dist
dist-ssr
*.local

# Editor directories and files
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Docker
.docker
Dockerfile*

# Build outputs
.next
out

# Testing
coverage
.nyc_output

# Temporary files
*.tmp
*.temp
"@
   ```

4. **添加项目文件**
   ```powershell
   git add .
   ```

5. **提交代码**
   ```powershell
   git commit -m "Initial commit: 俄罗斯热点新闻门户"
   ```

## 🔗 步骤4：关联GitHub仓库

1. **获取仓库URL**
   - 访问你的GitHub仓库页面
   - 点击「Code」按钮，复制HTTPS URL

2. **关联远程仓库**
   ```powershell
   # 替换为你的仓库URL
   git remote add origin https://github.com/你的GitHub用户名/russian-news-portal.git
   ```

3. **推送代码到GitHub**
   ```powershell
   git branch -M main
   git push -u origin main
   ```

   **注意**：如果需要认证，会弹出窗口让你登录GitHub

## 🎛️ 步骤5：部署到Vercel

### 方法A：使用Vercel CLI

1. **安装Vercel CLI**
   ```powershell
   npm install -g vercel
   ```

2. **登录Vercel**
   ```powershell
   vercel login
   ```
   - 选择「GitHub」登录方式
   - 授权Vercel访问你的GitHub账号

3. **部署项目**
   ```powershell
   # 在项目目录中执行
   vercel deploy --prod
   ```

4. **按照提示操作**
   - 选择团队：默认或创建新团队
   - 确认项目名称：按Enter使用默认名称
   - 确认根目录：按Enter使用默认（.）
   - 确认是否修改设置：按Enter选择「No」

### 方法B：使用Vercel网站

1. 访问：https://vercel.com/dashboard
2. 点击「Add New Project」
3. 在「Import Git Repository」中找到你的仓库
4. 点击「Import」
5. 保持默认配置，点击「Deploy」

## ✅ 部署完成

部署成功后，你将获得一个可访问的URL（类似：`https://russian-news-portal.vercel.app`）

## 🚩 常见问题与解决方案

### 1. Git推送时认证失败
```powershell
# 清除旧凭据
git config --global --unset credential.helper

# 重新推送（会弹出登录窗口）
git push -u origin main
```

### 2. Vercel CLI安装失败
```powershell
# 使用npx临时运行
npx vercel login
npx vercel deploy --prod
```

### 3. 仓库名称大小写问题
```powershell
# 检查当前远程地址
git remote -v

# 更新为正确的仓库地址
git remote set-url origin https://github.com/正确的用户名/russian-news-portal.git
```

### 4. PowerShell执行策略限制
```powershell
# 临时放宽执行策略
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

## 📝 后续操作

1. **访问网站**：点击Vercel提供的URL
2. **配置域名**：在Vercel项目的「Settings」→「Domains」中添加自定义域名
3. **设置环境变量**：在「Settings」→「Environment Variables」中添加API密钥等
4. **自动更新**：每次向GitHub推送代码，Vercel都会自动重新部署

## 🎊 完成！

恭喜你！你已经成功使用Windows PowerShell部署了俄罗斯新闻门户网站。如果遇到任何问题，请随时查看本指南或寻求帮助。