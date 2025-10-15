# API 接口集成指南

本文档详细说明如何将真实的情感分析API和LLM API集成到本项目中。

## 快速开始

### 1. 配置环境变量

复制 `.env.example` 为 `.env` 并填入真实的API配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
# 情感分析 API 配置
REACT_APP_EMOTION_API_URL=https://your-emotion-api.com/analyze
REACT_APP_EMOTION_API_KEY=your-emotion-api-key

# LLM API 配置
REACT_APP_LLM_API_URL=https://your-llm-api.com/generate
REACT_APP_LLM_API_KEY=your-llm-api-key
```

### 2. API接口规范

所有API配置都在 `src/services/api.js` 文件中。

## 情感分析 API

### 接口要求

- **方法**：POST
- **Content-Type**：multipart/form-data
- **认证**：Bearer Token

### 请求格式

```javascript
// FormData 格式
const formData = new FormData();
formData.append('audio', audioFile); // audioFile 是 Blob 或 File 对象
```

### 请求头

```javascript
{
  'Content-Type': 'multipart/form-data',
  'Authorization': 'Bearer YOUR_API_KEY'
}
```

### 响应格式（必需）

API必须返回以下格式的JSON：

```json
{
  "emotions": {
    "happy": 0.25,      // 开心
    "sad": 0.15,        // 悲伤
    "angry": 0.10,      // 愤怒
    "neutral": 0.30,    // 中性
    "surprised": 0.10,  // 惊讶
    "fearful": 0.05,    // 恐惧
    "disgusted": 0.05   // 厌恶
  }
}
```

**注意**：
- 所有情感值应为 0-1 之间的浮点数
- 所有情感值总和应约等于 1
- 至少包含以上7种情感类型

### 常见API服务示例

#### 示例 1: Azure Cognitive Services

```javascript
// 在 api.js 中修改
export const analyzeEmotion = async (audioFile) => {
  const formData = new FormData();
  formData.append('audio', audioFile);

  const response = await axios.post(
    'https://YOUR_REGION.api.cognitive.microsoft.com/emotion/v1.0/analyze',
    formData,
    {
      headers: {
        'Ocp-Apim-Subscription-Key': API_CONFIG.EMOTION_API_KEY,
        'Content-Type': 'multipart/form-data',
      }
    }
  );

  // 转换响应格式以匹配应用需求
  return {
    emotions: transformAzureResponse(response.data)
  };
};
```

#### 示例 2: 自定义Python后端

```python
# Flask 后端示例
from flask import Flask, request, jsonify
import speech_emotion_recognition  # 假设的情感识别库

app = Flask(__name__)

@app.route('/analyze', methods=['POST'])
def analyze():
    if 'audio' not in request.files:
        return jsonify({'error': 'No audio file'}), 400

    audio_file = request.files['audio']

    # 进行情感分析
    emotions = emotion_model.predict(audio_file)

    return jsonify({
        'emotions': {
            'happy': float(emotions['happy']),
            'sad': float(emotions['sad']),
            'angry': float(emotions['angry']),
            'neutral': float(emotions['neutral']),
            'surprised': float(emotions['surprised']),
            'fearful': float(emotions['fearful']),
            'disgusted': float(emotions['disgusted'])
        }
    })
