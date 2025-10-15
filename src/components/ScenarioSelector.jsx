const ScenarioSelector = ({ scenario, onScenarioChange }) => {
  const scenarios = [
    { value: 'marketing', label: '营销', icon: '📢', color: '#667eea' },
    { value: 'collection', label: '催收', icon: '💰', color: '#f093fb' },
  ];

  return (
    <div className="scenario-selector">
      <h3 className="scenario-title">🎯 应用场景</h3>
      <div className="scenario-options">
        {scenarios.map((item) => (
          <label
            key={item.value}
            className={`scenario-option ${scenario === item.value ? 'active' : ''}`}
            style={{
              '--active-color': item.color,
            }}
          >
            <input
              type="radio"
              name="scenario"
              value={item.value}
              checked={scenario === item.value}
              onChange={(e) => onScenarioChange(e.target.value)}
            />
            <div className="scenario-content">
              <span className="scenario-icon">{item.icon}</span>
              <span className="scenario-label">{item.label}</span>
            </div>
            <div className="scenario-check">✓</div>
          </label>
        ))}
      </div>
    </div>
  );
};

export default ScenarioSelector;
