import axios from 'axios';

// 情感分析响应转换函数
const transformEmotionResponse = (apiResponse) => {
  const emotions = apiResponse.emotion_distribution || {};

  return {
    emotions: {
      happy: emotions.happiness || 0.1,
      sad: emotions.sadness || 0.1,
      angry: emotions.anger || 0.1,
      // neutral: 0.2, // 如果没有neutral字段，使用默认值
      // surprised: 0.1, // 如果没有surprised字段，使用默认值
      fearful: emotions.fear || 0.1,
      disgusted: emotions.disgust || 0.1,
    },
    emotion: apiResponse.predicted_emotion,
  };
};

// API 基础配置
const API_CONFIG = {
  // 情感分析 API 配置 (使用代理)
  EMOTION_API_URL: import.meta.env.DEV
    ? '/api/emotion' // 开发环境使用代理
    : import.meta.env.VITE_EMOTION_API_URL ||
      'http://192.168.233.59:996/predict',
  EMOTION_API_KEY: import.meta.env.VITE_EMOTION_API_KEY || 'your-api-key',

  // 灵犀平台 LLM API 配置 (使用代理)
  LLM_API_URL: import.meta.env.DEV
    ? '/api/lingxi' // 开发环境使用代理
    : import.meta.env.VITE_LLM_API_URL ||
      'http://za-aigc-platform.test.za.biz/v2/bots/b2024031517087101/s2025101410525533/execute',
  LLM_API_URL2: import.meta.env.DEV
    ? '/api/lingxi2' // 开发环境使用代理
    : import.meta.env.VITE_LLM_API_URL2 ||
      'http://za-aigc-platform.test.za.biz/v2/bots/b2024031517087101/s2025101417219009/execute',
  LLM_ACCESS_KEY: import.meta.env.VITE_LLM_ACCESS_KEY || 'your-access-key',
  LLM_ACCESS_CHANNEL:
    import.meta.env.VITE_LLM_ACCESS_CHANNEL || 'your-access-channel',
};

/**
 * 调用情感分析 API
 * @param {Blob|File} audioFile - 音频文件
 * @returns {Promise<Object>} 情感分析结果
 *
 * 预期返回格式:
 * {
 *   emotions: {
 *     happy: 0.25,
 *     sad: 0.15,
 *     angry: 0.10,
 *     neutral: 0.30,
 *     surprised: 0.10,
 *     fearful: 0.05,
 *     disgusted: 0.05
 *   }
 * }
 */
