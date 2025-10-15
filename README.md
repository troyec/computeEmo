# 语音情绪分析与话术生成系统

一个基于 React 的语音情绪分析和智能话术生成应用。用户可以录制或上传语音文件，系统会自动分析情感并生成相应的专业话术。

## 功能特点

- 🎙️ **语音录制**：支持浏览器内直接录制音频
- 📁 **文件上传**：支持多种音频格式上传（WAV, MP3, OGG, WEBM, M4A）
- 📊 **情感分析**：调用情感分析API，识别多种情感类型
- 💬 **智能话术生成**：基于情感分析结果，使用大语言模型生成合适的回应话术
- 🎨 **美观界面**：现代化渐变设计，响应式布局，优秀的用户体验
- 📋 **一键复制**：轻松复制生成的话术

## 支持的情感类型

- 😊 开心 (Happy)
- 😢 悲伤 (Sad)
- 😠 愤怒 (Angry)
- 😐 中性 (Neutral)
- 😲 惊讶 (Surprised)
- 😨 恐惧 (Fearful)
- 🤢 厌恶 (Disgusted)

## 技术栈

- **前端框架**：React 19
- **构建工具**：Vite
- **HTTP客户端**：Axios
- **样式**：原生CSS（渐变设计）

## 安装与运行

### 1. 安装依赖

```bash
npm install
```

### 2. 配置API接口

复制 `.env.example` 文件并重命名为 `.env`：

```bash
cp .env.example .env
```

然后编辑 `.env` 文件，填入你的API配置：

```env
# 情感分析 API 配置
VITE_EMOTION_API_URL=https://your-emotion-api.com/analyze
VITE_EMOTION_API_KEY=your-emotion-api-key

# 灵犀平台 LLM API 配置 (测试环境)
VITE_LLM_API_URL=http://za-aigc-platform.test.za.biz/v2/bots/b2024031517087101/s2025101410525533/execute
VITE_LLM_ACCESS_KEY=your-access-key
VITE_LLM_ACCESS_CHANNEL=your-access-channel
```

**注意**: 项目已集成灵犀平台API，请联系灵犀平台管理员获取 `access-key` 和 `access-channel`。

### 3. 启动开发服务器

```bash
npm run dev
```

应用将在 `http://localhost:3000` 启动。

### 4. 构建生产版本

```bash
npm run build
```

生产文件将输出到 `dist` 目录。

### 5. 预览生产版本

```bash
npm run preview
```

## 项目结构

```
computeEmo/
├── src/
│   ├── components/          # React 组件
│   │   ├── AudioRecorder.jsx    # 录音组件
│   │   ├── AudioUpload.jsx      # 音频上传组件
│   │   ├── EmotionDisplay.jsx   # 情感展示组件
│   │   └── ScriptDisplay.jsx    # 话术展示组件
│   ├── services/            # API 服务
│   │   └── api.js              # API 调用封装
│   ├── styles/              # 样式文件
│   │   └── App.css             # 主样式文件
│   ├── App.jsx              # 主应用组件
│   └── main.jsx             # 入口文件
├── index.html               # HTML 模板
├── vite.config.js          # Vite 配置
├── package.json            # 项目配置
├── .env.example            # 环境变量模板
└── README.md               # 项目文档
```

## API 接口说明

### 情感分析 API

**请求格式：**
```
POST /analyze
Content-Type: multipart/form-data
Authorization: Bearer YOUR_API_KEY

Body:
- audio: 音频文件 (File/Blob)
```

**预期响应格式：**
```json
{
  "emotions": {
    "happy": 0.25,
    "sad": 0.15,
    "angry": 0.10,
    "neutral": 0.30,
    "surprised": 0.10,
    "fearful": 0.05,
    "disgusted": 0.05
  }
}
```

### LLM 话术生成 API

**请求格式：**
```
POST /generate
Content-Type: application/json
Authorization: Bearer YOUR_API_KEY

Body:
{
  "prompt": "根据情感分析生成的提示词",
  "max_tokens": 500,
  "temperature": 0.7
}
```

**预期响应格式：**
```json
{
  "text": "生成的话术内容...",
  // 或其他格式：
  "choices": [{"text": "生成的话术内容..."}],
  "output": "生成的话术内容...",
  "generated_text": "生成的话术内容..."
}
```

## 开发模式

在开发模式下（`NODE_ENV=development`），如果 API 调用失败，系统会自动使用模拟数据，方便前端开发和测试。

正式环境部署时，请确保：
1. 正确配置 `.env` 文件中的 API 地址和密钥
2. API 接口返回的数据格式符合预期
3. 删除或注释掉 `src/services/api.js` 中的模拟数据部分

## 浏览器兼容性

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

**注意**：录音功能需要浏览器支持 `MediaRecorder API` 和麦克风权限。

## 注意事项

1. **HTTPS 要求**：录音功能在生产环境中需要 HTTPS 协议
2. **麦克风权限**：首次使用录音功能时，需要用户授权麦克风权限
3. **文件大小限制**：上传的音频文件大小限制为 50MB
4. **API 超时**：API 调用超时时间设置为 30 秒

## 自定义配置

### 修改情感类型

在 `src/components/EmotionDisplay.jsx` 中修改：
- `emotionLabels`：情感中文标签
- `emotionIcons`：情感图标
- `emotionColors`：情感颜色

### 修改 UI 样式

在 `src/styles/App.css` 中自定义样式。主要可配置项：
- 颜色渐变
- 卡片样式
- 按钮样式
- 动画效果

### 修改 API 提示词

在 `src/services/api.js` 的 `generateScript` 函数中修改提示词模板。

## 📚 相关文档

- [LINGXI_API_INTEGRATION.md](./LINGXI_API_INTEGRATION.md) - 灵犀平台API集成详细指南
- [TEST_LINGXI_API.md](./TEST_LINGXI_API.md) - API测试指南和问题排查
- [CORS_SOLUTION.md](./CORS_SOLUTION.md) - CORS跨域问题解决方案
- [QUICK_START.md](./QUICK_START.md) - 快速开始指南
- [VITE_ENV_FIX.md](./VITE_ENV_FIX.md) - Vite环境变量修复说明

## 许可证

ISC

## 联系方式

如有问题或建议，请提交 Issue 或 Pull Request。
