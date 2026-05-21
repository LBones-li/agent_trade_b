# 第三方 API 部署教程手册

> 项目：Trade AI Agent
> 更新日期：2026-05-21

---

## 目录

1. [总览与优先级](#一总览与优先级)
2. [AI 模型服务](#二ai-模型服务)
3. [WhatsApp Business API](#三whatsapp-business-api)
4. [邮件服务](#四邮件服务)
5. [Google Sheets API](#五google-sheets-api)
6. [社媒数据采集 (Apify)](#六社媒数据采集-apify)
7. [基础设施](#七基础设施)
8. [最低成本启动配置](#八最低成本启动配置)
9. [环境变量模板](#九环境变量模板)
10. [健康检查与故障排查](#十健康检查与故障排查)

---

## 一、总览与优先级

| 优先级 | 服务 | 必需/可选 | 免费额度 | 月成本估算 |
|--------|------|----------|---------|-----------|
| P0 | PostgreSQL + Redis | 必需 | 本地免费 | $0（本地） |
| P0 | AI 模型服务 | 必需 | 100万token免费 | $0-$20 |
| P1 | 邮件服务 (SMTP) | 必需 | QQ邮箱免费 | $0 |
| P1 | WhatsApp Business API | 推荐 | 1000条/月免费 | $0-$50 |
| P2 | Google Sheets API | 可选 | 完全免费 | $0 |
| P2 | Apify (社媒采集) | 可选 | $5/月免费额度 | $0-$49 |
| P3 | Gmail/Outlook API | 可选 | 免费 | $0 |
| P3 | 飞书/钉钉 | 可选 | 免费 | $0 |

---

## 二、AI 模型服务

系统支持 3 种 AI Provider，**任选其一**即可。

### 方案 A：通义千问（推荐，国内首选）

**优势**：100万 token 免费、国内访问稳定、中文效果好

#### 步骤 1：注册阿里云账号

1. 访问 https://dashscope.console.aliyun.com/
2. 用支付宝/淘宝扫码注册阿里云账号
3. 完成实名认证

#### 步骤 2：开通 DashScope

1. 进入 DashScope 控制台
2. 点击「开通服务」→ 勾选「DashScope」→ 确认开通
3. 等待审核通过（通常秒过）

#### 步骤 3：获取 API Key

1. 进入 DashScope → 「API-KEY 管理」
2. 点击「创建新的 API-KEY」
3. 复制保存（格式：`sk-xxxxxxxxxxxx`）

#### 步骤 4：配置 .env

```bash
AI_PROVIDER=tongyi
TONGYI_API_KEY=sk-xxxxxxxxxxxx
TONGYI_API_BASE=https://dashscope.aliyuncs.com/compatible-mode/v1
```

#### 步骤 5：验证

```bash
curl https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions \
  -H "Authorization: Bearer sk-xxxxxxxxxxxx" \
  -H "Content-Type: application/json" \
  -d '{"model":"qwen-turbo","messages":[{"role":"user","content":"hello"}]}'
```

返回 JSON 包含 `choices` 即为成功。

#### 费用

| 模型 | 免费额度 | 超出价格 |
|------|---------|---------|
| qwen-turbo | 100万 token | ¥0.002/千token |
| qwen-plus | 100万 token | ¥0.004/千token |
| qwen-max | 100万 token | ¥0.02/千token |
| text-embedding-v1 | 100万 token | ¥0.0007/千token |

---

### 方案 B：OpenAI 兼容接口（含 MiMo）

**适用场景**：已有 OpenAI Key 或使用兼容代理（如小米 MiMo）

#### 步骤 1：获取 API Key

- OpenAI 官方：https://platform.openai.com/api-keys
- 或使用兼容服务（MiMo、DeepSeek 等）

#### 步骤 2：配置 .env

```bash
AI_PROVIDER=openai
OPENAI_API_KEY=sk-xxxxxxxxxxxx
OPENAI_API_BASE=https://api.openai.com/v1          # 或兼容地址
AI_MODEL=gpt-4o-mini                                 # 或其他模型
```

#### 费用（OpenAI 官方）

| 模型 | 输入 | 输出 |
|------|------|------|
| gpt-4o-mini | $0.15/1M token | $0.60/1M token |
| gpt-4o | $2.50/1M token | $10/1M token |

---

### 方案 C：Qwen 原生 API

与方案 A 共用 DashScope 账号，使用原生 API 格式。

```bash
AI_PROVIDER=qwen
QWEN_API_KEY=sk-xxxxxxxxxxxx
```

---

## 三、WhatsApp Business API

### 前置条件

- Meta（Facebook）商业账号
- 已验证的商业域名
- 手机号码（用于接收验证码）

### 步骤 1：创建 Meta 商业账号

1. 访问 https://business.facebook.com/
2. 登录 Facebook 账号
3. 点击「创建账号」
4. 填写商业名称、姓名、邮箱
5. 完成邮箱验证

### 步骤 2：创建 Meta 应用

1. 访问 https://developers.facebook.com/
2. 点击「我的应用」→「创建应用」
3. 选择「商业」类型
4. 填写应用名称和联系邮箱
5. 创建完成

### 步骤 3：添加 WhatsApp 产品

1. 在应用面板点击「添加产品」
2. 找到「WhatsApp」→ 点击「设置」
3. 选择「获取测试号码」（Meta 提供免费测试号码）

### 步骤 4：获取凭证

1. **Phone Number ID**：WhatsApp → API 设置 → 发送/接收消息 → 电话号码 ID
2. **Access Token**：WhatsApp → API 设置 → 临时访问令牌（24小时有效）
3. **永久令牌**：设置 → 高级访问令牌 → 生成

#### 获取永久 Access Token

```bash
# 1. 创建系统用户
#    商业设置 → 用户 → 系统用户 → 添加
#    角色选择「管理员」

# 2. 分配资产
#    系统用户 → 选择用户 → 添加资产 → 勾选应用的 WhatsApp 管理权限

# 3. 生成令牌
#    系统用户 → 生成令牌 → 选择应用 → 勾选权限 → 生成
```

### 步骤 5：配置 Webhook

1. 在 Meta 应用面板 → WhatsApp → 配置 → Webhook
2. 填写回调 URL：`https://你的域名/api/v1/whatsapp/webhook`
3. 填写验证令牌（自定义字符串，需与 .env 一致）
4. 订阅字段：`messages`

### 步骤 6：配置 .env

```bash
WHATSAPP_PHONE_NUMBER_ID=123456789012345
WHATSAPP_ACCESS_TOKEN=EAAxxxxxxxxxxxxxxx
WHATSAPP_WEBHOOK_VERIFY_TOKEN=your_custom_verify_token
```

### 步骤 7：验证

```bash
# 测试发送消息
curl -X POST "https://graph.facebook.com/v18.0/123456789012345/messages" \
  -H "Authorization: Bearer EAAxxxxxxxxxxxxxxx" \
  -H "Content-Type: application/json" \
  -d '{
    "messaging_product": "whatsapp",
    "to": "+8613800138000",
    "type": "text",
    "text": {"body": "Hello from Trade AI Agent!"}
  }'
```

### Webhook 验证测试

```bash
# GET 验证（浏览器访问）
curl "https://your-domain/api/v1/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=your_token&hub.challenge=CHALLENGE_ACCEPTED"
```

应返回 `CHALLENGE_ACCEPTED`。

### 费用

| 类型 | 免费额度 | 超出费用 |
|------|---------|---------|
| 用户发起的会话 | 1000条/月 | $0.005-0.08/条 |
| 商家发起的会话 | 无免费额度 | $0.005-0.08/条 |
| 验证码模板 | 按国家计费 | $0.005-0.06/条 |

---

## 四、邮件服务

系统支持 3 种邮件 Provider。

### 方案 A：SMTP（推荐，最简单）

#### QQ 邮箱配置

1. 登录 QQ 邮箱 → 设置 → 账户
2. 开启「POP3/SMTP 服务」
3. 生成授权码（不是 QQ 密码）
4. 配置 .env：

```bash
SMTP_HOST=smtp.qq.com
SMTP_PORT=587
SMTP_USER=your@qq.com
SMTP_PASSWORD=你的授权码
SMTP_USE_TLS=true
```

#### 163 邮箱配置

```bash
SMTP_HOST=smtp.163.com
SMTP_PORT=587
SMTP_USER=your@163.com
SMTP_PASSWORD=你的授权码
SMTP_USE_TLS=true
```

#### Gmail 配置

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASSWORD=你的应用专用密码
SMTP_USE_TLS=true
```

> Gmail 需开启两步验证 → 生成应用专用密码

#### 企业邮箱配置

```bash
SMTP_HOST=smtp.exmail.qq.com
SMTP_PORT=587
SMTP_USER=your@company.com
SMTP_PASSWORD=你的密码
SMTP_USE_TLS=true
```

### 方案 B：Gmail API

适用于需要 OAuth2 授权的场景。

#### 步骤 1：创建 Google Cloud 项目

1. 访问 https://console.cloud.google.com/
2. 创建新项目
3. 启用「Gmail API」

#### 步骤 2：创建 OAuth 凭证

1. API 和服务 → 凭据 → 创建 OAuth 客户端 ID
2. 应用类型：Web 应用
3. 授权重定向 URI：`http://localhost:3000/callback/gmail`
4. 下载 JSON 文件

#### 步骤 3：配置 .env

```bash
GMAIL_CLIENT_ID=xxxx.apps.googleusercontent.com
GMAIL_CLIENT_SECRET=xxxx
GMAIL_REDIRECT_URI=http://localhost:3000/callback/gmail
```

### 方案 C：Outlook / Microsoft Graph

#### 步骤 1：注册 Azure 应用

1. 访问 https://portal.azure.com/
2. Azure Active Directory → 应用注册 → 新注册
3. 重定向 URI：`http://localhost:3000/callback/outlook`

#### 步骤 2：配置权限

1. API 权限 → 添加权限 → Microsoft Graph → 委托的权限
2. 勾选 `Mail.Send`

#### 步骤 3：获取客户端密码

1. 证书和密码 → 新建客户端密码
2. 复制保存

#### 步骤 4：配置 .env

```bash
OUTLOOK_CLIENT_ID=xxxx-xxxx-xxxx
OUTLOOK_CLIENT_SECRET=xxxx
OUTLOOK_REDIRECT_URI=http://localhost:3000/callback/outlook
OUTLOOK_TENANT_ID=common
```

---

## 五、Google Sheets API

### 步骤 1：创建 Google Cloud 项目

1. 访问 https://console.cloud.google.com/
2. 创建新项目（或使用已有项目）
3. 启用「Google Sheets API」和「Google Drive API」

### 步骤 2：创建服务账号

1. IAM 和管理 → 服务账号 → 创建服务账号
2. 填写名称，点击「创建并继续」
3. 角色：跳过（不需要）
4. 点击「完成」

### 步骤 3：生成密钥文件

1. 点击刚创建的服务账号
2. 密钥 → 添加密钥 → 创建新密钥 → JSON
3. 下载 JSON 文件，保存到项目目录

### 步骤 4：配置 .env

```bash
GOOGLE_SHEETS_CREDENTIALS=/path/to/credentials.json
```

### 步骤 5：授权访问表格

1. 打开 JSON 文件，找到 `client_email` 字段
2. 在 Google Sheets 中，点击「共享」
3. 将 `client_email` 添加为编辑者

### 步骤 6：验证

```bash
# 通过 API 测试
curl -X POST http://localhost:8000/api/v1/spreadsheet/read \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"spreadsheet_url": "https://docs.google.com/spreadsheets/d/SHEET_ID/edit", "range": "Sheet1!A1:D10"}'
```

### 费用

完全免费，无调用次数限制（有 QPS 限制：每秒 300 次读取）。

---

## 六、社媒数据采集 (Apify)

### 步骤 1：注册 Apify 账号

1. 访问 https://www.apify.com/
2. 用 Google/GitHub 账号注册

### 步骤 2：获取 API Key

1. 登录后进入 https://console.apify.com/account#/integrations
2. 点击「API Tokens」→「Create new token」
3. 复制保存

### 步骤 3：配置 .env

```bash
APIFY_API_KEY=apify_api_xxxxxxxx
```

### 步骤 4：支持的平台

| 平台 | Actor | 说明 |
|------|-------|------|
| TikTok | `clockworks/free-tiktok-scraper` | 搜索用户/视频 |
| Instagram | `apify/instagram-scraper` | 搜索用户/帖子 |
| YouTube | `apify/youtube-scraper` | 搜索频道/视频 |

### 费用

| 计划 | 月费 | 免费额度 |
|------|------|---------|
| Free | $0 | $5/月计算额度 |
| Starter | $49 | - |
| Scale | $499 | - |

---

## 七、基础设施

### PostgreSQL

#### Docker 部署（推荐）

```bash
docker run -d \
  --name trade_ai_postgres \
  -e POSTGRES_DB=trade_ai \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=your_password \
  -p 5432:5432 \
  -v postgres_data:/var/lib/postgresql/data \
  postgres:15
```

#### 配置 .env

```bash
DATABASE_URL=postgresql://admin:your_password@localhost:5432/trade_ai
```

#### 初始化数据库

```bash
cd backend && alembic upgrade head
```

### Redis

#### Docker 部署

```bash
docker run -d \
  --name trade_ai_redis \
  -p 6379:6379 \
  -v redis_data:/data \
  redis:7-alpine
```

#### 配置 .env

```bash
REDIS_URL=redis://localhost:6379/0
REDIS_CACHE_URL=redis://localhost:6379/1
CELERY_BROKER_URL=redis://localhost:6379/2
CELERY_RESULT_BACKEND=redis://localhost:6379/3
```

### 一键启动所有基础设施

```bash
make docker-infra
```

---

## 八、最低成本启动配置

只需 3 个服务即可运行核心功能：

```bash
# 1. AI 模型（通义千问，免费100万token）
AI_PROVIDER=tongyi
TONGYI_API_KEY=sk-xxxxxxxxxxxx

# 2. 邮件发送（QQ邮箱SMTP，免费）
SMTP_HOST=smtp.qq.com
SMTP_PORT=587
SMTP_USER=your@qq.com
SMTP_PASSWORD=your_auth_code

# 3. 数据库（本地SQLite，零配置）
DATABASE_URL=sqlite:///./trade_ai.db
```

**月成本：¥0**

---

## 九、环境变量模板

将以下内容保存为 `backend/.env`：

```bash
# ===== 应用配置 =====
APP_NAME=Trade AI Agent
DEBUG=false
SECRET_KEY=your-random-secret-key-here

# ===== 数据库 =====
DATABASE_URL=postgresql://admin:password@localhost:5432/trade_ai

# ===== Redis =====
REDIS_URL=redis://localhost:6379/0
REDIS_CACHE_URL=redis://localhost:6379/1
CELERY_BROKER_URL=redis://localhost:6379/2
CELERY_RESULT_BACKEND=redis://localhost:6379/3

# ===== AI 模型（三选一） =====
# 方案A: 通义千问
AI_PROVIDER=tongyi
TONGYI_API_KEY=sk-xxxxxxxxxxxx
TONGYI_API_BASE=https://dashscope.aliyuncs.com/compatible-mode/v1

# 方案B: OpenAI
# AI_PROVIDER=openai
# OPENAI_API_KEY=sk-xxxxxxxxxxxx
# OPENAI_API_BASE=https://api.openai.com/v1
# AI_MODEL=gpt-4o-mini

# ===== 邮件服务 =====
SMTP_HOST=smtp.qq.com
SMTP_PORT=587
SMTP_USER=your@qq.com
SMTP_PASSWORD=your_auth_code
SMTP_USE_TLS=true

# ===== WhatsApp =====
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_WEBHOOK_VERIFY_TOKEN=

# ===== Google Sheets =====
GOOGLE_SHEETS_CREDENTIALS=

# ===== 社媒采集 =====
APIFY_API_KEY=

# ===== 安全 =====
ACCESS_TOKEN_EXPIRE_MINUTES=10080
REFRESH_TOKEN_EXPIRE_DAYS=30
CORS_ORIGINS=["http://localhost:3000","http://localhost:8080"]

# ===== 日志 =====
LOG_LEVEL=INFO
```

---

## 十、健康检查与故障排查

### 服务健康检查

```bash
# 检查后端服务
curl http://localhost:8000/health

# 检查数据库连接
make db-shell

# 检查 Redis 连接
make redis-cli

# 检查所有服务
make health
```

### 常见问题

| 问题 | 原因 | 解决方案 |
|------|------|---------|
| `Connection refused` | 数据库/Redis 未启动 | `make docker-infra` |
| `401 Unauthorized` | API Key 无效 | 检查 .env 中的 Key 是否正确 |
| `429 Too Many Requests` | 调用频率超限 | 降低并发或升级计划 |
| `ModuleNotFoundError` | 依赖未安装 | `pip install -r requirements.txt` |
| WhatsApp 消息发送失败 | Token 过期 | 重新生成永久 Token |
| 邮件发送失败 | 授权码错误 | 重新生成 SMTP 授权码 |
| Google Sheets 读取失败 | 权限不足 | 将服务账号邮箱添加为表格编辑者 |

### 日志查看

```bash
# 查看后端日志
make docker-logs-backend

# 查看所有日志
make docker-logs

# 实时跟踪日志
tail -f logs/app.log
```

---

## 附录：各服务注册链接汇总

| 服务 | 注册地址 |
|------|---------|
| 阿里云 DashScope | https://dashscope.console.aliyun.com/ |
| OpenAI | https://platform.openai.com/ |
| Meta Business | https://business.facebook.com/ |
| Meta Developers | https://developers.facebook.com/ |
| Google Cloud Console | https://console.cloud.google.com/ |
| Azure Portal | https://portal.azure.com/ |
| Apify | https://www.apify.com/ |
| QQ 邮箱 | https://mail.qq.com/ |
