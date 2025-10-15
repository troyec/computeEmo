import { useState } from 'react';
import AudioRecorder from './components/AudioRecorder';
import AudioUpload from './components/AudioUpload';
import EmotionDisplay from './components/EmotionDisplay';
import ScriptDisplay from './components/ScriptDisplay';
import ScenarioSelector from './components/ScenarioSelector';
import { processAudio } from './services/api';
import './styles/App.css';

function App() {
  const [audioFile, setAudioFile] = useState(null);
  const [emotions, setEmotions] = useState(null);
  const [script, setScript] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [scenario, setScenario] = useState('marketing'); // 默认营销场景

  // 处理录音准备就绪
  const handleRecordedAudio = (blob) => {
    if (blob) {
      setAudioFile(blob);
      // 清除之前的结果
      setEmotions(null);
      setScript(null);
      setError(null);
      setSuccess(false);
    } else {
      setAudioFile(null);
    }
  };

  // 处理上传的音频文件
  const handleUploadedAudio = (file) => {
    if (file) {
      setAudioFile(file);
      // 清除之前的结果
      setEmotions(null);
      setScript(null);
      setError(null);
      setSuccess(false);
    } else {
      setAudioFile(null);
    }
  };

  // 处理音频分析
  const handleAnalyze = async () => {
    if (!audioFile) {
      setError('请先录制或上传音频文件');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // 调用API处理音频（传入场景参数）
      const result = await processAudio(audioFile, scenario);

      // 设置结果
      setEmotions(result.emotions);
      setScript(result.script);
      setSuccess(true);

      // 3秒后隐藏成功消息
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('处理失败:', err);
      setError(err.message || '处理失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 重置所有状态
  const handleReset = () => {
    setAudioFile(null);
    setEmotions(null);
    setScript(null);
    setError(null);
    setSuccess(false);
  };

  return (
    <div className="app">
      {/* 页面头部 */}
      <header className="header">
        <h1>🎤 语音情绪分析与话术生成</h1>
        <p>录制或上传语音，智能分析情感并生成专业话术</p>
      </header>

      {/* 第一行：音频输入 */}
      <div className="card card-full">
        <h2>🎵 音频输入</h2>

        {/* 场景选择 */}
        <ScenarioSelector scenario={scenario} onScenarioChange={setScenario} />

        <div className="audio-controls-wrapper">
          <div className="audio-controls">
            <AudioRecorder onAudioReady={handleRecordedAudio} />

            <div className="divider">
              <span>或</span>
            </div>

            <AudioUpload onAudioReady={handleUploadedAudio} />
          </div>
        </div>
      </div>

      {/* 处理按钮区域 */}
      <div className="process-section">
        {error && (
          <div
            className="error-message"
            style={{
              marginBottom: '20px',
              maxWidth: '600px',
              margin: '0 auto 20px',
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            className="success-message"
            style={{
              marginBottom: '20px',
              maxWidth: '600px',
              margin: '0 auto 20px',
            }}
          >
            分析完成！已生成话术
          </div>
        )}

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <div className="loading-text">
              正在分析音频并生成话术，请稍候...
            </div>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            <button
              className="btn-process"
              onClick={handleAnalyze}
              disabled={!audioFile || loading}
            >
              <span className="icon">🚀</span>
              开始分析并生成话术
            </button>

            {(emotions || script) && (
              <button
                className="btn btn-secondary"
                onClick={handleReset}
                style={{ padding: '18px 32px', fontSize: '1.1rem' }}
              >
                <span className="icon">🔄</span>
                重新开始
              </button>
            )}
          </div>
        )}
      </div>

      {/* 第二行：情感分析结果 + 话术展示 */}
      <div className="results-content">
        {/* 左侧：情感分析结果 */}
        <EmotionDisplay emotions={emotions} />

        {/* 右侧：话术展示 */}
        <ScriptDisplay script={script} scenario={scenario} />
      </div>

      {/* 页面底部说明 */}
      <div
        style={{
          textAlign: 'center',
          color: 'white',
          opacity: 0.8,
          marginTop: '40px',
          fontSize: '0.9rem',
        }}
      >
        <p>💡 提示：支持 WAV, MP3, OGG, WEBM, M4A 等音频格式</p>
        <p style={{ marginTop: '5px' }}>🔒 您的音频数据安全处理，不会被保存</p>
      </div>
    </div>
  );
}

export default App;
