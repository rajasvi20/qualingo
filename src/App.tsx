import { useState, useEffect } from 'react';
import { MockDb, type User, type Evaluation } from './data/mockDb';
import { About } from './components/About';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { Evaluate } from './components/Evaluate';
import { AiAgent } from './components/AiAgent';
import { Reports } from './components/Reports';
import { Profile } from './components/Profile';

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activePage, setActivePage] = useState<string>('login');
  
  // Navigation Params
  const [selectedEvalId, setSelectedEvalId] = useState<string | undefined>(undefined);
  const [agentAutoQuery, setAgentAutoQuery] = useState<string | undefined>(undefined);
  
  // App Shared State
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Load Session and Seeded Evaluations on startup
  useEffect(() => {
    const initApp = async () => {
      try {
        const session = await MockDb.getSession();
        if (session) {
          setCurrentUser(session);
          setActivePage('dashboard');
        }
        const evals = await MockDb.getEvaluations();
        setEvaluations(evals);
      } catch (error) {
        console.error("Failed to load initial data from DB:", error);
      }
    };
    initApp();

    // Apply default dark theme to doc element
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  // Sync evaluations state with mock db updates
  const handleEvaluationAdded = async (_newEval: Evaluation) => {
    try {
      const evals = await MockDb.getEvaluations();
      setEvaluations(evals);
    } catch (error) {
      console.error("Failed to refresh evaluations:", error);
    }
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    // Refresh evaluations list on login
    MockDb.getEvaluations()
      .then(evals => setEvaluations(evals))
      .catch(error => console.error("Failed to refresh evaluations on login:", error));
    setActivePage('dashboard');
  };

  const handleLogout = async () => {
    await MockDb.logout();
    setCurrentUser(null);
    setActivePage('login');
    setSelectedEvalId(undefined);
    setAgentAutoQuery(undefined);
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  const navigateToPage = (pageName: string, params?: any) => {
    setSelectedEvalId(undefined);
    setAgentAutoQuery(undefined);

    if (params) {
      if (params.evalId) setSelectedEvalId(params.evalId);
      if (params.autoQuery) setAgentAutoQuery(params.autoQuery);
    }
    
    // Auth guard check
    if (!currentUser && pageName !== 'about' && pageName !== 'login') {
      setActivePage('login');
    } else {
      setActivePage(pageName);
    }
  };

  // Render correct page template component
  const renderPage = () => {
    switch (activePage) {
      case 'about':
        return <About onNavigateToLogin={() => navigateToPage('login')} />;
      case 'login':
        return <Login onLoginSuccess={handleLoginSuccess} />;
      case 'dashboard':
        return <Dashboard evaluations={evaluations} onNavigateToPage={navigateToPage} />;
      case 'evaluate':
        return (
          <Evaluate
            evaluations={evaluations}
            onEvaluationAdded={handleEvaluationAdded}
            selectedEvalId={selectedEvalId}
          />
        );
      case 'agent':
        return (
          <AiAgent
            initialQuery={agentAutoQuery}
            onClearInitialQuery={() => setAgentAutoQuery(undefined)}
          />
        );
      case 'reports':
        return <Reports />;
      case 'profile':
        return <Profile currentUser={currentUser!} onProfileUpdated={setCurrentUser} />;
      default:
        return <Dashboard evaluations={evaluations} onNavigateToPage={navigateToPage} />;
    }
  };

  // Page title mapping helper
  const getPageHeaderInfo = () => {
    switch (activePage) {
      case 'dashboard':
        return { title: 'Workspace Dashboard', desc: 'MT Audit metrics at a glance' };
      case 'evaluate':
        return { title: 'Translation Evaluation Center', desc: 'Verify linguistic accuracy' };
      case 'agent':
        return { title: 'Consult AI Analyst', desc: 'Explore historical evaluation insights' };
      case 'reports':
        return { title: 'Linguistic Audit Reports', desc: 'Compile deliverables and schedule distribution' };
      case 'profile':
        return { title: 'Profile & Environment Settings', desc: 'Manage settings and team provisions' };
      default:
        return { title: '', desc: '' };
    }
  };

  const headerInfo = getPageHeaderInfo();

  // If user is not logged in, lock screen to Login component only
  if (!currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar no-print">
        <div className="sidebar-header">
          <div className="logo-wrapper">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <defs>
                <linearGradient id="qRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#0b2c70" />
                </linearGradient>
                <linearGradient id="checkmarkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>
              <path d="M14.5 16 A 6.5 6.5 0 1 1 14.5 8" stroke="url(#qRingGrad)" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M12 15L16.5 19.5H19L14.5 15Z" fill="#0b2c70" />
              <path d="M8 12.5L10.5 15L15 10" stroke="url(#checkmarkGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M14.5 8L16.5 6H18.5" stroke="#2563EB" strokeWidth="1" strokeLinecap="round" fill="none" />
              <circle cx="18.5" cy="6" r="0.8" fill="#2563EB" />
              <path d="M15.5 10L18 7.5H20" stroke="#2563EB" strokeWidth="1" strokeLinecap="round" fill="none" />
              <circle cx="20" cy="7.5" r="0.8" fill="#2563EB" />
              <path d="M15 12L17.5 9.5H19" stroke="#2563EB" strokeWidth="1" strokeLinecap="round" fill="none" />
              <circle cx="19" cy="9.5" r="0.8" fill="#2563EB" />
            </svg>
            <span className="logo-text">
              Qual<span style={{ color: '#10B981', WebkitTextFillColor: '#10B981' }}>i</span>ngo
            </span>
          </div>
          <span className="logo-tag">Machine Translation Quality Console</span>
        </div>

        <nav className="sidebar-nav">
          <button
            onClick={() => navigateToPage('dashboard')}
            className={`nav-item ${activePage === 'dashboard' ? 'active' : ''}`}
            style={{ background: 'none', width: '100%', textAlign: 'left' }}
          >
            📊 Dashboard
          </button>
          <button
            onClick={() => navigateToPage('evaluate')}
            className={`nav-item ${activePage === 'evaluate' ? 'active' : ''}`}
            style={{ background: 'none', width: '100%', textAlign: 'left' }}
          >
            🔍 Evaluate MT
          </button>
          <button
            onClick={() => navigateToPage('agent')}
            className={`nav-item ${activePage === 'agent' ? 'active' : ''}`}
            style={{ background: 'none', width: '100%', textAlign: 'left' }}
          >
            🤖 AI chat agent
          </button>
          <button
            onClick={() => navigateToPage('reports')}
            className={`nav-item ${activePage === 'reports' ? 'active' : ''}`}
            style={{ background: 'none', width: '100%', textAlign: 'left' }}
          >
            📄 Reports Engine
          </button>
          <button
            onClick={() => navigateToPage('profile')}
            className={`nav-item ${activePage === 'profile' ? 'active' : ''}`}
            style={{ background: 'none', width: '100%', textAlign: 'left' }}
          >
            ⚙ Settings & Team
          </button>
          
          <div style={{ marginTop: '24px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
            <button
              onClick={() => navigateToPage('about')}
              className={`nav-item ${activePage === 'about' ? 'active' : ''}`}
              style={{ background: 'none', width: '100%', textAlign: 'left' }}
            >
              ℹ Public About Page
            </button>
          </div>
        </nav>

        {/* Sidebar user footer */}
        <div className="sidebar-footer">
          <div className="user-badge">
            <div className="user-avatar">
              {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="user-info">
              <span className="user-name">{currentUser.name || 'User'}</span>
              <span className="user-role">{currentUser.role || 'QA Analyst'}</span>
            </div>
          </div>
          <button onClick={handleLogout} className="logout-btn" title="Sign Out">
            ✕
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="main-content">
        {/* Top bar with page actions and theme switch */}
        <div className="top-header no-print" style={{ justifyContent: 'flex-end', gap: '16px', margin: 0, paddingBottom: '16px', borderBottom: '1px solid var(--border-color)', marginBottom: '32px' }}>
          <div style={{ marginRight: 'auto', display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>{headerInfo.title}</span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{headerInfo.desc}</span>
          </div>
          <button onClick={toggleTheme} className="theme-toggle" title="Toggle Theme mode">
            {theme === 'dark' ? '☀ Light Mode' : '🌙 Dark Mode'}
          </button>
        </div>

        {renderPage()}
      </main>
    </div>
  );
}

export default App;
