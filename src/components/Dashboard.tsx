import React, { useMemo } from 'react';
import type { Evaluation } from '../data/mockDb';

interface DashboardProps {
  evaluations: Evaluation[];
  onNavigateToPage: (page: string, params?: any) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ evaluations, onNavigateToPage }) => {
  // Aggregate stats
  const stats = useMemo(() => {
    if (evaluations.length === 0) {
      return { total: 0, avgBleu: 0, avgFluency: 0, avgAdequacy: 0 };
    }
    const total = evaluations.length;
    const sumBleu = evaluations.reduce((acc, curr) => acc + curr.bleu, 0);
    const sumFluency = evaluations.reduce((acc, curr) => acc + curr.fluency, 0);
    const sumAdequacy = evaluations.reduce((acc, curr) => acc + curr.adequacy, 0);
    return {
      total,
      avgBleu: Math.round(sumBleu / total),
      avgFluency: Number((sumFluency / total).toFixed(1)),
      avgAdequacy: Number((sumAdequacy / total).toFixed(1))
    };
  }, [evaluations]);

  // Error tag frequencies
  const errorDistribution = useMemo(() => {
    const counts: Record<string, number> = { grammar: 0, omission: 0, 'word choice': 0, register: 0 };
    evaluations.forEach(ev => {
      ev.errors.forEach(err => {
        if (counts[err.tag] !== undefined) {
          counts[err.tag]++;
        }
      });
    });
    return counts;
  }, [evaluations]);

  // Line Chart coordinates for BLEU trend
  const lineChartData = useMemo(() => {
    const slice = [...evaluations].reverse().slice(-6); // last 6 evaluations
    if (slice.length === 0) return { path: '', points: [] };
    
    const width = 500;
    const height = 120;
    const padding = 15;
    
    const points = slice.map((ev, index) => {
      const x = padding + (index * (width - 2 * padding)) / Math.max(1, slice.length - 1);
      // Map BLEU 0-100 to y coordinate (height - padding to padding)
      const y = height - padding - (ev.bleu * (height - 2 * padding)) / 100;
      return { x, y, bleu: ev.bleu, id: ev.id, label: ev.languagePair.split(' ➔ ')[1] || 'MT' };
    });

    let path = '';
    if (points.length > 0) {
      path = `M ${points[0].x} ${points[0].y}`;
      for (let i = 1; i < points.length; i++) {
        path += ` L ${points[i].x} ${points[i].y}`;
      }
    }

    // Gradient fill path (extends to bottom)
    let fillPath = '';
    if (points.length > 0) {
      fillPath = `${path} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;
    }

    return { path, fillPath, points };
  }, [evaluations]);

  // Bar Chart data for Domain Distribution
  const barChartData = useMemo(() => {
    const counts: Record<string, number> = { Medical: 0, Legal: 0, Technical: 0, Marketing: 0, General: 0 };
    evaluations.forEach(ev => {
      if (counts[ev.domain] !== undefined) {
        counts[ev.domain]++;
      }
    });
    const maxVal = Math.max(1, ...Object.values(counts));
    return Object.entries(counts).map(([name, count]) => ({
      name,
      count,
      percentage: (count / maxVal) * 100
    }));
  }, [evaluations]);

  // Dynamic Insight Generator
  const latestInsight = useMemo(() => {
    // If we have Arabic errors, generate an Arabic alert
    const arabicEvals = evaluations.filter(e => e.languagePair.includes('Arabic'));
    const registerErrors = evaluations.flatMap(e => e.errors).filter(err => err.tag === 'register');
    
    if (arabicEvals.length > 0 && arabicEvals.some(e => e.bleu < 60)) {
      return {
        title: 'Arabic Quality Dip Detected',
        text: 'Arabic translations average BLEU is 57.5, dragging down the portal average. Major cause is register inconsistencies and text omissions.',
        query: 'Why are Arabic translations underperforming this month?',
        actionLabel: 'Analyze Arabic'
      };
    } else if (registerErrors.length > 0) {
      return {
        title: 'Formality Alignment Issue',
        text: 'Multiple translations have failed the register audit due to mixing formal documents with casual pronouns (e.g. German contracts).',
        query: 'What are the main register errors in evaluations?',
        actionLabel: 'Investigate Register'
      };
    } else {
      return {
        title: 'System Performance Stable',
        text: 'General quality indicators are within expected margins. DeepL remains the highest-performing engine across Legal and Technical domains.',
        query: 'Compare DeepL and Google Translate performance.',
        actionLabel: 'Compare Engines'
      };
    }
  }, [evaluations]);

  return (
    <div className="animate-fade-in">
      {/* Top Header bar */}
      <div className="top-header">
        <div className="page-title">
          <h1>Quality Analytics Dashboard</h1>
          <p>Qualingo Machine Translation Audit Hub</p>
        </div>
        <button onClick={() => onNavigateToPage('evaluate')} className="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          New Evaluation
        </button>
      </div>

      {/* KPI Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div className="card">
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Total Evaluations</div>
          <div style={{ fontSize: '32px', fontWeight: 800, marginTop: '8px', color: 'var(--primary)' }}>{stats.total}</div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Session and pre-seeded files</div>
        </div>

        <div className="card">
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Avg BLEU Score</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '8px' }}>
            <span style={{ fontSize: '32px', fontWeight: 800, color: stats.avgBleu >= 75 ? 'var(--success)' : stats.avgBleu >= 60 ? 'var(--warning)' : 'var(--danger)' }}>
              {stats.avgBleu}
            </span>
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>/ 100</span>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Target threshold is 75.0</div>
        </div>

        <div className="card">
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Avg Fluency Rating</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '8px' }}>
            <span style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>{stats.avgFluency}</span>
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>/ 10</span>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Flow and grammatical structure</div>
        </div>

        <div className="card">
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Avg Adequacy Rating</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '8px' }}>
            <span style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>{stats.avgAdequacy}</span>
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>/ 10</span>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Preservation of source meaning</div>
        </div>
      </div>

      {/* Main Grid: Charts & AI insights */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '32px' }}>
        
        {/* BLEU score trend line chart */}
        <div className="card">
          <h3 className="card-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--primary)' }}>
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
            </svg>
            BLEU Quality Trend (Last 6 Evaluations)
          </h3>
          <div style={{ width: '100%', height: '160px', marginTop: '16px', position: 'relative' }}>
            {lineChartData.points.length > 0 ? (
              <svg viewBox="0 0 500 120" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4"/>
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0"/>
                  </linearGradient>
                </defs>
                {/* Horizontal Guide Lines */}
                <line x1="0" y1="15" x2="500" y2="15" stroke="var(--border-color)" strokeWidth="0.5" strokeDasharray="4 4" />
                <line x1="0" y1="60" x2="500" y2="60" stroke="var(--border-color)" strokeWidth="0.5" strokeDasharray="4 4" />
                <line x1="0" y1="105" x2="500" y2="105" stroke="var(--border-color)" strokeWidth="0.5" strokeDasharray="4 4" />
                
                {/* Score Labels on Y axis */}
                <text x="5" y="12" fill="var(--text-muted)" fontSize="8">100 (Excellent)</text>
                <text x="5" y="58" fill="var(--text-muted)" fontSize="8">50</text>
                <text x="5" y="103" fill="var(--text-muted)" fontSize="8">0</text>

                {/* Fill Area under line */}
                {lineChartData.fillPath && <path d={lineChartData.fillPath} fill="url(#chartGrad)" />}
                {/* Score line */}
                {lineChartData.path && <path d={lineChartData.path} fill="none" stroke="var(--primary)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />}
                
                {/* Scatter Plot Circles */}
                {lineChartData.points.map((pt) => (
                  <g key={pt.id} style={{ cursor: 'pointer' }} onClick={() => onNavigateToPage('evaluate', { evalId: pt.id })}>
                    <circle cx={pt.x} cy={pt.y} r="5" fill="var(--bg-secondary)" stroke="var(--primary)" strokeWidth="3" />
                    <text x={pt.x} y={pt.y - 10} textAnchor="middle" fill="var(--text-primary)" fontSize="9" fontWeight="700">
                      {pt.bleu}
                    </text>
                    <text x={pt.x} y="117" textAnchor="middle" fill="var(--text-muted)" fontSize="8">
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                No evaluation data available.
              </div>
            )}
          </div>
        </div>

        {/* AI Insight Card */}
        <div className="card glow-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 className="card-title" style={{ color: 'var(--accent)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                <line x1="12" y1="22.08" x2="12" y2="12"></line>
              </svg>
              AI Agent Insight
            </h3>
            <h4 style={{ fontSize: '15px', fontWeight: 600, marginTop: '8px', marginBottom: '8px' }}>
              {latestInsight.title}
            </h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.5 }}>
              {latestInsight.text}
            </p>
          </div>
          <button
            onClick={() => onNavigateToPage('agent', { autoQuery: latestInsight.query })}
            className="btn btn-secondary"
            style={{ width: '100%', marginTop: '16px', border: '1px solid var(--accent-glow)', color: 'var(--accent)' }}
          >
            {latestInsight.actionLabel} ➔
          </button>
        </div>
      </div>

      {/* Grid: Domain counts & Error Types */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
        
        {/* Domain volume bar chart */}
        <div className="card">
          <h3 className="card-title">Domain Distribution</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '16px' }}>
            {barChartData.map(bar => (
              <div key={bar.name} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ width: '80px', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>{bar.name}</span>
                <div style={{ flex: 1, height: '10px', background: 'var(--bg-tertiary)', borderRadius: '5px', overflow: 'hidden' }}>
                  <div style={{ width: `${bar.percentage}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--accent))', borderRadius: '5px' }}></div>
                </div>
                <span style={{ width: '20px', fontSize: '12px', color: 'var(--text-primary)', textAlign: 'right', fontWeight: 600 }}>{bar.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Error Tag Breakdown */}
        <div className="card">
          <h3 className="card-title">Flagged Error Types</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
            
            <div style={{ padding: '16px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', borderLeft: '3px solid var(--danger)' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Grammar / Syntax</div>
              <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '4px', color: 'var(--text-primary)' }}>{errorDistribution['grammar']}</div>
            </div>

            <div style={{ padding: '16px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', borderLeft: '3px solid var(--accent)' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Omissions</div>
              <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '4px', color: 'var(--text-primary)' }}>{errorDistribution['omission']}</div>
            </div>

            <div style={{ padding: '16px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', borderLeft: '3px solid var(--primary)' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Word Choice</div>
              <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '4px', color: 'var(--text-primary)' }}>{errorDistribution['word choice']}</div>
            </div>

            <div style={{ padding: '16px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', borderLeft: '3px solid var(--warning)' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Register / Formality</div>
              <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '4px', color: 'var(--text-primary)' }}>{errorDistribution['register']}</div>
            </div>

          </div>
        </div>

      </div>

      {/* Recent Evaluations Table */}
      <div className="card">
        <h3 className="card-title">Recent Evaluations</h3>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Language Pair</th>
                <th>Domain</th>
                <th>MT Engine</th>
                <th>BLEU Score</th>
                <th>Errors</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {evaluations.slice(0, 5).map((ev) => (
                <tr key={ev.id}>
                  <td style={{ fontWeight: 600 }}>{ev.languagePair}</td>
                  <td>
                    <span className={`badge badge-${ev.domain === 'Medical' ? 'red' : ev.domain === 'Legal' ? 'yellow' : ev.domain === 'Technical' ? 'blue' : 'green'}`}>
                      {ev.domain}
                    </span>
                  </td>
                  <td>{ev.engine}</td>
                  <td>
                    <span style={{ fontWeight: 700, color: ev.bleu >= 75 ? 'var(--success)' : ev.bleu >= 60 ? 'var(--warning)' : 'var(--danger)' }}>
                      {ev.bleu}
                    </span>
                  </td>
                  <td>
                    {ev.errors.length > 0 ? (
                      <span className="badge badge-red">{ev.errors.length} Flags</span>
                    ) : (
                      <span className="badge badge-green">Passed</span>
                    )}
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                    {new Date(ev.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <button
                      onClick={() => onNavigateToPage('evaluate', { evalId: ev.id })}
                      className="btn btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      View Report
                    </button>
                  </td>
                </tr>
              ))}
              {evaluations.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                    No evaluations loaded. Paste text in the "Evaluate" tab to begin.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
