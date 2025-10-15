import { useState, useRef, useEffect } from 'react';

const AudioEditor = ({ onClose, audioFile, onTrimComplete }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [volume, setVolume] = useState(1);
  const [selectionStart, setSelectionStart] = useState(null);
  const [selectionEnd, setSelectionEnd] = useState(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [waveformData, setWaveformData] = useState([]);

  const audioRef = useRef(null);
  const canvasRef = useRef(null);
  const waveformRef = useRef(null);
  const audioContextRef = useRef(null);

  // 格式化时间显示
  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // 生成波形数据
  const generateWaveform = async (audioBuffer) => {
    const rawData = audioBuffer.getChannelData(0);
    const samples = 1000; // 显示1000个采样点
    const blockSize = Math.floor(rawData.length / samples);
    const filteredData = [];

    for (let i = 0; i < samples; i++) {
      let blockStart = blockSize * i;
      let sum = 0;
      for (let j = 0; j < blockSize; j++) {
        sum += Math.abs(rawData[blockStart + j]);
      }
      filteredData.push(sum / blockSize);
    }

    const multiplier = Math.pow(Math.max(...filteredData), -1);
    return filteredData.map((n) => n * multiplier);
  };

  // 初始化音频
  useEffect(() => {
    if (audioFile) {
      const url = URL.createObjectURL(audioFile);
      audioRef.current.src = url;

      // 解码音频数据生成波形
      const fileReader = new FileReader();
      fileReader.onload = async (e) => {
        try {
          audioContextRef.current = new (window.AudioContext ||
            window.webkitAudioContext)();
          const audioBuffer = await audioContextRef.current.decodeAudioData(
            e.target.result
          );
          const waveform = await generateWaveform(audioBuffer);
          setWaveformData(waveform);
        } catch (error) {
          console.error('Error generating waveform:', error);
        }
      };
      fileReader.readAsArrayBuffer(audioFile);

      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [audioFile]);

  // 绘制波形
  const drawWaveform = () => {
    const canvas = canvasRef.current;
    if (!canvas || !waveformData.length) return;

    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;

    ctx.clearRect(0, 0, width, height);

    const barWidth = width / waveformData.length;
    const centerY = height / 2;

    // 绘制波形
    waveformData.forEach((point, index) => {
      const barHeight = point * (height * 0.8);
      const x = index * barWidth;

      ctx.fillStyle = '#B8C5FF';
      ctx.fillRect(x, centerY - barHeight / 2, barWidth * 0.8, barHeight);
    });

    // 绘制选择区域
    if (selectionStart !== null && selectionEnd !== null) {
      const startX = (selectionStart / duration) * width;
      const endX = (selectionEnd / duration) * width;

      ctx.fillStyle = 'rgba(99, 102, 241, 0.3)';
      ctx.fillRect(startX, 0, endX - startX, height);

      // 绘制选择区域边框
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 2;
      ctx.strokeRect(startX, 0, endX - startX, height);
    }

    // 绘制播放进度线
    if (duration > 0) {
      const progressX = (currentTime / duration) * width;
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(progressX, 0);
      ctx.lineTo(progressX, height);
      ctx.stroke();
    }
  };

  useEffect(() => {
    drawWaveform();
  }, [waveformData, currentTime, duration, selectionStart, selectionEnd]);

  // 音频事件处理
  const handleLoadedMetadata = () => {
    setDuration(audioRef.current.duration);
  };

  const handleTimeUpdate = () => {
    setCurrentTime(audioRef.current.currentTime);
  };

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  // 播放控制
  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
  };

  const skipBackward = () => {
    audioRef.current.currentTime = Math.max(
      0,
      audioRef.current.currentTime - 10
    );
  };

  const skipForward = () => {
    audioRef.current.currentTime = Math.min(
      duration,
      audioRef.current.currentTime + 10
    );
  };

  // 波形点击处理
  const handleWaveformClick = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const clickTime = (x / canvas.width) * duration;

    if (!isSelecting) {
      audioRef.current.currentTime = clickTime;
    }
  };

  // 选择区域处理
  const handleWaveformMouseDown = (event) => {
    if (isSelecting) {
      setIsDragging(true);
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const time = (x / canvas.width) * duration;
      setSelectionStart(time);
      setSelectionEnd(time);
    }
  };

  const handleWaveformMouseMove = (event) => {
    if (isDragging && isSelecting) {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const time = (x / canvas.width) * duration;
      setSelectionEnd(time);
    }
  };

  const handleWaveformMouseUp = () => {
    setIsDragging(false);
  };

  // 音量和速度控制
  const handleVolumeChange = (event) => {
    const newVolume = parseFloat(event.target.value);
    setVolume(newVolume);
    audioRef.current.volume = newVolume;
  };

  const handlePlaybackRateChange = (rate) => {
    setPlaybackRate(rate);
    audioRef.current.playbackRate = rate;
  };

  // 剪切音频
  const handleTrim = () => {
    if (selectionStart !== null && selectionEnd !== null) {
      const start = Math.min(selectionStart, selectionEnd);
      const end = Math.max(selectionStart, selectionEnd);

      if (onTrimComplete) {
        onTrimComplete({
          start,
          end,
          duration: end - start,
          originalDuration: duration,
        });
      }
    }
  };

  // 取消选择
  const handleCancel = () => {
    setSelectionStart(null);
    setSelectionEnd(null);
    setIsSelecting(false);
  };

  return (
    <div className="audio-editor-modal">
      <div className="audio-editor-content">
        <div className="audio-editor-header">
          <div className="header-left">
            <span className="audio-icon">🎵</span>
            <span className="header-title">
              Upload audio or use the microphone
            </span>
          </div>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="waveform-container">
          <canvas
            ref={canvasRef}
            width={800}
            height={120}
            className="waveform-canvas"
            onClick={handleWaveformClick}
            onMouseDown={handleWaveformMouseDown}
            onMouseMove={handleWaveformMouseMove}
            onMouseUp={handleWaveformMouseUp}
            onMouseLeave={handleWaveformMouseUp}
          />
          {/* {isSelecting && (
            <div className="selection-hint">拖拽波形图选择要剪切的区域</div>
          )} */}
        </div>

        <div className="time-display">
          <span className="current-time">{formatTime(currentTime)}</span>
          {selectionStart !== null && selectionEnd !== null && (
            <span className="selection-time">
              {formatTime(Math.abs(selectionEnd - selectionStart))}
            </span>
          )}
          <span className="total-time">{formatTime(duration)}</span>
        </div>

        <div className="audio-controls-row">
          <div className="volume-control">
            <span className="volume-icon">🔊</span>
          </div>

          <div className="playback-rate">
            <button
              className={`rate-button ${playbackRate === 1 ? 'active' : ''}`}
              onClick={() => handlePlaybackRateChange(1)}
            >
              1×
            </button>
          </div>

          <div className="playback-controls">
            <button className="control-button" onClick={skipBackward}>
              ⏪
            </button>
            <button className="control-button play-button" onClick={togglePlay}>
              {isPlaying ? '⏸️' : '▶️'}
            </button>
            <button className="control-button" onClick={skipForward}>
              ⏩
            </button>
          </div>

          <div className="action-buttons">
            <button className="undo-button">↶</button>
            <button
              className={`trim-button ${isSelecting ? 'active' : ''}`}
              onClick={() => setIsSelecting(!isSelecting)}
            >
              ✂️
            </button>
          </div>
        </div>

        {selectionStart !== null && selectionEnd !== null && (
          <div className="trim-controls">
            <button className="btn btn-primary" onClick={handleTrim}>
              Trim
            </button>
            <button className="btn btn-secondary" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        )}

        <audio
          ref={audioRef}
          onLoadedMetadata={handleLoadedMetadata}
          onTimeUpdate={handleTimeUpdate}
          onPlay={handlePlay}
          onPause={handlePause}
          style={{ display: 'none' }}
        />
      </div>
    </div>
  );
};

export default AudioEditor;
