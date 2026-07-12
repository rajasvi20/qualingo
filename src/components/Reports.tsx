import React, { useState } from 'react';
import { MockDb } from '../data/mockDb';

export const Reports: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<{
    title: string;
    summary: string;
    findings: string;
    recommendations: string;
  } | null>(null);

  // Scheduling State
  const [scheduleEnabled, setScheduleEnabled] = useState(() => {
    return localStorage.getItem('qualingo_report_schedule_enabled') === 'true';
  });
  const [scheduleEmails, setScheduleEmails] = useState(() => {
    return localStorage.getItem('qualingo_report_schedule_emails') || 'manager@example.com, director@example.com';
  });
  const [emailStatus, setEmailStatus] = useState(false);

  const handleGenerateReport = async () => {
    setLoading(true);
    setReportData(null);
    try {
      const data = await MockDb.generateReport();
      setReportData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('qualingo_report_schedule_enabled', String(scheduleEnabled));
    localStorage.setItem('qualingo_report_schedule_emails', scheduleEmails);
    alert('Weekly report delivery settings updated successfully! Deliveries scheduled for every Monday at 9:00 AM.');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleEmailReport = () => {
    setEmailStatus(true);
    setTimeout(() => {
      setEmailStatus(false);
      alert(`Report successfully emailed to: ${scheduleEmails}`);
    }, 1200);
  };

  // Convert report sub-markdown headings to React components
  const renderReportContent = (markdownText: string) => {
    return markdownText.split('\n').map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('### ')) {
        return <h3 key={idx} style={{ fontSize: '15px', fontWeight: 700, marginTop: '20px', marginBottom: '8px', color: 'var(--text-primary)' }}>{trimmed.slice(4)}</h3>;
      }
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const text = trimmed.slice(2);
        // Replace **text** with bold tags
        const parts = text.split('**');
        const content = parts.map((part, i) => (i % 2 === 1 ? <strong key={i} style={{ color: 'var(--text-primary)' }}>{part}</strong> : part));
        return <li key={idx} style={{ marginLeft: '16px', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>{content}</li>;
      }
      return <p key={idx} style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '8px' }}>{line}</p>;
    });
  };

  return (
    <div className="animate-fade-in">
      <div className="top-header no-print">
        <div className="page-title">
          <h1>Quality Reports Engine</h1>
          <p>Compile analytical quality reviews and schedule weekly automated distributions</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '24px', alignItems: 'start' }}>
        
        {/* Report Display Container */}
        <div>
          {/* Action Trigger Card */}
          {!reportData && !loading && (
            <div className="card no-print" style={{ padding: '40px', textAlign: 'center', borderStyle: 'dashed' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="1.5" style={{ marginBottom: '16px' }}>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>Compile Corporate Quality Audit</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', maxWidth: '400px', margin: '0 auto 20px auto', lineHeight: 1.5 }}>
                Aggregates metrics from your evaluation logs to compile Executive Summaries, findings by language, and recommendations for PM files.
              </p>
              <button onClick={handleGenerateReport} className="btn btn-primary">
                Generate Analytics Report
              </button>
            </div>
          )}

          {loading && (
            <div className="card no-print" style={{ padding: '60px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="3" style={{ animation: 'spin 1s linear infinite', marginBottom: '16px' }}>
                <circle cx="12" cy="12" r="10" stroke="var(--border-color)" />
                <path d="M12 2a10 10 0 0 1 10 10" />
              </svg>
              <div style={{ fontWeight: 600, fontSize: '15px' }}>Compiling translation database stats...</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '4px' }}>Drafting Executive Summary...</div>
            </div>
          )}

          {/* Compiled Report Card */}
          {reportData && !loading && (
            <div className="card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '28px', padding: '40px' }}>
              
              {/* Report Actions Banner */}
              <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-tertiary)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '13px', fontWeight: 600 }}>Report is ready for distribution</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={handlePrint} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }}>
                    Print/Download PDF
                  </button>
                  <button onClick={handleEmailReport} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '12px' }} disabled={emailStatus}>
                    {emailStatus ? 'Sending...' : 'Email to Team'}
                  </button>
                </div>
              </div>

              {/* Document Layout */}
              <div className="report-print-target">
                {/* Header */}
                <div style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '16px', marginBottom: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Qualingo Machine Translation Quality Report</h2>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Qualingo</span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                    Generated: {new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}
                  </div>
                </div>

                {/* Summary */}
                <div style={{ marginBottom: '24px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, borderBottom: '1px solid var(--border-color)', paddingBottom: '6px', marginBottom: '10px', color: 'var(--primary)' }}>
                    Executive Summary
                  </h3>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {reportData.summary}
                  </p>
                </div>

                {/* Findings */}
                <div style={{ marginBottom: '24px' }} className="print-page-break">
                  <h3 style={{ fontSize: '15px', fontWeight: 700, borderBottom: '1px solid var(--border-color)', paddingBottom: '6px', marginBottom: '10px', color: 'var(--primary)' }}>
                    Audit Findings & Language breakdown
                  </h3>
                  <div>
                    {renderReportContent(reportData.findings)}
                  </div>
                </div>

                {/* Recommendations */}
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, borderBottom: '1px solid var(--border-color)', paddingBottom: '6px', marginBottom: '10px', color: 'var(--primary)' }}>
                    Actionable QA Interventions
                  </h3>
                  <div>
                    {renderReportContent(reportData.recommendations)}
                  </div>
                </div>

                {/* Sign off */}
                <div style={{ marginTop: '40px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)' }}>
                  <span>Audited via Qualingo Automated QA Engine</span>
                  <span>Signature: Sarah Jenkins (Language Manager)</span>
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Scheduler Card */}
        <div className="card no-print">
          <h3 className="card-title">Weekly Distribution Schedule</h3>
          <form onSubmit={handleSaveSchedule}>
            
            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <input
                type="checkbox"
                id="enableSchedule"
                checked={scheduleEnabled}
                onChange={(e) => setScheduleEnabled(e.target.checked)}
                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
              />
              <label htmlFor="enableSchedule" style={{ fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                Enable Automatic Delivery
              </label>
            </div>

            <div className="form-group">
              <label className="form-label">Recipient List (Comma separated)</label>
              <input
                type="text"
                className="form-input"
                value={scheduleEmails}
                onChange={(e) => setScheduleEmails(e.target.value)}
                placeholder="manager@example.com, director@example.com"
                disabled={!scheduleEnabled}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Delivery Interval</label>
              <select className="form-select" disabled={!scheduleEnabled} defaultValue="weekly">
                <option value="weekly">Every Monday morning (9:00 AM)</option>
                <option value="biweekly">Bi-weekly (1st and 15th at 9:00 AM)</option>
                <option value="monthly">Monthly (1st business day at 9:00 AM)</option>
              </select>
            </div>

            <div style={{ backgroundColor: 'var(--bg-tertiary)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '11px', color: 'var(--text-muted)', lineHeight: 1.4, marginBottom: '20px' }}>
              When enabled, Qualingo compiles the previous week's evaluation database, drafts PDF deliverables, and triggers automated email loops via the server daemon.
            </div>

            <button type="submit" className="btn btn-secondary" style={{ width: '100%' }}>
              Save Schedule Settings
            </button>

          </form>
        </div>

      </div>
    </div>
  );
};
