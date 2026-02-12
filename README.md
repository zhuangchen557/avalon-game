# 🎭 阿瓦隆多人在线游戏平台

## 📋 项目概述
基于最新阿瓦隆游戏规则开发的多人在线桌游平台，支持5-10人同时在线游戏。

## 🎲 游戏规则（已更新）

### 角色配置
- **5人**: 梅林、派西维尔、忠臣 vs 莫甘娜、刺客
- **6人**: 梅林、派西维尔、忠臣×2 vs 莫甘娜、刺客
- **7人**: 梅林、派西维尔、忠臣×2 vs 莫甘娜、奥伯伦、刺客
- **8人**: 梅林、派西维尔、忠臣×3 vs 莫甘娜、刺客、爪牙
- **9人**: 梅林、派西维尔、忠臣×4 vs 莫德雷德、莫甘娜、刺客
- **10人**: 梅林、派西维尔、忠臣×4 vs 莫德雷德、莫甘娜、奥伯伦、刺客

### 任务人数
- **5人**: 2-3-2-3-3
- **6人**: 2-3-4-3-4
- **7人**: 2-3-3-4-4（第一个4人任务需要2张失败票）
- **8-10人**: 3-4-4-5-5（第一个5人任务需要2张失败票）

### 胜利条件
- **好人阵营**: 完成3次任务且保护梅林不被刺杀
- **坏人阵营**: 完成3次任务或刺杀梅林成功

## 🚀 快速开始

### 环境要求
- Node.js 18+
- npm 或 yarn

### 安装依赖
```bash
# 安装前端依赖
cd frontend
npm install

# 安装后端依赖
cd ../backend
npm install
```

### 运行项目
```bash
# 终端1 - 启动后端（端口3001）
cd backend
npm run dev

# 终端2 - 启动前端（端口5173）
cd frontend
npm run dev
```

### 访问游戏
- 前端: http://localhost:5173
- 后端API: http://localhost:3001

## 🛠 技术栈

### 前端
- React 18 + TypeScript
- Vite + Zustand
- Socket.io-client

### 后端
- Node.js + Express
- Socket.io
- TypeScript

## 📝 角色说明

| 角色 | 阵营 | 能力 |
|------|------|------|
| 梅林 | 好人 | 知道除了莫德雷德以外的所有坏人 |
| 派西维尔 | 好人 | 知道梅林和莫甘娜，但不知道分别是谁 |
| 忠臣 | 好人 | 无特殊能力，努力找出坏人 |
| 莫甘娜 | 坏人 | 可以假扮梅林迷惑派西维尔 |
| 刺客 | 坏人 | 好人3次任务成功后，可刺杀梅林 |
| 奥伯伦 | 坏人 | 看不到其他坏人，其他坏人也看不到他 |
| 莫德雷德 | 坏人 | 梅林看不到他 |
| 爪牙 | 坏人 | 无特殊能力，帮助坏人获胜 |

## 📄 许可证
MIT License

---

## ☁️ 在线部署（推荐）

### 快速部署到 Vercel + Railway（免费）

无需安装 Node.js，直接部署到云端和同学一起玩！

#### 步骤 1：部署后端到 Railway
1. 访问 https://railway.app
2. 用 GitHub 登录
3. 点击 "New Project" → "Deploy from GitHub repo"
4. 选择你的仓库，选择 `backend` 目录
5. 等待部署完成，复制后端地址（如 `https://avalon-game-backend.railway.app`）

#### 步骤 2：部署前端到 Vercel
1. 访问 https://vercel.com
2. 用 GitHub 登录
3. 点击 "Add New Project" → 导入你的仓库
4. Root Directory 选择 `frontend`
5. 添加环境变量：
   - `VITE_SERVER_URL` = 你的 Railway 后端地址
6. 等待部署完成，获取前端地址

#### 步骤 3：配置 CORS
1. 回到 Railway 后端项目
2. 在 Variables 中添加：
   - `CORS_ORIGIN` = 你的 Vercel 前端地址
3. Railway 会自动重新部署

#### 开始游戏！
- 访问你的 Vercel 前端地址
- 创建房间，分享链接给同学
- 一起在线玩阿瓦隆！

详细教程：查看 [DEPLOYMENT_VERCEL_RAILWAY.md](DEPLOYMENT_VERCEL_RAILWAY.md)
