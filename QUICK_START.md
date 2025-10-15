# 快速开始指南

本指南帮助你快速启动和使用语音情绪分析与话术生成系统。

## 🚀 快速启动

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

访问 `http://localhost:3000` 即可使用应用。

## 💡 使用流程

### 方式一：录制语音

1. 点击 **"开始录音"** 按钮
2. 允许浏览器访问麦克风权限
3. 开始说话
4. 点击 **"停止录音"** 按钮
5. 点击 **"开始分析并生成话术"** 按钮
6. 等待分析完成，查看结果

### 方式二：上传音频文件

1. 点击 **"选择音频文件"** 按钮
2. 从电脑中选择音频文件（支持 WAV, MP3, OGG, WEBM, M4A）
3. 点击 **"开始分析并生成话术"** 按钮
4. 等待分析完成，查看结果

## 📊 功能说明

### 音频输入

- **录音功能**：实时录制音频，支持查看录音时长
- **文件上传**：支持多种音频格式，最大 50MB
- **音频预览**：可以播放录制或上传的音频

### 情感分析

系统会分析音频中的以下情感：

| 情感 | 说明 |
|------|------|
| 😊 开心 | 积极、快乐的情绪 |
| 😢 悲伤 | 消极、难过的情绪 |
| 😠 愤怒 | 生气、不满的情绪 |
| 😐 中性 | 平静、中立的情绪 |
| 😲 惊讶 | 意外、震惊的情绪 |
| 😨 恐惧 | 害怕、焦虑的情绪 |
| 🤢 厌恶 | 反感、不适的情绪 |

### 话术生成

- 基于情感分析结果自动生成专业话术
- 话术具有同理心和针对性
- 支持一键复制话术

## 🧪 测试模式

在开发环境下，如果没有配置真实的API，系统会自动使用**模拟数据**进行演示：

- 情感分析：随机生成情感概率分布
- 话术生成：根据主要情感返回预设话术

这样你可以在没有后端API的情况下测试前端功能。

## ⚙️ 配置真实API

### 步骤 1：创建环境变量文件

```bash
cp .env.example .env
```

### 步骤 2：填入API配置

编辑 `.env` 文件：

```env
# 情感分析 API
REACT_APP_EMOTION_API_URL=https://your-emotion-api.com/analyze
REACT_APP_EMOTION_API_KEY=your-api-key

# LLM API
REACT_APP_LLM_API_URL=https://your-llm-api.com/generate
REACT_APP_LLM_API_KEY=your-llm-api-key
```

### 步骤 3：重启开发服务器

```bash
# 停止当前服务器 (Ctrl+C)
# 重新启动
npm run dev
```

详细的API集成说明请查看 [API_INTEGRATION.md](./API_INTEGRATION.md)

## 🎨 界面特点

- **渐变设计**：现代化的紫色渐变背景
- **卡片布局**：清晰的模块化设计
- **响应式**：支持桌面和移动设备
- **动画效果**：流畅的交互动画
- **实时反馈**：录音状态、加载状态实时显示

## 📱 浏览器要求

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

**注意**：录音功能需要 HTTPS 环境（开发环境 localhost 除外）

## 🔧 常见问题

### Q: 无法访问麦克风

**原因**：浏览器没有麦克风权限

**解决方法**：
1. 点击地址栏的锁图标
2. 找到"麦克风"权限
3. 选择"允许"
4. 刷新页面

### Q: 上传文件后没反应

**原因**：文件格式不支持或文件太大

**解决方法**：
- 确保文件是音频格式（WAV, MP3, OGG, WEBM, M4A）
- 确保文件小于 50MB
- 尝试转换文件格式

### Q: 分析一直加载中

**原因**：
1. API未配置或配置错误
2. 网络问题
3. API服务响应慢

**解决方法**：
1. 检查 `.env` 配置是否正确
2. 检查网络连接
3. 查看浏览器控制台的错误信息

### Q: 话术内容不合适

**原因**：LLM生成的内容可能需要调整

**解决方法**：
- 在 `src/services/api.js` 中修改提示词模板
- 调整 `temperature` 参数（0.1-1.0）
- 更换不同的LLM模型

## 📦 构建生产版本

```bash
# 构建
npm run build

# 预览构建结果
npm run preview
```

构建产物在 `dist/` 目录中，可以部署到任何静态服务器。

### 部署建议

1. **Netlify** / **Vercel**
   - 连接 Git 仓库
   - 自动构建和部署
   - 免费 HTTPS

2. **Nginx** / **Apache**
   ```bash
   # 复制 dist 目录到服务器
   scp -r dist/* user@server:/var/www/html/
   ```

3. **Docker**
   ```dockerfile
   FROM nginx:alpine
   COPY dist /usr/share/nginx/html
   ```

## 🛠️ 自定义开发

### 修改样式

编辑 `src/styles/App.css`：

```css
/* 修改主题色 */
body {
  background: linear-gradient(135deg, #your-color-1 0%, #your-color-2 100%);
}

/* 修改按钮颜色 */
.btn-primary {
  background: linear-gradient(135deg, #your-color-1 0%, #your-color-2 100%);
}
```

### 添加新功能

1. 在 `src/components/` 创建新组件
2. 在 `src/App.jsx` 中引入和使用
3. 在 `src/styles/App.css` 添加样式

### 修改情感类型

在 `src/components/EmotionDisplay.jsx` 中：

```javascript
const emotionLabels = {
  // 添加或修改情感类型
  excited: '兴奋',
  // ...
};

const emotionIcons = {
  excited: '🤩',
  // ...
};
```

## 📚 更多资源

- [完整README](./README.md) - 详细的项目文档
- [API集成指南](./API_INTEGRATION.md) - API接入详细说明
- [项目结构说明](./README.md#项目结构) - 代码组织说明

## 🆘 获取帮助

如果遇到问题：
1. 查看浏览器控制台的错误信息
2. 检查 `.env` 配置
3. 阅读 [API_INTEGRATION.md](./API_INTEGRATION.md)
4. 提交 GitHub Issue

## 🎯 下一步

现在你已经了解了基本使用方法，可以：

1. ✅ 测试录音和上传功能
2. ✅ 查看模拟数据的分析结果
3. ✅ 配置真实的API接口
4. ✅ 自定义样式和功能
5. ✅ 构建并部署到生产环境

祝你使用愉快！🎉
