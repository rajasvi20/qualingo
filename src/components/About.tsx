import React from 'react';

interface AboutProps {
  onNavigateToLogin: () => void;
}

export const About: React.FC<AboutProps> = ({ onNavigateToLogin }) => {
  return (
    <div className="public-container animate-fade-in" style={{ padding: '60px 20px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Hero Section */}
      <header style={{ textAlign: 'center', marginBottom: '80px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
            <defs>
              <linearGradient id="qRingGradAbout" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#0b2c70" />
              </linearGradient>
              <linearGradient id="checkmarkGradAbout" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
            </defs>
            <path d="M14.5 16 A 6.5 6.5 0 1 1 14.5 8" stroke="url(#qRingGradAbout)" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M12 15L16.5 19.5H19L14.5 15Z" fill="#0b2c70" />
            <path d="M8 12.5L10.5 15L15 10" stroke="url(#checkmarkGradAbout)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M14.5 8L16.5 6H18.5" stroke="#2563EB" strokeWidth="1" strokeLinecap="round" fill="none" />
            <circle cx="18.5" cy="6" r="0.8" fill="#2563EB" />
            <path d="M15.5 10L18 7.5H20" stroke="#2563EB" strokeWidth="1" strokeLinecap="round" fill="none" />
            <circle cx="20" cy="7.5" r="0.8" fill="#2563EB" />
            <path d="M15 12L17.5 9.5H19" stroke="#2563EB" strokeWidth="1" strokeLinecap="round" fill="none" />
            <circle cx="19" cy="9.5" r="0.8" fill="#2563EB" />
          </svg>
          <span style={{ fontFamily: 'Outfit', fontSize: '36px', fontWeight: 800, background: 'linear-gradient(135deg, var(--primary), var(--accent))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'inline-flex', alignItems: 'baseline' }}>
            Qual<span style={{ color: '#10B981', WebkitTextFillColor: '#10B981' }}>i</span>ngo
          </span>
        </div>
        <h1 style={{ fontSize: '48px', fontWeight: 800, marginBottom: '20px', lineHeight: 1.1 }}>
          AI-Powered Machine Translation Quality Evaluation
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '18px', maxWidth: '700px', margin: '0 auto 32px auto', lineHeight: 1.6 }}>
          Automate translation quality assurance. Qualingo's custom intelligence identifies semantic shifts, checks domain rules, maps error tags, and assesses tone alignment in seconds.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
          <button onClick={onNavigateToLogin} className="btn btn-primary pulse-glow" style={{ padding: '14px 28px', fontSize: '16px' }}>
            Get Started (Sign In)
          </button>
          <a href="#features" className="btn btn-secondary" style={{ padding: '14px 28px', fontSize: '16px' }}>
            Explore Features
          </a>
        </div>
      </header>

      {/* Target Audience / Problems section */}
      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', marginBottom: '80px', alignItems: 'center' }}>
        <div className="card" style={{ padding: '40px' }}>
          <h2 style={{ fontSize: '28px', marginBottom: '16px' }}>Who is Qualingo For?</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '20px' }}>
            Evaluating translation quality has historically been a bottleneck: paying expensive bilingual specialists to read, grade, and catalog errors for thousands of translation pairs takes days or weeks.
          </p>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '24px' }}>
            **Qualingo** provides automated QA at scale, serving:
          </p>
          <ul style={{ color: 'var(--text-secondary)', paddingLeft: '20px', lineHeight: 1.8, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Translation Teams:</strong> Instant feedback to fix terminology before client delivery.</li>
            <li><strong>QA Analysts:</strong> Automated error categorizations to trace engine patterns.</li>
            <li><strong>Language Managers:</strong> Visual quality stats and AI recommendations to choose MT providers.</li>
          </ul>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
            <div style={{ color: 'var(--success)', fontSize: '32px', fontWeight: 800, marginBottom: '8px' }}>&lt; 5s</div>
            <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>Evaluation Speed</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Compared to hours of manual expert review.</div>
          </div>
          <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
            <div style={{ color: 'var(--primary)', fontSize: '32px', fontWeight: 800, marginBottom: '8px' }}>$0.02</div>
            <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>Cost Per Audit</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Negligible compared to expert hourly rates.</div>
          </div>
          <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
            <div style={{ color: 'var(--accent)', fontSize: '32px', fontWeight: 800, marginBottom: '8px' }}>100%</div>
            <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>Domain Sensitivity</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Adjusts rules dynamically for specialized texts.</div>
          </div>
          <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
            <div style={{ color: 'var(--warning)', fontSize: '32px', fontWeight: 800, marginBottom: '8px' }}>24/7</div>
            <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>Automated Analysis</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>AI reports and chat advice ready on demand.</div>
          </div>
        </div>
      </section>

      {/* 6 Unique Features Grid */}
      <section id="features" style={{ marginBottom: '80px' }}>
        <h2 style={{ fontSize: '32px', textAlign: 'center', marginBottom: '48px' }}>6 Unique Features</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px' }}>
          
          <div className="card glow-card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <span className="badge badge-blue">Feature 1</span>
              <h3 style={{ fontSize: '18px' }}>Domain Sensitivity</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>
              A medical booklet and casual marketing ad require different standards. If marked as **Medical** or **Legal**, the engine evaluates technical jargon and critical accuracy with specialized, strict guidelines.
            </p>
          </div>

          <div className="card glow-card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <span className="badge badge-green">Feature 2</span>
              <h3 style={{ fontSize: '18px' }}>Error Tag Breakdown</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>
              Qualingo doesn't just score translations; it tags the specific problems: **Grammar errors**, **Wrong word choices**, **Content omissions**, and **Register slips**. Click to highlight errors directly in the text.
            </p>
          </div>

          <div className="card glow-card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <span className="badge badge-yellow">Feature 3</span>
              <h3 style={{ fontSize: '18px' }}>Tone & Register Check</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>
              Legal contracts written with casual pronouns are invalid. Qualingo compares the register of the source text against the target translation, raising flags immediately if they clash.
            </p>
          </div>

          <div className="card glow-card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <span className="badge badge-red">Feature 4</span>
              <h3 style={{ fontSize: '18px' }}>Batch Mode</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>
              Audit multiple translations side-by-side. Paste a source sentence and up to three translation options, then evaluate them in a single matrix. A gold star marks the winning translation automatically.
            </p>
          </div>

          <div className="card glow-card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <span className="badge badge-blue">Feature 5</span>
              <h3 style={{ fontSize: '18px' }}>Engine Comparison</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>
              Evaluate Google Translate versus DeepL side-by-side. Our interactive **Diff Viewer** highlights exactly what words were added or deleted, coupled with an AI critique stating which machine did better and why.
            </p>
          </div>

          <div className="card glow-card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <span className="badge badge-green">Feature 6</span>
              <h3 style={{ fontSize: '18px' }}>AI Report Generation</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>
              Generate comprehensive quality reviews in 10 seconds. Compiles an Executive Summary, language-pair metrics, and recommendations, formatted for print/PDF or email submission to project managers.
            </p>
          </div>

        </div>
      </section>

      {/* How it works */}
      <section style={{ textAlign: 'center', marginBottom: '80px' }}>
        <h2 style={{ fontSize: '32px', marginBottom: '40px' }}>How Qualingo Works</h2>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '220px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', fontSize: '20px', fontWeight: 800 }}>1</div>
            <h4 style={{ fontSize: '16px', marginBottom: '8px' }}>Submit Translation</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: 1.4 }}>Enter source and machine-translated texts. Configure domain and pair.</p>
          </div>
          <div style={{ flex: 1, minWidth: '220px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--accent)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', fontSize: '20px', fontWeight: 800 }}>2</div>
            <h4 style={{ fontSize: '16px', marginBottom: '8px' }}>Semantic Processing</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: 1.4 }}>AI models perform BLEU calculation, glossary checking, and register alignment.</p>
          </div>
          <div style={{ flex: 1, minWidth: '220px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--success)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', fontSize: '20px', fontWeight: 800 }}>3</div>
            <h4 style={{ fontSize: '16px', marginBottom: '8px' }}>Analyze & Report</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: 1.4 }}>Identify exact error tags, view side-by-side diffs, or chat with the AI Analyst.</p>
          </div>
        </div>
      </section>

      {/* Footer / Coda */}
      <footer style={{ borderTop: '1px solid var(--border-color)', paddingTop: '32px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
        <p>&copy; 2026 Qualingo. All rights reserved.</p>
        <p style={{ marginTop: '8px' }}>Qualingo: Premium Machine Translation Quality Evaluation Console.</p>
      </footer>
    </div>
  );
};
