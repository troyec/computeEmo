import { useState } from 'react';

const ScriptDisplay = ({ script, scenario = 'marketing' }) => {
  const [copied, setCopied] = useState(false);

  const scenarioInfo = {
    marketing: { name: '营销话术', icon: '📢', color: '#667eea' },
    collection: { name: '催收话术', icon: '💰', color: '#f093fb' }
  };

  const current = scenarioInfo[scenario] || scenarioInfo.marketing;

  const handleCopy = () => {
    if (script) {
      navigator.clipboard.writeText(script).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }).catch(err => {
        console.error('复制失败:', err);
      });
    }
  };

  return (
    <div className="card">
      <h2>
        <span style={{ color: current.color }}>{current.icon}</span> {current.name}
      </h2>

      {script ? (
        <>
          <div className="script-output">
            {script}
          </div>

          <div style={{ marginTop: '20px', textAlign: 'right' }}>
            <button
              className={copied ? 'btn btn-secondary' : 'btn btn-primary'}
              onClick={handleCopy}
            >
              <span className="icon">{copied ? '✓' : '📋'}</span>
              {copied ? '已复制' : '复制话术'}
            </button>
          </div>
        </>
      ) : (
        <div className="script-output empty">
          暂无生成的话术，请先上传或录制语音并进行分析
        </div>
      )}
    </div>
  );
};

export default ScriptDisplay;
