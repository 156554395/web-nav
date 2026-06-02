<div align="center">

# 🧭 WebNav

**一个现代化的网址导航系统**

精美的网址收藏与分享平台，支持用户提交、管理员审核、二维码展示。

[![Vue 3](https://img.shields.io/badge/Vue-3-4FC08D?style=flat-square&logo=vue.js)](https://vuejs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?style=flat-square&logo=sqlite)](https://www.sqlite.org/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

</div>

---

## ✨ 功能特性

- 🔗 **网址管理** — 添加、编辑、删除网址，支持标题、描述、分类、图标、标签
- 📱 **二维码展示** — 一键切换 URL/二维码视图，方便移动端扫描
- 📋 **详情查看** — 每个网址独立详情页，展示完整信息
- ✅ **审核系统** — 用户提交需管理员审核，支持通过/驳回+审核意见
- 👥 **用户管理** — 超级管理员可管理注册用户、分配角色
- 📂 **分类管理** — 动态分类增删改，非硬编码
- 🔍 **搜索与筛选** — 全文搜索 + 分类筛选 + 分页
- 🌙 **暗色模式** — 完整的亮色/暗色主题切换
- 📝 **审计日志** — 管理操作全程记录

## 📸 截图

> 🚧 补充截图

## 🛠️ 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Vue 3 + Vite + TailwindCSS + Element Plus |
| 后端 | Node.js + Express |
| 数据库 | SQLite (better-sqlite3) |
| 认证 | JWT (jsonwebtoken + bcryptjs) |
| 部署 | Docker (可选) |

## 🚀 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装与启动

```bash
# 克隆项目
git clone https://github.com/156554395/web-nav.git
cd web-nav

# 安装后端依赖
cd server
npm install

# 安装前端依赖
cd ../client
npm install

# 一键启动（后端 + 前端）
cd ..
bash start.sh
```

### 访问

- 🎨 前端：http://localhost:5173
- 📦 后端：http://localhost:3000

### 默认管理员

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin123 | superadmin |

> ⚠️ 请在生产环境中及时修改默认密码！

## 📁 项目结构

```
web-nav/
├── client/                 # 前端 Vue 3 项目
│   ├── src/
│   │   ├── views/          # 页面组件
│   │   ├── api/            # API 请求封装
│   │   ├── assets/         # 静态资源 & 全局样式
│   │   ├── router/         # 路由配置
│   │   ├── stores/         # Pinia 状态管理
│   │   └── App.vue         # 根组件
│   └── package.json
├── server/                 # 后端 Node.js 项目
│   ├── routes/             # API 路由
│   ├── middleware/          # 中间件（鉴权等）
│   ├── models/             # 数据模型
│   └── index.js            # 入口文件
├── Dockerfile
├── start.sh                # 一键启动脚本
└── README.md
```

## 🔐 权限说明

| 角色 | 权限 |
|------|------|
| superadmin | 用户管理、网址审核、分类管理、查看审计日志 |
| admin | 网址审核、分类管理 |
| user | 提交网址、管理自己的网址 |

## 📜 开源协议

[MIT License](LICENSE)

---

<div align="center">

**如果觉得不错，给个 ⭐ Star 吧！**

</div>
