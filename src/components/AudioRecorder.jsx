import { useState, useRef } from 'react';

const AudioRecorder = ({ onAudioReady }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioURL, setAudioURL] = useState(null);
  const [error, setError] = useState(null);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  const startRecording = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);

        // 通知父组件音频已准备好
        if (onAudioReady) {
          onAudioReady(audioBlob);
        }

        // 停止所有音频轨道
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // 开始计时
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error('录音失败:', err);
      setError('无法访问麦克风，请检查权限设置');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const clearRecording = () => {
    setAudioURL(null);
    setRecordingTime(0);
    if (onAudioReady) {
      onAudioReady(null);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="control-section">
      <h3>🎙️ 录制语音</h3>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="button-group">
        {!isRecording && !audioURL && (
          <button
            className="btn btn-primary"
            onClick={startRecording}
          >
            <span className="icon">🎙️</span>
            开始录音
          </button>
        )}

        {isRecording && (
          <button
            className="btn btn-danger"
            onClick={stopRecording}
          >
            <span className="icon">⏹️</span>
            停止录音
          </button>
        )}

        {audioURL && (
          <button
            className="btn btn-secondary"
            onClick={clearRecording}
          >
            <span className="icon">🗑️</span>
            清除录音
          </button>
        )}
      </div>

      {isRecording && (
        <div className="recording-indicator">
          <div className="recording-dot"></div>
          <span className="recording-time">录音中... {formatTime(recordingTime)}</span>
        </div>
      )}

      {audioURL && (
        <div className="audio-player">
          <audio controls src={audioURL}>
            您的浏览器不支持音频播放
          </audio>
        </div>
      )}
    </div>
  );
};

export default AudioRecorder;
