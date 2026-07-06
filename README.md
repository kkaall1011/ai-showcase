# AI 作品集 · AI Showcase

一个用于集中展示 **AI 创作作品** 的网站：视频、图片、文章 / 小说、网站、桌面应用与手机 App（含微信小程序）。前台供访客浏览、体验与下载，后台供你上传与管理内容。

## 功能

**前台（访客）**
- 精致的深色渐变界面，响应式布局
- 按类型浏览：视频、图片、文章、网站、桌面应用、手机 App
- 视频带缩略图与在线播放；图片支持灯箱大图浏览
- 文章 / 小说全文阅读
- 网站 / 应用一键跳转访问或下载
- 手机 App 展示二维码，扫码即用
- 首页精选与最新作品

**后台（管理员）**
- 密码登录保护
- 上传 / 编辑 / 删除各类作品
- 上传视频自动用 ffmpeg 生成缩略图
- 上传封面、截图（多图）
- 手机 App 可上传二维码，或根据下载链接自动生成二维码
- 精选标记

## 技术栈

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- SQLite（`better-sqlite3`）——数据存于 `data/app.db`
- 文件上传存于 `uploads/`（通过 `/uploads/*` 路由提供，支持视频分段流式播放）
- `qrcode` 生成二维码，`ffmpeg` 生成视频缩略图

## 本地开发

```bash
npm install
cp .env.example .env   # 修改 ADMIN_PASSWORD 与 SESSION_SECRET
npm run dev
```

打开 http://localhost:3000 查看前台，http://localhost:3000/admin 进入后台。

> 视频缩略图依赖系统已安装 `ffmpeg`（`apt install ffmpeg`）。若未安装，视频仍可上传，只是需要手动上传封面。

## 生产部署

```bash
npm run build
npm run start   # 默认监听 3000 端口
```

建议用 PM2 或 systemd 常驻，并用 Nginx 反向代理 + HTTPS。`data/` 与 `uploads/` 需持久化保存（勿随部署清空）。

## 环境变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `ADMIN_PASSWORD` | 后台登录密码 | `admin123` |
| `SESSION_SECRET` | 登录 Cookie 签名密钥 | 开发默认值（生产必须修改） |
