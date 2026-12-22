# 工作管理网站

本地运行的日常工作管理工具，支持局域网内手机、平板访问。

## 功能

- **概览** — 今日待办、番茄统计、最近笔记一览
- **任务** — 增删改查、优先级（高/中/低）、截止日期、完成勾选
- **日历** — 月历视图，每日显示任务标记，点击日期查看详情
- **番茄钟** — 25 分钟专注 / 5 分钟休息，结束提示音，可关联任务，记录入库
- **笔记** — 按日期记录工作日记，支持日期前后导航

## 技术栈

- 前端：React 18 + Vite 5
- 后端：Express 4（Node.js）
- 存储：本地 JSON 文件（`data/db.json`，原子写入）

## 快速开始

### 前置要求

- [Node.js](https://nodejs.org/) LTS（v18+）

### 一键启动（Windows）

双击 `启动.bat`，脚本会自动检查依赖、构建前端、启动服务器。

### 手动启动

```bash
npm install        # 安装依赖
npm run build      # 构建前端
npm start          # 启动生产服务器
```

访问 http://localhost:3001

### 开发模式

```bash
npm run dev        # 同时启动 Express(:3001) 和 Vite(:5173)
```

开发时前端 http://localhost:5173，`/api` 自动代理到 3001。

## 局域网访问

服务器默认监听 `0.0.0.0`，启动后会打印局域网地址：

```
局域网访问: http://192.168.x.x:3001
```

同一 WiFi 下的设备直接在浏览器输入该地址即可访问。

> 如果其他设备连不上，需在 Windows 防火墙放行 3001 端口：
> ```powershell
> New-NetFirewallRule -DisplayName "Work Manager 3001" -Direction Inbound -Protocol TCP -LocalPort 3001 -Action Allow
> ```

## 数据

所有数据保存在 `data/db.json`，包括：

- `tasks` — 任务列表
- `notes` — 工作笔记
- `pomodoros` — 番茄钟完成记录

数据文件已被 `.gitignore` 排除，不会上传到仓库。
