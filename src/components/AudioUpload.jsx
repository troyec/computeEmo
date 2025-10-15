import { useState } from 'react';
import AudioEditor from './AudioEditor';

const AudioUpload = ({ onAudioReady }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [audioURL, setAudioURL] = useState(null);
  const [error, setError] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [trimmedFile, setTrimmedFile] = useState(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (file) {
      // 验证文件类型
      const validTypes = [
        'audio/wav',
        'audio/mp3',
        'audio/mpeg',
        'audio/ogg',
        'audio/webm',
        'audio/m4a',
      ];
      if (
        !validTypes.includes(file.type) &&
        !file.name.match(/\.(wav|mp3|ogg|webm|m4a)$/i)
      ) {
        setError('请上传有效的音频文件 (WAV, MP3, OGG, WEBM, M4A)');
        return;
      }

      // 验证文件大小 (限制为 50MB)
      const maxSize = 50 * 1024 * 1024; // 50MB
      if (file.size > maxSize) {
        setError('文件大小不能超过 50MB');
        return;
      }

      setError(null);
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setAudioURL(url);

      // 通知父组件音频已准备好
      if (onAudioReady) {
        onAudioReady(file);
      }
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setAudioURL(null);
    setError(null);
    setTrimmedFile(null);
    if (onAudioReady) {
      onAudioReady(null);
    }
    // 重置文件输入
    const fileInput = document.getElementById('audio-file-input');
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const handleOpenEditor = () => {
    setShowEditor(true);
  };

  const handleCloseEditor = () => {
    setShowEditor(false);
  };

  const handleTrimComplete = async (trimData) => {
    console.log('Trim completed:', trimData);

    try {
      // 使用Web Audio API实际剪切音频
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const arrayBuffer = await audioFileToArrayBuffer(selectedFile);
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

      // 剪切音频
      const trimmedBuffer = trimAudioBuffer(audioBuffer, trimData.start, trimData.end);

      // 转换为Blob
      const trimmedBlob = await audioBufferToWavBlob(trimmedBuffer);
      const trimmedUrl = URL.createObjectURL(trimmedBlob);

      setTrimmedFile({
        ...trimData,
        blob: trimmedBlob,
        url: trimmedUrl,
        name: `trimmed_${selectedFile.name}`
      });

      setShowEditor(false);

      // 显示成功消息
      alert(`音频已剪切: ${trimData.duration.toFixed(2)}秒`);

    } catch (error) {
      console.error('音频剪切失败:', error);
      alert('音频剪切失败，请重试');
    }
  };

  // 辅助函数：File转ArrayBuffer
  const audioFileToArrayBuffer = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  };

  // 辅助函数：剪切AudioBuffer
  const trimAudioBuffer = (audioBuffer, startTime, endTime) => {
    const sampleRate = audioBuffer.sampleRate;
    const startOffset = Math.floor(startTime * sampleRate);
    const endOffset = Math.floor(endTime * sampleRate);
    const frameCount = endOffset - startOffset;

    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const trimmedBuffer = audioContext.createBuffer(
      audioBuffer.numberOfChannels,
      frameCount,
      sampleRate
    );

    for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
      const channelData = audioBuffer.getChannelData(channel);
      const trimmedData = trimmedBuffer.getChannelData(channel);

      for (let i = 0; i < frameCount; i++) {
        trimmedData[i] = channelData[startOffset + i];
      }
    }

    return trimmedBuffer;
  };

  // 辅助函数：AudioBuffer转WAV Blob
  const audioBufferToWavBlob = (audioBuffer) => {
    const numChannels = audioBuffer.numberOfChannels;
    const sampleRate = audioBuffer.sampleRate;
    const length = audioBuffer.length;
    const bytesPerSample = 2;
    const blockAlign = numChannels * bytesPerSample;
    const byteRate = sampleRate * blockAlign;
    const dataSize = length * blockAlign;

    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    // WAV文件头
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bytesPerSample * 8, true);
    writeString(view, 36, 'data');
    view.setUint32(40, dataSize, true);

    // 音频数据
    let offset = 44;
    for (let i = 0; i < length; i++) {
      for (let channel = 0; channel < numChannels; channel++) {
        const sample = Math.max(-1, Math.min(1, audioBuffer.getChannelData(channel)[i]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
        offset += 2;
      }
    }

    return new Blob([buffer], { type: 'audio/wav' });
  };

  const writeString = (view, offset, string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  return (
    <div className="control-section">
      <h3>📁 上传音频文件</h3>

      {error && <div className="error-message">{error}</div>}

      {!selectedFile ? (
        <div className="file-input-wrapper">
          <input
            type="file"
            id="audio-file-input"
            accept="audio/*"
            onChange={handleFileChange}
          />
          <label htmlFor="audio-file-input" className="file-input-label">
            <span className="icon">📤</span>
            选择音频文件
          </label>
        </div>
      ) : (
        <div>
          <div className="file-name">
            <strong>已选择:</strong> {selectedFile.name}
            <br />
            <small>
              大小: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
            </small>
          </div>

          <div className="button-group" style={{ marginTop: '15px' }}>
            <button className="btn btn-primary" onClick={handleOpenEditor}>
              <span className="icon">✂️</span>
              编辑音频
            </button>
            <button className="btn btn-secondary" onClick={clearFile}>
              <span className="icon">🗑️</span>
              清除文件
            </button>
          </div>
        </div>
      )}

      {audioURL && (
        <div className="audio-player">
          <audio controls src={audioURL}>
            您的浏览器不支持音频播放
          </audio>
        </div>
      )}

      {trimmedFile && (
        <div className="success-message" style={{ marginTop: '15px' }}>
          音频已成功剪切！剪切时长: {trimmedFile.duration.toFixed(2)} 秒
        </div>
      )}

      {trimmedFile && (
        <div className="audio-player" style={{ marginTop: '15px' }}>
          <audio controls src={trimmedFile.url}>
            您的浏览器不支持音频播放
          </audio>
        </div>
      )}

      {showEditor && selectedFile && (
        <AudioEditor
          audioFile={selectedFile}
          onClose={handleCloseEditor}
          onTrimComplete={handleTrimComplete}
        />
      )}
    </div>
  );
};

export default AudioUpload;
