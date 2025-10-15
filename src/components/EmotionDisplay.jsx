const EmotionDisplay = ({ emotions }) => {
  // 情感中文映射
  const emotionLabels = {
    happy: '开心',
    sad: '悲伤',
    angry: '愤怒',
    neutral: '中性',
    surprised: '惊讶',
    fearful: '恐惧',
    disgusted: '厌恶',
  };

  // 情感图标映射
  const emotionIcons = {
    happy: '😊',
    sad: '😢',
    angry: '😠',
    neutral: '😐',
    surprised: '😲',
    fearful: '😨',
    disgusted: '🤢',
  };

  // 情感颜色映射
  const emotionColors = {
    happy: '#FFD93D',
    sad: '#6C9BCF',
    angry: '#E74C3C',
    neutral: '#95A5A6',
    surprised: '#F39C12',
    fearful: '#9B59B6',
    disgusted: '#1ABC9C',
  };

  if (!emotions || Object.keys(emotions).length === 0) {
    return (
      <div className="card">
        <h2>📊 基础情感分析</h2>
        <div className="script-output empty">暂无情感分析数据</div>
      </div>
    );
  }

  // 按概率排序
  const sortedEmotions = Object.entries(emotions).sort(([, a], [, b]) => b - a);

  // 获取主要情感
  const [mainEmotion] = sortedEmotions[0];

  return (
    <div className="card">
      <h2>📊 情感分析结果</h2>

      <div
        style={{
          textAlign: 'center',
          padding: '20px',
          marginBottom: '20px',
          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
          borderRadius: '15px',
        }}
      >
        <div style={{ fontSize: '4rem', marginBottom: '10px' }}>
          {emotionIcons[mainEmotion] || '😐'}
        </div>
        <div style={{ fontSize: '1.3rem', fontWeight: '700', color: '#333' }}>
          主要情感: {emotionLabels[mainEmotion] || mainEmotion}
        </div>
        <div
          style={{
            fontSize: '1.8rem',
            fontWeight: '700',
            color: '#667eea',
            marginTop: '5px',
          }}
        >
          {(emotions[mainEmotion] * 100).toFixed(1)}%
        </div>
      </div>

      <div className="emotion-results">
        {sortedEmotions.map(([emotion, probability]) => (
          <div key={emotion} className="emotion-item">
            <div className="emotion-header">
              <span className="emotion-label">
                {emotionIcons[emotion]} {emotionLabels[emotion] || emotion}
              </span>
              <span className="emotion-value">
                {(probability * 100).toFixed(1)}%
              </span>
            </div>
            <div className="emotion-bar">
              <div
                className="emotion-fill"
                style={{
                  width: `${probability * 100}%`,
                  background: emotionColors[emotion] || '#667eea',
                }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmotionDisplay;
