# 🚀 Vercel + Railway 部署指南

本指南将帮助你将阿瓦隆游戏部署到：
- **前端**: Vercel（免费）
- **后端**: Railway（免费额度足够用）

## 📋 部署步骤概览

1. ✅ 项目已在 GitHub
2. 🔧 配置前后端通信
3. 🚀 部署后端到 Railway
4. 🎨 部署前端到 Vercel
5. 🧪 测试游戏功能

---

## 第一步：部署后端到 Railway

### 1.1 创建 Railway 项目

1. 打开浏览器访问：**https://railway.app**
2. 点击 **"Login with GitHub"** 登录
3. 点击 **"New Project"**
4. 选择 **"Deploy from GitHub repo"**
5. 选择你的仓库：**zhuangchen557/avalon-game**
6. 选择 **"backend"** 目录作为部署路径
7. 点击 **"Deploy Now"**

### 1.2 Railway 自动检测配置

Railway 会自动检测到：
- **Build Command**: `npm install && npm run build`
- **Start Command**: `node dist/index.js`
- **Root Directory**: `backend`

### 1.3 部署完成后获取后端地址

1. 等待部署完成（通常 2-5 分钟）
2. 在 Railway 控制台，你会看到一个 URL 类似：
   ```
   https://avalon-game-backend.railway.app
   ```
3. **复制这个地址**，后面配置前端需要用到

### 1.4 重要：配置环境变量

在 Railway 控制台的 **"Variables"** 标签添加：

```env
PORT=3001
NODE_ENV=production
CORS_ORIGIN=https://your-frontend.vercel.app
```

> ⚠️ 注意：`CORS_ORIGIN` 填你前端 Vercel 的地址，后面会部署

---

## 第二步：部署前端到 Vercel

### 2.1 创建 Vercel 项目

1. 打开浏览器访问：**https://vercel.com**
2. 点击 **"Login with GitHub"** 登录
3. 点击 **"Add New Project"**
4. 选择 **"Import Git Repository"**
5. 选择你的仓库：**zhuangchen557/avalon-game**
6. 在 **"Root Directory"** 选择：`frontend`
7. 点击 **"Deploy"**

### 2.2 配置环境变量（重要！）

在 Vercel 控制台的 **"Environment Variables"** 添加：

| 变量名 | 值 | 环境 |
|--------|-----|------|
| `VITE_SERVER_URL` | `https://your-backend.railway.app` | Production, Preview, Development |

> ⚠️ 把 `your-backend.railway.app` 替换成你 Railway 后端的实际地址！

### 2.3 部署完成

1. 等待部署完成（通常 1-2 分钟）
2. Vercel 会给你一个访问地址，类似：
   ```
   https://avalon-game-frontend.vercel.app
   ```

---

## 第三步：配置 CORS 允许跨域

部署完前端后，你需要更新 Railway 后端的 CORS 配置：

1. 回到 **Railway 控制台**
2. 进入你的后端项目
3. 点击 **"Variables"** 标签
4. 修改或添加：
   ```
   CORS_ORIGIN=https://your-frontend.vercel.app
   ```
5. Railway 会自动重新部署

---

## 🎮 测试游戏

现在你可以测试游戏了！

1. 打开前端地址：`https://your-frontend.vercel.app`
2. 在浏览器控制台（F12）检查是否有错误
3. 测试创建房间、加入房间功能
4. 和同学在不同电脑上测试 WebSocket 连接

---

## 📝 注意事项

### Socket.io 连接问题

如果 WebSocket 连接失败：
1. 确保 Railway 后端正在运行
2. 检查浏览器控制台错误
3. 确认 `VITE_SERVER_URL` 环境变量配置正确

### 免费额度限制

- **Railway**: 每月 500 小时免费运行时间（单项目够用）
- **Vercel**: 每月 100GB 带宽，足够小规模使用

### 域名访问

- Vercel 和 Railway 的地址都是临时的，但足够你和同学使用
- 如需固定域名，可在对应平台配置自定义域名

---

## 🔧 后续更新代码

当你更新代码后推送到 GitHub：

1. **Railway** 会自动检测并重新部署
2. **Vercel** 会自动检测并重新部署

你只需要：
```bash
git add .
git commit -m "更新内容"
git push origin master
```

然后访问最新的部署地址即可！

---

## 📞 常见问题

**Q: 部署后页面显示空白？**
A: 检查浏览器控制台（F12）的错误，确保环境变量配置正确

**Q: WebSocket 连接失败？**
A: 确认 Railway 后端正常运行，且 `VITE_SERVER_URL` 正确

**Q: 页面加载很慢？**
A: 首次加载可能需要几十秒（冷启动），后面会快很多

**Q: 能让同学从外网访问吗？**
A: 可以！Vercel 和 Railway 的地址都是公网可访问的
