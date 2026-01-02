# 🤖 多平台 AI 翻译使用指南

## 📋 概述

应用现已支持**多平台 AI 翻译**！你可以配置并切换使用不同的 AI 平台进行翻译。

## ✨ 支持的平台

| 平台 | 推荐模型 | 特点 | 免费额度 |
|------|---------|------|---------|
| **Google Gemini** | gemini-2.0-flash-exp | 🚀 速度快、质量高 | ✅ 充足 |
| **OpenAI** | gpt-4o, gpt-4o-mini | 🌟 质量最佳 | ⚠️ 有限 |
| **Claude** | claude-sonnet-4 | 💎 自然度极佳 | ⚠️ 有限 |
| **DeepSeek** | deepseek-chat | 💰 成本最低 | ✅ 充足 |
| **SiliconFlow** | DeepSeek-V3 | 🇨🇳 国内可用 | ✅ 充足 |
| **OpenRouter** | 多模型 | 🔄 一键切换 | ⚠️ 按用量 |
| **Grok** | grok-beta | 🆕 最新技术 | ⚠️ 有限 |
| **Volcengine** | 豆包系列 | 🇨🇳 字节跳动 | ✅ 充足 |

## 🚀 快速开始

### 步骤 1: 打开设置页面

1. 启动应用
2. 点击导航栏的 **"⚙️ 设置"**
3. 找到 **"🤖 AI 翻译模型配置"** 部分

### 步骤 2: 添加配置

1. 点击 **"➕ 添加新配置"**
2. 填写配置信息：
   - **配置名称**: 例如 "GPT-4 翻译"
   - **平台**: 选择 AI 平台
   - **API Key**: 输入你的 API 密钥
   - **API URL**: 自动填充（可修改）
   - **模型**: 选择模型
3. 点击 **"💾 保存配置"**

### 步骤 3: 切换翻译引擎

- 点击配置卡片即可切换
- 当前使用的配置会显示 ✓ 标记
- 翻译时会自动使用选中的配置

## 📝 平台配置指南

### 1. Google Gemini（推荐）

**获取 API Key:**
1. 访问 [Google AI Studio](https://aistudio.google.com/app/apikey)
2. 登录 Google 账号
3. 点击 "Create API Key"
4. 复制 API Key

**配置示例:**
- 平台: Google Gemini
- API URL: `https://generativelanguage.googleapis.com/v1beta`
- 模型: `gemini-2.0-flash-exp`
- API Key: `AIzaSy...`

**特点:**
- ✅ 完全免费
- ✅ 速度快（Flash 模型）
- ✅ 质量高
- ✅ 每分钟 15 次请求

---

### 2. OpenAI

**获取 API Key:**
1. 访问 [OpenAI Platform](https://platform.openai.com/api-keys)
2. 创建 API Key

**配置示例:**
- 平台: OpenAI
- API URL: `https://api.openai.com/v1`
- 模型: `gpt-4o` 或 `gpt-4o-mini`
- API Key: `sk-...`

**特点:**
- 🌟 翻译质量最佳
- ⚠️ 需要付费（有免费额度）
- 🚀 速度快

---

### 3. Claude

**获取 API Key:**
1. 访问 [Anthropic Console](https://console.anthropic.com/)
2. 创建 API Key

**配置示例:**
- 平台: Claude
- API URL: `https://api.anthropic.com/v1`
- 模型: `claude-sonnet-4-20250514`
- API Key: `sk-ant-...`
- API Version: `2023-06-01`

**特点:**
- 💎 自然度极佳
- 🎯 上下文理解强
- ⚠️ 需要付费

---

### 4. DeepSeek（性价比之选）

**获取 API Key:**
1. 访问 [DeepSeek Platform](https://platform.deepseek.com/)
2. 注册并创建 API Key

**配置示例:**
- 平台: DeepSeek
- API URL: `https://api.deepseek.com/v1`
- 模型: `deepseek-chat`
- API Key: `sk-...`

**特点:**
- 💰 成本极低（0.14元/百万tokens）
- ✅ 质量不错
- 🚀 速度快
- 🇨🇳 国内可用

---

### 5. SiliconFlow（国内推荐）

**获取 API Key:**
1. 访问 [SiliconFlow](https://siliconflow.cn/)
2. 注册并创建 API Key

**配置示例:**
- 平台: SiliconFlow
- API URL: `https://api.siliconflow.cn/v1`
- 模型: `deepseek-ai/DeepSeek-V3`
- API Key: `sk-...`

**特点:**
- 🇨🇳 国内访问快
- ✅ 免费额度充足
- 🔄 支持多种模型
- 💰 价格便宜

---

### 6. OpenRouter（聚合平台）

**获取 API Key:**
1. 访问 [OpenRouter](https://openrouter.ai/)
2. 创建账号和 API Key

**配置示例:**
- 平台: OpenRouter
- API URL: `https://openrouter.ai/api/v1`
- 模型: `anthropic/claude-sonnet-4`
- API Key: `sk-or-...`

**特点:**
- 🔄 一个 API 访问所有模型
- 💡 自动选择最优模型
- 💰 按用量付费

---

## 💡 使用技巧

### 1. 多配置管理

- 可以添加多个配置
- 随时切换不同平台
- 根据需求选择最合适的模型

### 2. 成本优化

**免费方案:**
- 主力: Google Gemini
- 备用: SiliconFlow

**付费方案:**
- 高质量: Claude Sonnet 4
- 性价比: DeepSeek
- 平衡: GPT-4o-mini

### 3. 速度优化

**最快:**
1. Gemini Flash
2. DeepSeek
3. GPT-4o-mini

**最慢:**
1. Claude Opus
2. GPT-4 Turbo

### 4. 质量对比

**翻译质量排名:**
1. 🥇 Claude Sonnet 4
2. 🥈 GPT-4o
3. 🥉 Gemini 2.0 Flash
4. DeepSeek V3
5. GPT-4o-mini

## 🔧 故障排除

### 问题 1: API 调用失败

**可能原因:**
- API Key 错误
- 余额不足
- 网络问题
- API URL 错误

**解决方案:**
1. 检查 API Key 是否正确
2. 确认账户余额
3. 检查网络连接
4. 验证 API URL 格式

### 问题 2: 翻译质量差

**解决方案:**
1. 切换到更高质量的模型
2. 尝试不同平台
3. 检查原文是否清晰

### 问题 3: 速度慢

**解决方案:**
1. 使用 Flash 类型模型
2. 减少单次翻译文本量
3. 切换到国内平台（如 SiliconFlow）

## 📊 翻译优先级

系统会按以下优先级选择翻译引擎：

```
1. 多平台配置（用户选择的平台）
   ↓
2. Gemini Flash（.env 配置）
   ↓
3. 免费翻译 API（备用）
```

## 🎯 推荐配置方案

### 方案 A: 完全免费

```
主力: Google Gemini (gemini-2.0-flash-exp)
备用: SiliconFlow (DeepSeek-V3)
```

### 方案 B: 质量优先

```
主力: Claude (claude-sonnet-4)
备用: OpenAI (gpt-4o)
```

### 方案 C: 性价比

```
主力: DeepSeek (deepseek-chat)
备用: Gemini (gemini-1.5-flash)
```

### 方案 D: 国内优化

```
主力: SiliconFlow (DeepSeek-V3)
备用: Volcengine (豆包)
```

## 🎉 开始使用

1. 选择一个平台
2. 获取 API Key
3. 在设置中添加配置
4. 开始享受高质量翻译！

---

**提示:** 建议配置 2-3 个不同平台作为备用，确保翻译服务持续可用！
