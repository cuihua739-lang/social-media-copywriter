# 自媒体文案生成工具

一键生成多平台适配的中文自媒体文案，支持 7 大平台、8 种内容类型、7 种文案风格。

## 快速开始

### 1. 安装后端依赖

```bash
cd backend
pip install -r requirements.txt
```

### 2. 设置 API Key

```bash
# Windows PowerShell
$env:ANTHROPIC_API_KEY="your-api-key-here"

# Windows CMD
set ANTHROPIC_API_KEY=your-api-key-here

# Linux/Mac
export ANTHROPIC_API_KEY="your-api-key-here"
```

### 3. 启动后端

```bash
cd backend
uvicorn main:app --reload --port 8000
```

### 4. 打开前端

用浏览器直接打开 `frontend/index.html` 即可使用。

或者使用任意 HTTP 服务器：

```bash
cd frontend
python -m http.server 3000
# 浏览器访问 http://localhost:3000
```

## 功能特性

- **7 平台适配**：微信公众号、小红书、抖音、微博、B站、知乎、今日头条
- **8 种内容类型**：种草推荐、干货分享、故事叙述、热点评论、活动推广、日常Vlog、测评对比、教程攻略
- **7 种文案风格**：专业严谨、轻松幽默、温暖治愈、犀利直接、文艺清新、激情澎湃、干货硬核
- **灵活控制**：语气调节、长度控制、Emoji密度、多版本生成
- **快捷键**：Ctrl+Enter 快速生成

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/health | 健康检查 |
| GET | /api/config | 获取全部配置 |
| GET | /api/config/{type} | 获取特定配置 |
| POST | /api/generate | 生成文案 |

## 技术栈

- 后端：Python FastAPI + Anthropic Claude API
- 前端：原生 HTML/CSS/JS（零框架依赖）
