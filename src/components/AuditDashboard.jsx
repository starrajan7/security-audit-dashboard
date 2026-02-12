import { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import './AuditDashboard.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

function AuditDashboard() {
  const [auditData, setAuditData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAuditData();
  }, []);

  const fetchAuditData = async () => {
    console.log("fetchAuditData");
    try {
      setLoading(true);
      setError(null);
      
      // First check if server is running
      try {
        const healthCheck = await fetch('http://localhost:3001/api/health');
        if (!healthCheck.ok) {
          throw new Error('Server is not responding properly');
        }
      } catch {
        throw new Error('Backend server is not running. Please start it with: npm run server');
      }

      const response = await fetch('http://localhost:3001/api/process-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Server error: ${response.status}`);
      }

      const result = await response.json();
      console.log({result})
      setAuditData(result.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching audit data:', err);
      if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        setError('Cannot connect to backend server. Make sure the server is running on port 3001. Run: npm run server');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Processing PDF and extracting audit data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Error Loading Data</h2>
        <p>{error}</p>
        <button onClick={fetchAuditData} className="retry-button">
          Retry
        </button>
      </div>
    );
  }

  if (!auditData) {
    return <div>No data available</div>;
  }

  // Process skills data to ensure proper format for charts
  const rawSkillsData = auditData.skillsData || [];
  const skillsChartData = rawSkillsData
    .map(item => {
      const percentage = typeof item.percentage === 'number' 
        ? item.percentage 
        : parseFloat(item.percentage) || 0;
      const score = typeof item.score === 'number' 
        ? item.score 
        : parseFloat(item.score) || 0;
      
      return {
        ...item,
        percentage: Math.max(0, percentage), // Ensure non-negative
        score: Math.max(0, score),
        category: item.category || 'Unknown'
      };
    })
    .filter(item => item.percentage > 0 || item.score > 0); // Show items with either percentage or score > 0
  
  // Show charts if we have any skills data, even if filtered
  const hasSkillsData = rawSkillsData.length > 0;

  return (
    <div className="audit-dashboard">
      <header className="dashboard-header">
        <h1>Security Audit Dashboard</h1>
        <button onClick={fetchAuditData} className="refresh-button">
          Refresh Data
        </button>
      </header>

      {/* Summary Section */}
      <section className="dashboard-section">
        <h2>Executive Summary</h2>
        <div className="summary-card">
          <p>{auditData.summary || 'No summary available'}</p>
        </div>
      </section>

      {/* Key Findings */}
      {auditData.keyFindings && auditData.keyFindings.length > 0 && (
        <section className="dashboard-section">
          <h2>Key Findings</h2>
          <div className="findings-grid">
            {auditData.keyFindings.map((finding, index) => (
              <div key={index} className="finding-card">
                <span className="finding-number">{index + 1}</span>
                <p>{finding}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills Assessment Charts */}
      {hasSkillsData && (
        <section className="dashboard-section">
          <h2>Skills Assessment</h2>
          <div className="charts-container">
            <div className="chart-wrapper">
              <h3>Skills by Category</h3>
              {skillsChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={skillsChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="score" fill="#0088FE" name="Score" />
                    <Bar dataKey="percentage" fill="#00C49F" name="Percentage" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#999' }}>
                  No valid skills data available for bar chart
                </div>
              )}
            </div>

            <div className="chart-wrapper">
              <h3>Skills Distribution</h3>
              {(() => {
                // Use percentage if available, otherwise use score
                const pieData = skillsChartData
                  .map(item => ({
                    ...item,
                    value: item.percentage > 0 ? item.percentage : (item.score > 0 ? item.score : 0)
                  }))
                  .filter(item => item.value > 0);
                
                return pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={false}
                        outerRadius={100}
                        innerRadius={50}
                        fill="#8884d8"
                        dataKey="value"
                        nameKey="category"
                        paddingAngle={2}
                        startAngle={90}
                        endAngle={-270}
                      >
                        {pieData.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={COLORS[index % COLORS.length]}
                            stroke="#ffffff"
                            strokeWidth={2}
                          />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value, name, props) => {
                          if (!value || value === 0) return '';
                          const label = props.payload?.percentage > 0 ? '%' : 'points';
                          return [`${value.toFixed(1)}${label}`, props.payload?.category || 'Unknown'];
                        }}
                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc', borderRadius: '4px', padding: '8px' }}
                      />
                      <Legend 
                        verticalAlign="bottom"
                        height={36}
                        iconType="circle"
                        formatter={(value, entry) => {
                          return entry.payload?.category || entry.value || value;
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ padding: '2rem', textAlign: 'center', color: '#999' }}>
                    No skills data available for distribution chart
                    {skillsChartData.length > 0 && (
                      <div style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>
                        (Found {skillsChartData.length} items, but no valid percentage/score values)
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </section>
      )}

      {/* Metrics */}
      {auditData.metrics && Object.keys(auditData.metrics).length > 0 && (
        <section className="dashboard-section">
          <h2>Key Metrics</h2>
          <div className="metrics-grid">
            {Object.entries(auditData.metrics).map(([key, value]) => (
              <div key={key} className="metric-card">
                <h3>{key}</h3>
                <p className="metric-value">{value}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recommendations */}
      {auditData.recommendations && auditData.recommendations.length > 0 && (
        <section className="dashboard-section">
          <h2>Recommendations</h2>
          <div className="recommendations-list">
            {auditData.recommendations.map((rec, index) => (
              <div key={index} className="recommendation-card">
                <span className="recommendation-icon">💡</span>
                <p>{rec}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Risk Levels */}
      {auditData.riskLevels && auditData.riskLevels.length > 0 && (
        <section className="dashboard-section">
          <h2>Risk Levels</h2>
          <div className="risks-list">
            {auditData.riskLevels.map((risk, index) => (
              <div key={index} className="risk-card">
                <span className="risk-icon">⚠️</span>
                <p>{risk}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Fallback message if no structured data */}
      {!hasSkillsData && 
       (!auditData.keyFindings || auditData.keyFindings.length === 0) && 
       (!auditData.recommendations || auditData.recommendations.length === 0) && (
        <section className="dashboard-section">
          <div className="info-message">
            <p>⚠️ Limited data extracted. Please ensure OpenAI API key is configured in .env file for full analysis.</p>
          </div>
        </section>
      )}
    </div>
  );
}

export default AuditDashboard;

