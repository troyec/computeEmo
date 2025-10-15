# Vite 环境变量修复说明

## 问题

原代码使用了 `process.env.REACT_APP_*` 来访问环境变量，这是 Create React App 的语法。但本项目使用的是 Vite，导致以下错误：

```
Uncaught ReferenceError: process is not defined
```

## 解决方案

### 1. 环境变量命名规则

Vite 要求环境变量必须以 `VITE_` 为前缀才能暴露给客户端代码。

**修改前：**
```env
REACT_APP_EMOTION_API_URL=...
REACT_APP_EMOTION_API_KEY=...
```

**修改后：**
```env
VITE_EMOTION_API_URL=...
VITE_EMOTION_API_KEY=...
```

### 2. 访问环境变量的方式

**修改前：**
```javascript
process.env.REACT_APP_EMOTION_API_URL
process.env.NODE_ENV
```

**修改后：**
```javascript
import.meta.env.VITE_EMOTION_API_URL
import.meta.env.DEV  // 开发模式判断
```

### 3. Vite 内置环境变量

Vite 提供以下内置环境变量：

- `import.meta.env.MODE` - 应用运行的模式（`'development'` 或 `'production'`）
- `import.meta.env.DEV` - 是否在开发环境（boolean）
- `import.meta.env.PROD` - 是否在生产环境（boolean）
- `import.meta.env.BASE_URL` - 应用的基础 URL

## 已修改的文件

1. **src/services/api.js**
   - 将 `process.env.REACT_APP_*` 改为 `import.meta.env.VITE_*`
   - 将 `process.env.NODE_ENV === 'development'` 改为 `import.meta.env.DEV`

2. **.env.example**
   - 将所有 `REACT_APP_` 前缀改为 `VITE_`

## 如何使用环境变量

### 1. 创建 .env 文件

```bash
cp .env.example .env
```

### 2. 填写配置

编辑 `.env` 文件：

```env
# 情感分析 API 配置
VITE_EMOTION_API_URL=https://your-emotion-api.com/analyze
VITE_EMOTION_API_KEY=your-actual-api-key

# LLM API 配置
VITE_LLM_API_URL=https://your-llm-api.com/generate
VITE_LLM_API_KEY=your-actual-llm-api-key
```

### 3. 重启开发服务器

环境变量更改后需要重启服务器：

```bash
# 停止服务器 (Ctrl+C)
# 重新启动
npm run dev
```

## TypeScript 类型支持（可选）

如果使用 TypeScript，可以创建 `src/vite-env.d.ts` 文件来获得类型提示：

```typescript
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_EMOTION_API_URL: string
  readonly VITE_EMOTION_API_KEY: string
  readonly VITE_LLM_API_URL: string
  readonly VITE_LLM_API_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
```

## 注意事项

1. **安全性**：只有以 `VITE_` 开头的变量会被暴露到客户端代码中
2. **不要提交 .env**：确保 `.env` 文件在 `.gitignore` 中
3. **重启服务器**：修改 `.env` 文件后必须重启开发服务器
4. **生产构建**：生产环境的环境变量需要在构建时设置

## 更多信息

参考 Vite 官方文档：https://vitejs.dev/guide/env-and-mode.html