export const analyzeEmotion = async (audioFile) => {
  try {
    // 创建 FormData 对象
    const formData = new FormData();
    formData.append('audio', audioFile);
    console.log(
      '🚀 ~ analyzeEmotion ~ audioFile type:',
      audioFile?.constructor?.name
    );
    console.log('🚀 ~ analyzeEmotion ~ audioFile size:', audioFile?.size);
    console.log('🚀 ~ analyzeEmotion ~ audioFile type:', audioFile?.type);

    // 调试FormData内容
    for (const [key, value] of formData.entries()) {
      console.log(
        `🚀 ~ analyzeEmotion ~ formData[${key}]:`,
        value,
        value?.constructor?.name
      );
    }

    // 调用情感分析 API
    const response = await axios.post(API_CONFIG.EMOTION_API_URL, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${API_CONFIG.EMOTION_API_KEY}`,
      },
      timeout: 30000, // 30秒超时
    });

    // 转换API响应格式以匹配应用需求
    return transformEmotionResponse(response.data);
  } catch (error) {
    console.error('情感分析 API 调用失败:', error);

    // 返回模拟数据用于测试
    // 正式环境请删除此部分
    if (import.meta.env.DEV) {
      console.warn('使用模拟数据进行测试');
      return {
        emotions: {
          happy: Math.random() * 0.4,
          sad: Math.random() * 0.3,
          angry: Math.random() * 0.2,
          neutral: Math.random() * 0.4,
          surprised: Math.random() * 0.2,
          fearful: Math.random() * 0.15,
          disgusted: Math.random() * 0.1,
        },
      };
    }

    throw new Error(
      error.response?.data?.message || '情感分析失败，请稍后重试'
    );
  }
};

/**
 * 调用 LLM API 生成话术
 * @param {Object} emotionData - 情感分析结果
 * @param {string} scenario - 应用场景 ('marketing' 或 'collection')
 * @returns {Promise<string>} 生成的话术
 */
export const generateScript = async (emotionData, scenario = 'marketing') => {
  console.log('🚀 ~ generateScript ~ emotionData:', emotionData);
  try {
    // 构建提示词
    const emotionSummary = Object.entries(emotionData.emotions)
      .map(
        ([emotion, probability]) =>
          `${emotion}: ${(probability * 100).toFixed(2)}%`
      )
      .join(', ');

    // 场景配置
    const scenarioConfig = {
      marketing: {
        name: '营销',
        description: '产品推广、客户开发、销售沟通',
        requirements: [
          '展现专业性和产品价值',
          '激发客户兴趣和购买欲望',
          '建立信任和长期关系',
          '语气热情、积极、有说服力',
          '适当强调产品优势和优惠信息',
        ],
      },
      collection: {
        name: '催收',
        description: '账款催收、逾期提醒、还款协商',
        requirements: [
          '保持专业和礼貌',
          '明确传达还款事项和重要性',
          '了解客户困难，提供合理解决方案',
          '语气坚定但不失同理心',
          '避免过于强硬，保持沟通友好',
        ],
      },
    };

    const currentScenario =
      scenarioConfig[scenario] || scenarioConfig.marketing;

    const prompt = `你是一位经验丰富的${
      currentScenario.name
    }专员，正在根据客户的语音情感进行沟通。

【应用场景】
${currentScenario.name}场景 - ${currentScenario.description}

【客户情感分析】
${emotionSummary}

【话术要求】
${currentScenario.requirements
  .map((req, idx) => `${idx + 1}. ${req}`)
  .join('\n')}

请根据以上信息，生成一段专业的${currentScenario.name}话术（150-250字）：`;

    // 构造灵犀平台API请求格式
    const requestBody = {
      skillParams: {
        tag: emotionData.emotion, // 情绪标签/场景标签
        content: prompt, // 对话上下文
      },
      isNeedSession: false,
    };

    // 调用灵犀平台 LLM API
    const response = await axios.post(
      scenario === 'marketing'
        ? API_CONFIG.LLM_API_URL
        : API_CONFIG.LLM_API_URL2,
      requestBody,
      {
        headers: {
          'Content-Type': 'application/json',
          'access-key': API_CONFIG.LLM_ACCESS_KEY,
          'access-channel': API_CONFIG.LLM_ACCESS_CHANNEL,
        },
        timeout: 30000, // 30秒超时
      }
    );

    // 检查响应状态
    if (!response.data.success) {
      throw new Error(response.data.message || '灵犀平台API调用失败');
    }

    // 提取生成的话术
    const generatedText = response.data.data?.content;

    if (!generatedText) {
      throw new Error('无法从灵犀平台响应中提取生成的话术');
    }

    return generatedText.trim();
  } catch (error) {
    console.error('LLM API 调用失败:', error);

    // 返回模拟数据用于测试
    // 正式环境请删除此部分
    if (import.meta.env.DEV) {
      console.warn('使用模拟话术进行测试', { scenario });

      // 获取主要情感
      const mainEmotion = Object.entries(emotionData.emotions).sort(
        ([, a], [, b]) => b - a
      )[0][0];

      // 营销场景模拟话术
      const marketingScripts = {
        happy:
          '您好！感觉到您现在心情不错，这真是太好了！趁着这个好时机，我想向您介绍一下我们最新推出的优惠活动。这个月我们针对老客户推出了专属折扣，而且现在下单还能享受免费升级服务。根据您之前的购买记录，我觉得这个产品非常适合您。不知道您是否有兴趣了解一下详情呢？',
        sad: '您好，我注意到您可能遇到了一些不顺心的事情。我完全理解您现在的感受。其实，我们很多客户在使用我们的产品后，生活质量都有了明显提升。我想，也许这正是一个改变的契机。我们的产品不仅质量可靠，而且现在还有分期付款的优惠政策，不会给您增加太多负担。如果您愿意，我可以详细为您介绍一下？',
        angry:
          '您好，我能理解您现在可能有些不满或者遇到了一些问题。首先我要为给您带来的不便表示歉意。作为补偿，我们公司特别批准了一个专属优惠给您。同时，我想向您保证，我们一直在改进产品和服务质量。这次的新产品经过了全面升级，相信一定能让您满意。给我们一个机会，让我们证明自己好吗？',
        neutral:
          '您好！感谢您接听我的电话。我是XX公司的客户顾问，今天想向您介绍一款性价比非常高的产品。这款产品目前在市场上反响很好，已经有超过10万用户在使用。特别是在功能性和价格方面，我们做到了行业领先。如果您有几分钟时间，我很乐意为您详细介绍一下产品的优势和当前的优惠政策。',
        surprised:
          '您好！看来我的来电让您有些意外，这可能是个惊喜呢！今天联系您是因为您被我们系统选中成为了VIP体验用户，可以享受我们新产品的首批体验资格。这个机会非常难得，全国只有1000个名额。而且体验用户还能享受5折优惠！我相信这个消息一定会让您更惊喜。您有兴趣了解一下吗？',
        fearful:
          '您好，请不用担心，我们是正规公司的客服人员。我理解有时候接到陌生电话会让人有些紧张，这完全正常。今天联系您只是想介绍一下我们的安全防护产品。考虑到现在网络安全问题越来越重要，我们推出了这款产品来保护用户的个人信息和财产安全。您可以先了解一下，完全没有压力，觉得合适再考虑。',
        disgusted:
          '您好，我能感觉到您可能对推销电话有些反感，这我完全理解。不过请您放心，我们不是那种烦人的推销。我们公司一直秉持诚信经营的理念，只向真正有需求的客户推荐合适的产品。我只占用您2分钟时间简单介绍一下，如果您确实不需要，我保证不会再打扰您。这样可以吗？',
      };

      // 催收场景模拟话术
      const collectionScripts = {
        happy:
          '您好！很高兴听到您心情不错。我是XX金融公司的客户经理，今天联系您是想和您确认一下账户情况。我看到您有一笔款项即将到期，想提醒您及时安排还款，以免影响您的信用记录。考虑到您一直是我们的优质客户，如果这个月资金周转有困难，我们可以为您申请延期或者分期还款。您看怎么安排比较合适呢？',
        sad: '您好，我是XX公司的客户经理。我注意到您的账户有逾期款项，同时也感受到您可能正在经历一些困难时期。我完全理解生活中难免会遇到资金紧张的情况。我想和您商量一个对双方都合适的还款方案。比如我们可以适当延长还款期限，或者先还一部分本金。我们的目的不是为难您，而是希望帮助您度过难关的同时，也能维护好您的信用记录。',
        angry:
          '您好，我是XX公司的客户服务专员。我理解您现在可能情绪不太好，也许是对我们之前的催收方式有些不满。首先我要为给您带来的不便表示歉意。今天我想用更友好的方式和您沟通，看看能不能帮您解决还款问题。我们可以重新商议一个还款计划，我会尽力为您申请最优惠的方案。您的信用记录对您的未来很重要，我们一起努力把这个问题妥善解决好吗？',
        neutral:
          '您好，我是XX金融公司的客户经理XXX。今天联系您是想提醒您，您有一笔XXX元的款项已经逾期X天了。为了避免产生额外的滞纳金和影响您的个人征信记录，建议您尽快安排还款。如果您现在不方便一次性还清，我们也可以为您制定分期还款计划。您看您什么时候方便，我们详细商议一下还款方案？',
        surprised:
          '您好！看起来您对这个电话有些意外。我是XX公司的客户经理，今天联系您是关于您账户的还款事宜。可能您比较忙，忘记了还款日期。没关系，这种情况很常见。不过我要提醒您，如果继续拖延，会影响到您的信用评分。好消息是，如果您今天能够确认还款时间，我们可以为您申请免除这次的滞纳金。您看什么时候方便安排还款呢？',
        fearful:
          '您好，请不要紧张，我是XX公司的正规客户经理。我注意到您的账户有逾期情况，今天是想和您友好地沟通解决这个问题。我们不会采取任何过激的手段，请您放心。我们理解每个人都可能遇到资金困难，所以我们有很多灵活的还款方案可以选择。您可以告诉我您目前的实际情况，我们一起找一个合适的解决办法。您的个人信息和隐私都会受到严格保护。',
        disgusted:
          '您好，我理解您可能对催收电话感到厌烦，但我希望您能给我几分钟时间。我是XX公司的专员，和其他催收不同，我今天是真心想帮您解决问题的。持续逾期不仅会产生更多费用，还会严重影响您的信用记录，这对您未来的生活会有很大影响。我们公司现在有一个债务重组方案，可以大幅减轻您的还款压力。您愿意了解一下吗？这真的对您有帮助。',
      };

      const scripts =
        scenario === 'collection' ? collectionScripts : marketingScripts;
      return scripts[mainEmotion] || scripts.neutral;
    }

    throw new Error(
      error.response?.data?.message || '话术生成失败，请稍后重试'
    );
  }
};

/**
 * 完整的处理流程：情感分析 + 话术生成
 * @param {Blob|File} audioFile - 音频文件
 * @param {string} scenario - 应用场景 ('marketing' 或 'collection')
 * @returns {Promise<Object>} 包含情感分析和话术的完整结果
 */
export const processAudio = async (audioFile, scenario = 'marketing') => {
  try {
    // 步骤 1: 情感分析
    const emotionResult = await analyzeEmotion(audioFile);

    // 步骤 2: 生成话术（传入场景参数）
    const script = await generateScript(emotionResult, scenario);

    return {
      emotions: emotionResult.emotions,
      script: script,
    };
  } catch (error) {
    console.error('音频处理失败:', error);
    throw error;
  }
};

export default {
  analyzeEmotion,
  generateScript,
  processAudio,
};
