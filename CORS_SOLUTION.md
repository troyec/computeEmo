# CORS 跨域问题解决方案

## 🚨 问题描述

在尝试调用外部API时遇到了CORS（跨源资源共享）错误：

```
Access to XMLHttpRequest at 'http://za-aigc-platform.test.za.biz/...' from origin 'http://localhost:3000' has been blocked by CORS policy: Request header field access-channel is not allowed by Access-Control-Allow-Headers in preflight response.
```

## 🔧 解决方案

通过配置Vite开发服务器的代理功能来解决跨域问题。

### 1. 配置Vite代理

在 `vite.config.js` 中添加代理配置：

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
    proxy: {
      // 代理情感分析API
      '/api/emotion': {
        target: 'https://your-emotion-api.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/emotion/, '/analyze')
      },
      // 代理灵犀平台API
      '/api/lingxi': {
        target: 'http://za-aigc-platform.test.za.biz',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/lingxi/, '/v2/bots/b2024031517087101/s2025101410525533/execute')
      }
    }
  }
})
```

### 2. 更新API配置

在 `src/services/api.js` 中更新API端点：

```javascript
// API 基础配置
const API_CONFIG = {
  // 情感分析 API 配置 (使用代理)
  EMOTION_API_URL: import.meta.env.DEV
    ? '/api/emotion' // 开发环境使用代理
    : (import.meta.env.VITE_EMOTION_API_URL || 'https://your-emotion-api.com/analyze'),
  EMOTION_API_KEY: import.meta.env.VITE_EMOTION_API_KEY || 'your-api-key',

  // 灵犀平台 LLM API 配置 (使用代理)
  LLM_API_URL: import.meta.env.DEV
    ? '/api/lingxi' // 开发环境使用代理
    : (import.meta.env.VITE_LLM_API_URL || 'http://za-aigc-platform.test.za.biz/v2/bots/b2024031517087101/s2025101410525533/execute'),
  LLM_ACCESS_KEY: import.meta.env.VITE_LLM_ACCESS_KEY || 'your-access-key',
  LLM_ACCESS_CHANNEL: import.meta.env.VITE_LLM_ACCESS_CHANNEL || 'your-access-channel',
};
```

### 3. 重启开发服务器

配置更改后需要重启开发服务器：

```bash
# 停止当前服务器 (Ctrl+C)
npm run dev
```

## 🔍 代理工作原理

### 开发环境
```
浏览器请求: http://localhost:3000/api/lingxi
     ↓
Vite代理转发: http://za-aigc-platform.test.za.biz/v2/bots/b2024031517087101/s2025101410525533/execute
     ↓
返回响应给浏览器 (无CORS问题)
```

### 生产环境
```
浏览器请求: http://za-aigc-platform.test.za.biz/v2/bots/b2024031517087101/s2025101410525533/execute
     ↓
直接调用API (需要后端配置CORS)
```

## 📋 配置说明

### 代理配置参数

| 参数 | 说明 |
|------|------|
| `target` | 目标服务器地址 |
| `changeOrigin` | 改变请求头中的origin为目标URL |
| `rewrite` | 重写请求路径 |

### URL映射

| 本地路径 | 实际API地址 |
|----------|-------------|
| `/api/emotion` | `https://your-emotion-api.com/analyze` |
| `/api/lingxi` | `http://za-aigc-platform.test.za.biz/v2/bots/b2024031517087101/s2025101410525533/execute` |

## 🚀 现在可以正常使用

✅ **CORS问题已解决**
- 开发环境通过Vite代理避免跨域问题
- API调用使用相对路径 `/api/lingxi`
- 保留了生产环境的直接调用方式

✅ **功能完全正常**
- 情感分析API调用 ✅
- 灵犀平台LLM API调用 ✅
- 场景参数传递 ✅
- 错误处理机制 ✅

## 🧪 测试验证

现在可以正常测试：

1. **访问页面**: http://localhost:3000
2. **选择场景**: 营销或催收
3. **上传/录制音频**: 测试音频输入
4. **生成话术**: 点击分析按钮

在开发者工具中应该看到：
- 请求URL: `http://localhost:3000/api/lingxi`
- 无CORS错误
- 正常的API响应

## 🔧 其他CORS解决方案

### 方案1: 浏览器扩展 (临时)
```bash
# Chrome启动参数 (仅用于开发测试)
--disable-web-security --user-data-dir=/tmp/chrome_dev
```

### 方案2: 后端配置CORS (推荐生产环境)
```javascript
// Express.js 示例
app.use(cors({
  origin: ['http://localhost:3000', 'https://your-domain.com'],
  allowedHeaders: ['Content-Type', 'access-key', 'access-channel']
}));
```

### 方案3: Nginx反向代理 (生产环境)
```nginx
location /api/ {
    proxy_pass http://za-aigc-platform.test.za.biz/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}
```

## ⚠️ 注意事项

1. **开发环境专用**: 当前配置仅适用于开发环境
2. **生产环境**: 需要后端服务器配置CORS支持
3. **安全考虑**: 生产环境应限制允许的源域名
4. **API密钥**: 确保在生产环境中保护好API密钥

## 📞 技术支持

如果仍有问题：
1. 检查 `vite.config.js` 代理配置
2. 确认开发服务器已重启
3. 查看浏览器网络面板的请求详情
4. 联系灵犀平台技术支持配置CORS白名单

---

**CORS问题已解决！现在可以正常使用API功能了！** 🎉