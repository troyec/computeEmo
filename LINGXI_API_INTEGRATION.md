# 灵犀平台 API 集成指南

## 📋 概述

已将项目的大模型API接口更新为灵犀平台的测试环境接口，用于营销和催收场景的话术生成。

## 🔧 API配置

### 环境配置

请创建 `.env` 文件并配置以下参数：

```env
# 情感分析 API 配置
VITE_EMOTION_API_URL=https://your-emotion-api.com/analyze
VITE_EMOTION_API_KEY=your-emotion-api-key

# 灵犀平台 LLM API 配置 (测试环境)
VITE_LLM_API_URL=http://za-aigc-platform.test.za.biz/v2/bots/b2024031517087101/s2025101410525533/execute
VITE_LLM_ACCESS_KEY=your-access-key
VITE_LLM_ACCESS_CHANNEL=your-access-channel
```

### 获取认证信息

- `VITE_LLM_ACCESS_KEY`: 授权AK，请联系灵犀平台机器人管理员创建
- `VITE_LLM_ACCESS_CHANNEL`: 访问渠道，请联系灵犀平台机器人管理员创建

## 📡 API接口详情

### 接口地址

**测试环境**: `http://za-aigc-platform.test.za.biz/v2/bots/b2024031517087101/s2025101410525533/execute`

其他环境：
- **生产环境**: `http://za-aigc-platform.prd.za.biz`
- **预发环境**: `http://za-aigc-platform.pre.za.biz`

### 请求格式

```javascript
POST /v2/bots/b2024031517087101/s2025101410525533/execute

Headers:
{
  "Content-Type": "application/json",
  "access-key": "your-access-key",
  "access-channel": "your-access-channel"
}

Body:
{
  "skillParams": {
    "tag": "营销" | "催收",        // 场景标签
    "content": "详细的提示词内容"  // 包含情感分析和话术要求
  },
  "isNeedSession": false
}
```

### 响应格式

```json
{
  "code": 200,
  "success": true,
  "message": "操作成功",
  "sessionId": "testSession",
  "requestId": "d3c82e80b70b45f09cace1020e9b8c43",
  "traceId": "98ca7542c915a4d4c620ab9f7de60caf",
  "data": {
    "emotion": "检测到的情绪",
    "intent": "贷款意向",
    "content": "生成的话术内容"
  }
}
```

## 🎯 场景配置

系统会根据选择的场景自动调整API参数：

### 营销场景 (`tag: "营销"`)
- 热情积极的话术风格
- 强调产品价值和优惠
- 激发客户兴趣和购买欲望

### 催收场景 (`tag: "催收"`)
- 专业礼貌的沟通方式
- 坚定但富有同理心
- 提供合理的还款解决方案

## 🔄 提示词模板

系统会自动构建包含以下信息的提示词：

```
你是一位经验丰富的{场景}专员，正在根据客户的语音情感进行沟通。

【应用场景】
{场景}场景 - {场景描述}

【客户情感分析】
{情感分析结果}

【话术要求】
1. {具体要求1}
2. {具体要求2}
...

请根据以上信息，生成一段专业的{场景}话术（150-250字）：
```

## 🚀 使用方法

### 1. 配置环境变量

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env 文件，填入真实的access-key和access-channel
```

### 2. 重启开发服务器

```bash
# 停止当前服务器 (Ctrl+C)
npm run dev
```

### 3. 测试功能

1. 选择场景（营销/催收）
2. 录制或上传音频
3. 点击"开始分析并生成话术"
4. 查看生成的专业话术

## 🛠️ 开发模式

在开发环境中，如果API调用失败，系统会自动使用模拟数据：

- **营销场景**：针对不同情感提供热情的产品推介话术
- **催收场景**：针对不同情感提供专业的催收沟通话术

## 🔍 错误处理

系统包含完整的错误处理机制：

### 常见错误及解决方案

1. **认证失败**
   - 检查 `access-key` 和 `access-channel` 是否正确
   - 确认密钥是否过期

2. **网络超时**
   - 默认超时时间30秒
   - 检查网络连接和服务器状态

3. **响应格式错误**
   - 检查API返回的 `success` 字段
   - 确认 `data.content` 字段存在

## 📊 API监控

系统会记录以下信息用于调试：

```javascript
console.log('灵犀API请求:', {
  url: API_CONFIG.LLM_API_URL,
  scenario,
  emotionData
});

console.log('灵犀API响应:', {
  success: response.data.success,
  message: response.data.message,
  content: response.data.data?.content
});
```

## 🔐 安全注意事项

1. **环境变量保护**：确保 `.env` 文件不被提交到版本控制
2. **HTTPS部署**：生产环境建议使用HTTPS
3. **密钥管理**：定期更换access-key
4. **访问限制**：仅在必要的域名和IP上使用

## 📞 技术支持

如遇到以下问题，请联系灵犀平台技术支持：

- access-key 和 access-channel 申请
- API调用频率限制
- 特殊场景定制需求
- 接口升级通知

## 🔄 版本迁移

从旧版API迁移到灵犀平台API的主要变化：

### 请求头变化
```diff
- "Authorization": "Bearer token"
+ "access-key": "your-access-key"
+ "access-channel": "your-access-channel"
```

### 请求体变化
```diff
- {
-   "prompt": "提示词",
-   "max_tokens": 500,
-   "temperature": 0.7
- }
+ {
+   "skillParams": {
+     "tag": "营销|催收",
+     "content": "提示词"
+   },
+   "isNeedSession": false
+ }
```

### 响应体变化
```diff
- response.data.text
- response.data.choices[0].text
+ response.data.data.content
```

## ✅ 集成完成

灵犀平台API已成功集成，支持：

- ✅ 营销和催收两种场景
- ✅ 情感分析结果传递
- ✅ 专业话术生成
- ✅ 完整错误处理
- ✅ 开发模式模拟数据
- ✅ 环境变量配置

现在可以配置真实的API密钥开始使用了！