```

## LLM 话术生成 API

### 接口要求

- **方法**：POST
- **Content-Type**：application/json
- **认证**：Bearer Token

### 请求格式

```javascript
{
  "prompt": "根据以下语音情感分析结果，生成一段合适的回应话术...",
  "max_tokens": 500,
  "temperature": 0.7
}
```

### 请求头

```javascript
{
  'Content-Type': 'application/json',
  'Authorization': 'Bearer YOUR_API_KEY'
}
```

### 响应格式（支持多种）

API可以返回以下任意一种格式：

**格式 1：直接文本**
```json
{
  "text": "生成的话术内容..."
}
```

**格式 2：OpenAI 格式**
```json
{
  "choices": [
    {
      "text": "生成的话术内容..."
    }
  ]
}
```

**格式 3：其他格式**
```json
{
  "output": "生成的话术内容..."
}
```

或

```json
{
  "generated_text": "生成的话术内容..."
}
```

应用会自动尝试从这些字段中提取文本。

### 常见LLM服务示例

#### 示例 1: OpenAI API

```javascript
// 在 api.js 中修改 generateScript 函数
export const generateScript = async (emotionData) => {
  const response = await axios.post(
    'https://api.openai.com/v1/completions',
    {
      model: 'gpt-3.5-turbo-instruct',
      prompt: buildPrompt(emotionData),
      max_tokens: 500,
      temperature: 0.7
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_CONFIG.LLM_API_KEY}`
      }
    }
  );

  return response.data.choices[0].text.trim();
};
```

#### 示例 2: 文心一言 API

```javascript
export const generateScript = async (emotionData) => {
  const response = await axios.post(
    'https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/completions',
    {
      messages: [
        {
          role: 'user',
          content: buildPrompt(emotionData)
        }
      ]
    },
    {
      headers: {
        'Content-Type': 'application/json',
      },
      params: {
        access_token: API_CONFIG.LLM_API_KEY
      }
    }
  );

  return response.data.result;
};
```

#### 示例 3: 通义千问 API

```javascript
export const generateScript = async (emotionData) => {
  const response = await axios.post(
    'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
    {
      model: 'qwen-turbo',
      input: {
        prompt: buildPrompt(emotionData)
      },
      parameters: {
        max_tokens: 500
      }
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_CONFIG.LLM_API_KEY}`
      }
    }
  );

  return response.data.output.text;
};
```

## 自定义响应格式适配

如果你的API返回格式与预期不同，可以在 `api.js` 中添加转换函数：

```javascript
// 情感分析响应转换
const transformEmotionResponse = (apiResponse) => {
  // 根据你的API响应格式进行转换
  return {
    emotions: {
      happy: apiResponse.emotions.joy || 0,
      sad: apiResponse.emotions.sadness || 0,
      angry: apiResponse.emotions.anger || 0,
      neutral: apiResponse.emotions.neutral || 0,
      surprised: apiResponse.emotions.surprise || 0,
      fearful: apiResponse.emotions.fear || 0,
      disgusted: apiResponse.emotions.disgust || 0,
    }
  };
};

// 在 analyzeEmotion 函数中使用
export const analyzeEmotion = async (audioFile) => {
  const response = await axios.post(/* ... */);
  return transformEmotionResponse(response.data);
};
```

## 错误处理

应用已经内置了错误处理机制：

1. **API调用失败**：会显示友好的错误消息
2. **超时处理**：30秒超时限制
3. **开发模式**：自动使用模拟数据进行测试

### 删除模拟数据

在生产环境部署前，删除 `src/services/api.js` 中的模拟数据部分：

```javascript
// 删除这部分代码
if (process.env.NODE_ENV === 'development') {
  console.warn('使用模拟数据进行测试');
  return {
    emotions: { /* ... */ }
  };
}
```

## 测试API集成

### 1. 测试情感分析API

```bash
curl -X POST https://your-emotion-api.com/analyze \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -F "audio=@test.wav"
```

### 2. 测试LLM API

```bash
curl -X POST https://your-llm-api.com/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "prompt": "测试提示词",
    "max_tokens": 500,
    "temperature": 0.7
  }'
```

## 常见问题

### Q1: CORS 跨域问题

如果遇到跨域问题，有以下解决方案：

1. **后端配置CORS**（推荐）
2. **使用代理**：在 `vite.config.js` 中配置：

```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://your-api.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
});
```

然后修改 `api.js` 中的URL为 `/api/...`

### Q2: 认证方式不同

如果API使用其他认证方式（如API Key in URL），修改请求：

```javascript
// URL参数认证
const response = await axios.post(
  `${API_CONFIG.EMOTION_API_URL}?api_key=${API_CONFIG.EMOTION_API_KEY}`,
  formData
);

// Header认证（非Bearer）
const response = await axios.post(
  API_CONFIG.EMOTION_API_URL,
  formData,
  {
    headers: {
      'X-API-Key': API_CONFIG.EMOTION_API_KEY
    }
  }
);
```

### Q3: 需要其他参数

在 `api.js` 中的请求体添加其他必要参数：

```javascript
const response = await axios.post(
  API_CONFIG.EMOTION_API_URL,
  {
    audio: audioFile,
    language: 'zh-CN',  // 额外参数
    format: 'wav'       // 额外参数
  }
);
```

## 联系支持

如需API集成帮助，请查看项目README或提交Issue。
