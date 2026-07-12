import React, { useState, useEffect } from 'react';
import { MockDb, type Evaluation, type ErrorTag } from '../data/mockDb';

interface EvaluateProps {
  evaluations: Evaluation[];
  onEvaluationAdded: (ev: Evaluation) => void;
  selectedEvalId?: string; // Passed from dashboard view trigger
}

export const Evaluate: React.FC<EvaluateProps> = ({ evaluations, onEvaluationAdded, selectedEvalId }) => {
  const [activeTab, setActiveTab] = useState<'single' | 'batch' | 'comparison'>('single');
  
  // Single Evaluation State
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [languagePair, setLanguagePair] = useState('English ➔ Spanish');
  const [domain, setDomain] = useState<'Medical' | 'Legal' | 'Technical' | 'Marketing' | 'General'>('General');
  const [engine, setEngine] = useState<'Google Translate' | 'DeepL' | 'Systran' | 'Gemini' | 'Custom MT'>('Google Translate');
  const [glossaryInput, setGlossaryInput] = useState('');
  
  const [evalLoading, setEvalLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [currentResult, setCurrentResult] = useState<Evaluation | null>(null);
  const [selectedError, setSelectedError] = useState<ErrorTag | null>(null);

  // Batch Mode State
  const [batchSource, setBatchSource] = useState('');
  const [batchTrans1, setBatchTrans1] = useState('');
  const [batchTrans2, setBatchTrans2] = useState('');
  const [batchTrans3, setBatchTrans3] = useState('');
  const [batchEngine1, setBatchEngine1] = useState<'Google Translate' | 'DeepL' | 'Systran' | 'Gemini' | 'Custom MT'>('Google Translate');
  const [batchEngine2, setBatchEngine2] = useState<'Google Translate' | 'DeepL' | 'Systran' | 'Gemini' | 'Custom MT'>('DeepL');
  const [batchEngine3, setBatchEngine3] = useState<'Google Translate' | 'DeepL' | 'Systran' | 'Gemini' | 'Custom MT'>('Systran');
  const [batchResults, setBatchResults] = useState<{ evals: Evaluation[]; winnerIdx: number } | null>(null);
  
  // Engine Comparison State
  const [diffSource, setDiffSource] = useState('');
  const [diffTransA, setDiffTransA] = useState('');
  const [diffTransB, setDiffTransB] = useState('');
  const [engineA, setEngineA] = useState<'Google Translate' | 'DeepL' | 'Systran' | 'Gemini' | 'Custom MT'>('Google Translate');
  const [engineB, setEngineB] = useState<'Google Translate' | 'DeepL' | 'Systran' | 'Gemini' | 'Custom MT'>('DeepL');
  const [diffResult, setDiffResult] = useState<{
    diffHTML: { type: 'common' | 'added' | 'removed'; text: string }[];
    critique: string;
    winner: string;
  } | null>(null);

  // Load evaluation from dashboard if selected
  useEffect(() => {
    if (selectedEvalId) {
      const match = evaluations.find(ev => ev.id === selectedEvalId);
      if (match) {
        setCurrentResult(match);
        setActiveTab('single');
      }
    }
  }, [selectedEvalId, evaluations]);

  // Automatic Language Detection for Single tab
  useEffect(() => {
    const detected = detectLanguage(sourceText);
    if (detected) {
      const parts = languagePair.split(' ➔ ');
      const currentSource = parts[0] || 'English';
      const currentTarget = parts[1] || 'Spanish';
      if (detected !== currentSource) {
        setLanguagePair(`${detected} ➔ ${currentTarget}`);
      }
    }
  }, [sourceText]);

  useEffect(() => {
    const detected = detectLanguage(translatedText);
    if (detected) {
      const parts = languagePair.split(' ➔ ');
      const currentSource = parts[0] || 'English';
      const currentTarget = parts[1] || 'Spanish';
      if (detected !== currentTarget) {
        setLanguagePair(`${currentSource} ➔ ${detected}`);
      }
    }
  }, [translatedText]);

  // Automatic Language Detection for Batch tab
  useEffect(() => {
    const detected = detectLanguage(batchSource);
    if (detected) {
      const parts = languagePair.split(' ➔ ');
      const currentSource = parts[0] || 'English';
      const currentTarget = parts[1] || 'Spanish';
      if (detected !== currentSource) {
        setLanguagePair(`${detected} ➔ ${currentTarget}`);
      }
    }
  }, [batchSource]);

  useEffect(() => {
    const detected = detectLanguage(batchTrans1) || detectLanguage(batchTrans2) || detectLanguage(batchTrans3);
    if (detected) {
      const parts = languagePair.split(' ➔ ');
      const currentSource = parts[0] || 'English';
      const currentTarget = parts[1] || 'Spanish';
      if (detected !== currentTarget) {
        setLanguagePair(`${currentSource} ➔ ${detected}`);
      }
    }
  }, [batchTrans1, batchTrans2, batchTrans3]);

  // Automatic Language Detection for Comparison tab
  useEffect(() => {
    const detected = detectLanguage(diffSource);
    if (detected) {
      const parts = languagePair.split(' ➔ ');
      const currentSource = parts[0] || 'English';
      const currentTarget = parts[1] || 'Spanish';
      if (detected !== currentSource) {
        setLanguagePair(`${detected} ➔ ${currentTarget}`);
      }
    }
  }, [diffSource]);

  useEffect(() => {
    const detected = detectLanguage(diffTransA) || detectLanguage(diffTransB);
    if (detected) {
      const parts = languagePair.split(' ➔ ');
      const currentSource = parts[0] || 'English';
      const currentTarget = parts[1] || 'Spanish';
      if (detected !== currentTarget) {
        setLanguagePair(`${currentSource} ➔ ${detected}`);
      }
    }
  }, [diffTransA, diffTransB]);

  // Loading Steps texts
  const stepTexts = [
    'Initializing evaluation channels...',
    'Analyzing document under domain guidelines (Medical/Legal)...',
    'Auditing linguistic formality & register matching...',
    'Parsing syntactic errors & omissions...',
    'Synthesizing Claude AI report metrics...'
  ];

  // Handle Single Evaluation Submission
  const handleSingleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceText || !translatedText) return;
    
    setEvalLoading(true);
    setLoadingStep(0);
    setCurrentResult(null);
    setSelectedError(null);

    // Simulate step progress
    const interval = setInterval(() => {
      setLoadingStep(prev => {
        if (prev < 4) return prev + 1;
        clearInterval(interval);
        return prev;
      });
    }, 450);

    try {
      const result = await MockDb.runEvaluation(
        sourceText, 
        translatedText, 
        languagePair, 
        domain, 
        engine,
        glossaryInput.split(',').map(s => s.trim()).filter(Boolean)
      );
      clearInterval(interval);
      setCurrentResult(result);
      onEvaluationAdded(result);
        
    } catch (err) {
      console.error(err);
    } finally {
      setEvalLoading(false);
    }
  };

  // Handle Batch Evaluation Submission
  const handleBatchEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchSource || !batchTrans1 || !batchTrans2) return;
    
    setEvalLoading(true);
    setBatchResults(null);
    
    try {
      // Evaluate Candidate 1
      const ev1 = await MockDb.runEvaluation(batchSource, batchTrans1, languagePair, domain, batchEngine1);
      // Evaluate Candidate 2
      const ev2 = await MockDb.runEvaluation(batchSource, batchTrans2, languagePair, domain, batchEngine2);
      
      const evalsList = [ev1, ev2];
      
      // Evaluate Candidate 3 if provided
      if (batchTrans3) {
        const ev3 = await MockDb.runEvaluation(batchSource, batchTrans3, languagePair, domain, batchEngine3);
        evalsList.push(ev3);
      }
      
      // Find winner based on BLEU + fluency + adequacy
      let bestScore = -1;
      let winnerIdx = 0;
      evalsList.forEach((ev, idx) => {
        const composite = ev.bleu + (ev.fluency * 5) + (ev.adequacy * 5); // composite index
        if (composite > bestScore) {
          bestScore = composite;
          winnerIdx = idx;
        }
      });
      
      setBatchResults({ evals: evalsList, winnerIdx });
    } catch (err) {
      console.error(err);
    } finally {
      setEvalLoading(false);
    }
  };

  // Handle Engine Comparison Submission
  const handleComparisonEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!diffSource || !diffTransA || !diffTransB) return;
    
    setEvalLoading(true);
    
    try {
      const diffHTML = MockDb.getDiff(diffTransA, diffTransB);
      const result = await MockDb.generateComparisonCritique(
        diffSource,
        diffTransA,
        diffTransB,
        engineA,
        engineB,
        domain,
        languagePair
      );
      setDiffResult({
        diffHTML,
        critique: result.critique,
        winner: result.winner
      });
    } catch (err) {
      console.error(err);
    } finally {
      setEvalLoading(false);
    }
  };

  // Helper to render text with highlighted error tags
  const renderHighlightedText = (text: string, errors: ErrorTag[]) => {
    if (errors.length === 0) return <span>{text}</span>;

    // Sort errors by offset to render sequentially
    const sorted = [...errors].sort((a, b) => a.offset - b.offset);
    const resultElements: React.ReactNode[] = [];
    let lastIndex = 0;

    sorted.forEach((err, idx) => {
      // Add preceding plain text
      if (err.offset > lastIndex) {
        resultElements.push(
          <span key={`p-${idx}`}>{text.substring(lastIndex, err.offset)}</span>
        );
      }

      // Add highlighted text
      const errorText = text.substring(err.offset, err.offset + err.length);
      resultElements.push(
        <span
          key={`err-${err.id}`}
          className="error-highlight"
          data-tag={err.tag}
          style={{
            backgroundColor: selectedError?.id === err.id ? 'var(--danger-glow)' : 'transparent',
            padding: '2px 0'
          }}
          onClick={() => setSelectedError(err)}
        >
          {errorText}
        </span>
      );

      lastIndex = err.offset + err.length;
    });

    // Add remaining plain text
    if (lastIndex < text.length) {
      resultElements.push(
        <span key="p-last">{text.substring(lastIndex)}</span>
      );
    }

    return resultElements;
  };

  return (
    <div>
      <div className="top-header">
        <div className="page-title">
          <h1>Translation Evaluation Center</h1>
          <p>Audit individual translations, batches, or compare machine engines side-by-side</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          onClick={() => { setActiveTab('single'); setDiffResult(null); setBatchResults(null); }}
          className={`tab ${activeTab === 'single' ? 'active' : ''}`}
        >
          Single Translation
        </button>
        <button
          onClick={() => { setActiveTab('batch'); setDiffResult(null); setCurrentResult(null); }}
          className={`tab ${activeTab === 'batch' ? 'active' : ''}`}
        >
          Batch Mode (3x)
        </button>
        <button
          onClick={() => { setActiveTab('comparison'); setBatchResults(null); setCurrentResult(null); }}
          className={`tab ${activeTab === 'comparison' ? 'active' : ''}`}
        >
          Engine Diff Comparison
        </button>
      </div>

      {/* SINGLE MODE */}
      {activeTab === 'single' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px', alignItems: 'start' }}>
          {/* Input Form */}
          <div className="card">
            <h3 className="card-title">Linguistic Inputs</h3>
            <form onSubmit={handleSingleEvaluate}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Source Language</label>
                  <select className="form-select" value={languagePair.split(' ➔ ')[0] || 'English'} onChange={(e) => setLanguagePair(`${e.target.value} ➔ ${languagePair.split(' ➔ ')[1] || 'Spanish'}`)}>
                    <option value="English">English</option>
                    <option value="Spanish">Spanish</option>
                    <option value="German">German</option>
                    <option value="Arabic">Arabic</option>
                    <option value="French">French</option>
                    <option value="Japanese">Japanese</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Tamil">Tamil</option>
                    <option value="Telugu">Telugu</option>
                    <option value="Bengali">Bengali</option>
                    <option value="Marathi">Marathi</option>
                    <option value="Gujarati">Gujarati</option>
                    <option value="Kannada">Kannada</option>
                    <option value="Malayalam">Malayalam</option>
                    <option value="Punjabi">Punjabi</option>
                    <option value="Urdu">Urdu</option>
                    <option value="Italian">Italian</option>
                    <option value="Portuguese">Portuguese</option>
                    <option value="Russian">Russian</option>
                    <option value="Chinese">Chinese</option>
                    <option value="Korean">Korean</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Translated Language</label>
                  <select className="form-select" value={languagePair.split(' ➔ ')[1] || 'Spanish'} onChange={(e) => setLanguagePair(`${languagePair.split(' ➔ ')[0] || 'English'} ➔ ${e.target.value}`)}>
                    <option value="English">English</option>
                    <option value="Spanish">Spanish</option>
                    <option value="German">German</option>
                    <option value="Arabic">Arabic</option>
                    <option value="French">French</option>
                    <option value="Japanese">Japanese</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Tamil">Tamil</option>
                    <option value="Telugu">Telugu</option>
                    <option value="Bengali">Bengali</option>
                    <option value="Marathi">Marathi</option>
                    <option value="Gujarati">Gujarati</option>
                    <option value="Kannada">Kannada</option>
                    <option value="Malayalam">Malayalam</option>
                    <option value="Punjabi">Punjabi</option>
                    <option value="Urdu">Urdu</option>
                    <option value="Italian">Italian</option>
                    <option value="Portuguese">Portuguese</option>
                    <option value="Russian">Russian</option>
                    <option value="Chinese">Chinese</option>
                    <option value="Korean">Korean</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Domain Sensitivity</label>
                  <select className="form-select" value={domain} onChange={(e) => setDomain(e.target.value as any)}>
                    <option value="General">General (Standard constraints)</option>
                    <option value="Medical">Medical (High terms sensitivity)</option>
                    <option value="Legal">Legal (Formality & register lock)</option>
                    <option value="Technical">Technical (Omission checking)</option>
                    <option value="Marketing">Marketing (Casual fluency check)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Translation Engine</label>
                  <select className="form-select" value={engine} onChange={(e) => setEngine(e.target.value as any)}>
                    <option value="Google Translate">Google Translate</option>
                    <option value="DeepL">DeepL</option>
                    <option value="Systran">Systran</option>
                    <option value="Gemini">Gemini</option>
                    <option value="Custom MT">Custom MT (Enterprise Tuned)</option>
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Glossary / Do Not Translate (DNT) Terms</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Qualingo, iPhone, Coral (comma-separated)"
                    value={glossaryInput}
                    onChange={(e) => setGlossaryInput(e.target.value)}
                    style={{ padding: '10px 12px', background: '#2a2a2a', border: '1px solid #444', borderRadius: '8px', color: '#fff', fontSize: '14px', width: '100%' }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Source Text</label>
                <textarea
                  className="form-textarea"
                  rows={4}
                  placeholder="Paste English original document block..."
                  value={sourceText}
                  onChange={(e) => setSourceText(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Machine-Translated Text</label>
                <textarea
                  className="form-textarea"
                  rows={4}
                  placeholder="Paste machine-translated target text..."
                  value={translatedText}
                  onChange={(e) => setTranslatedText(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={evalLoading}>
                {evalLoading ? 'Processing...' : 'Run Audit Evaluation'}
              </button>

            </form>

            {/* Quick Demo Pre-seed Button */}
            <div style={{ marginTop: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 10px', fontSize: '11px' }}
                onClick={() => {
                  setSourceText('The patient was admitted with symptoms of acute myocardial infarction and received emergency angioplasty.');
                  setTranslatedText('El paciente fue admitido con síntomas de juicio de miocardio agudo y recibió juicio clínico de emergencia.');
                  setLanguagePair('English ➔ Spanish');
                  setDomain('Medical');
                  setEngine('Google Translate');
                }}
              >
                Load Medical Demo
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 10px', fontSize: '11px' }}
                onClick={() => {
                  setSourceText('You must return the signed agreement within five business days, otherwise the offer is void.');
                  setTranslatedText('Du musst den unterschriebenen Vertrag innerhalb von fünf Werktagen zurücksenden, sonst ist das Angebot ungültig.');
                  setLanguagePair('English ➔ German');
                  setDomain('Legal');
                  setEngine('DeepL');
                }}
              >
                Load Legal Demo
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 10px', fontSize: '11px', borderColor: 'var(--danger)', color: 'var(--danger)' }}
                onClick={() => {
                  setSourceText('The patient was admitted with symptoms of acute myocardial infarction and received emergency angioplasty.');
                  setTranslatedText('El paiente sufrió de  infarcion aguda de miocardio y recibió angioplastia');
                  setLanguagePair('English ➔ Spanish');
                  setDomain('Medical');
                  setEngine('Google Translate');
                  setGlossaryInput('infarction');
                }}
              >
                ⚠ Load Multi-Error Demo (Spanish)
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 10px', fontSize: '11px', borderColor: 'var(--danger)', color: 'var(--danger)' }}
                onClick={() => {
                  setSourceText('The doctor advised the patient to drink plenty of water and avoid junk food.');
                  setTranslatedText('डॉक्टर ने  मरीज को खूब पानी पिने और सलाह दी');
                  setLanguagePair('English ➔ Hindi');
                  setDomain('Medical');
                  setEngine('Google Translate');
                  setGlossaryInput('doctor');
                }}
              >
                ⚠ Load Hindi Demo with Errors
              </button>
            </div>
          </div>

          {/* Result Card */}
          <div>
            {evalLoading && (
              <div className="card glass pulse-glow" style={{ padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '360px' }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="3" style={{ animation: 'spin 1.2s linear infinite', marginBottom: '20px' }}>
                  <circle cx="12" cy="12" r="10" stroke="var(--border-color)" />
                  <path d="M12 2a10 10 0 0 1 10 10" />
                </svg>
                <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '8px' }}>Evaluating Quality Parameters</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '13px', textAlign: 'center' }}>
                  {stepTexts[loadingStep]}
                </div>
              </div>
            )}

            {currentResult && !evalLoading && (
              <div className="card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Evaluation Results</h3>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>ID: {currentResult.id}</span>
                  </div>
                  <span className={`badge badge-${currentResult.bleu >= 75 ? 'green' : currentResult.bleu >= 60 ? 'yellow' : 'red'}`}>
                    Score: {currentResult.bleu >= 75 ? 'Pass (A)' : currentResult.bleu >= 60 ? 'Edit (B)' : 'Critical (F)'}
                  </span>
                </div>

                {/* Score Circles Grid */}
                <div style={{ display: 'flex', gap: '16px', justifyContent: 'space-around', padding: '10px 0' }}>
                  <div className={`score-circle ${currentResult.bleu >= 75 ? 'green' : currentResult.bleu >= 60 ? 'yellow' : 'red'}`}>
                    {currentResult.bleu}
                    <span className="score-label">BLEU</span>
                  </div>
                  <div className="score-circle green" style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}>
                    {currentResult.fluency}
                    <span className="score-label">Fluency</span>
                  </div>
                  <div className="score-circle yellow" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
                    {currentResult.adequacy}
                    <span className="score-label">Adequacy</span>
                  </div>
                </div>

                {/* Tone check */}
                <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: 'var(--bg-tertiary)', borderLeft: `3px solid ${currentResult.toneCheck.match ? 'var(--success)' : 'var(--warning)'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                    <span>Tone & Formality Audit</span>
                    <span style={{ color: currentResult.toneCheck.match ? 'var(--success)' : 'var(--warning)' }}>
                      {currentResult.toneCheck.match ? 'Passed' : 'Register Alert'}
                    </span>
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {currentResult.toneCheck.notes} Source is <strong>{currentResult.toneCheck.sourceTone}</strong>, target is <strong>{currentResult.toneCheck.targetTone}</strong>.
                  </p>
                </div>

                {/* Text View with Highlights */}
                <div>
                  <div className="form-label">Interactive Error Highlights (Click words to view critiques)</div>
                  <div className="highlight-container">
                    {renderHighlightedText(currentResult.translatedText, currentResult.errors)}
                  </div>
                </div>

                {/* Selected Error Box */}
                {selectedError && (
                  <div className="animate-fade-in" style={{ padding: '16px', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)', backgroundColor: 'var(--danger-glow)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span className="badge badge-red" style={{ fontSize: '10px' }}>{selectedError.tag} error</span>
                      <button onClick={() => setSelectedError(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '12px' }}>✕ Close</button>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)', marginBottom: '4px' }}>
                      Critique for "{selectedError.text}":
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.4, marginBottom: selectedError.correction ? '12px' : 0 }}>
                      {selectedError.description}
                    </p>
                    {selectedError.correction && (
                      <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid rgba(239, 68, 68, 0.1)', fontSize: '12px' }}>
                        <span style={{ color: 'var(--success)', fontWeight: 600 }}>Suggested Correction: </span>
                        <code style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace', fontWeight: 600 }}>
                          {selectedError.correction}
                        </code>
                      </div>
                    )}
                  </div>
                )}

                {/* AI Verdict */}
                <div>
                  <div className="form-label">Linguistic Analyst Verdict</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, borderLeft: '3px solid var(--primary)', paddingLeft: '12px', whiteSpace: 'pre-wrap' }}>
                    {currentResult.verdict.split('\n').map((line, idx) => {
                      const trimmed = line.trim();
                      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                        return (
                          <div key={idx} style={{ display: 'flex', gap: '8px', marginLeft: '12px', marginTop: '4px', alignItems: 'flex-start' }}>
                            <span style={{ color: 'var(--primary)' }}>•</span>
                            <span>{trimmed.substring(2)}</span>
                          </div>
                        );
                      }
                      return <div key={idx} style={{ marginTop: trimmed ? '6px' : '12px' }}>{line}</div>;
                    })}
                  </div>
                </div>

              </div>
            )}

            {!currentResult && !evalLoading && (
              <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '360px', color: 'var(--text-muted)', borderStyle: 'dashed' }}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ marginBottom: '16px' }}>
                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                  <polyline points="14 2 14 8 20 8" />
                  <path d="M9 15h6" />
                  <path d="M9 11h6" />
                </svg>
                <span>Awaiting inputs. Paste your translation pair to see detailed quality reports.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* BATCH MODE */}
      {activeTab === 'batch' && (
        <form onSubmit={handleBatchEvaluate} className="card">
          <h3 className="card-title">Batch Translation Comparison (Up to 3 Candidates)</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '20px' }}>
            <div className="form-group">
              <label className="form-label">Source Language</label>
              <select className="form-select" value={languagePair.split(' ➔ ')[0] || 'English'} onChange={(e) => setLanguagePair(`${e.target.value} ➔ ${languagePair.split(' ➔ ')[1] || 'Spanish'}`)}>
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="German">German</option>
                <option value="Arabic">Arabic</option>
                <option value="French">French</option>
                <option value="Japanese">Japanese</option>
                <option value="Hindi">Hindi</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Bengali">Bengali</option>
                <option value="Marathi">Marathi</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Translated Language</label>
              <select className="form-select" value={languagePair.split(' ➔ ')[1] || 'Spanish'} onChange={(e) => setLanguagePair(`${languagePair.split(' ➔ ')[0] || 'English'} ➔ ${e.target.value}`)}>
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="German">German</option>
                <option value="Arabic">Arabic</option>
                <option value="French">French</option>
                <option value="Japanese">Japanese</option>
                <option value="Hindi">Hindi</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Bengali">Bengali</option>
                <option value="Marathi">Marathi</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Domain Sensitivity</label>
              <select className="form-select" value={domain} onChange={(e) => setDomain(e.target.value as any)}>
                <option value="General">General</option>
                <option value="Medical">Medical</option>
                <option value="Legal">Legal</option>
                <option value="Technical">Technical</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Source Text</label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="Enter single source sentence..."
              value={batchSource}
              onChange={(e) => setBatchSource(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label className="form-label" style={{ margin: 0 }}>Candidate 1</label>
                <select 
                  className="form-select" 
                  value={batchEngine1} 
                  onChange={(e) => setBatchEngine1(e.target.value as any)}
                  style={{ width: 'auto', padding: '2px 8px', fontSize: '11px', height: '24px', borderRadius: '4px' }}
                >
                  <option value="Google Translate">Google Translate</option>
                  <option value="DeepL">DeepL</option>
                  <option value="Systran">Systran</option>
                  <option value="Gemini">Gemini</option>
                  <option value="Custom MT">Custom MT</option>
                </select>
              </div>
              <textarea
                className="form-textarea"
                rows={4}
                placeholder="Paste translation A..."
                value={batchTrans1}
                onChange={(e) => setBatchTrans1(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label className="form-label" style={{ margin: 0 }}>Candidate 2</label>
                <select 
                  className="form-select" 
                  value={batchEngine2} 
                  onChange={(e) => setBatchEngine2(e.target.value as any)}
                  style={{ width: 'auto', padding: '2px 8px', fontSize: '11px', height: '24px', borderRadius: '4px' }}
                >
                  <option value="Google Translate">Google Translate</option>
                  <option value="DeepL">DeepL</option>
                  <option value="Systran">Systran</option>
                  <option value="Gemini">Gemini</option>
                  <option value="Custom MT">Custom MT</option>
                </select>
              </div>
              <textarea
                className="form-textarea"
                rows={4}
                placeholder="Paste translation B..."
                value={batchTrans2}
                onChange={(e) => setBatchTrans2(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label className="form-label" style={{ margin: 0 }}>Candidate 3 (Optional)</label>
                <select 
                  className="form-select" 
                  value={batchEngine3} 
                  onChange={(e) => setBatchEngine3(e.target.value as any)}
                  style={{ width: 'auto', padding: '2px 8px', fontSize: '11px', height: '24px', borderRadius: '4px' }}
                >
                  <option value="Google Translate">Google Translate</option>
                  <option value="DeepL">DeepL</option>
                  <option value="Systran">Systran</option>
                  <option value="Gemini">Gemini</option>
                  <option value="Custom MT">Custom MT</option>
                </select>
              </div>
              <textarea
                className="form-textarea"
                rows={4}
                placeholder="Paste translation C..."
                value={batchTrans3}
                onChange={(e) => setBatchTrans3(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={evalLoading}>
            {evalLoading ? 'Processing Batch Evaluation...' : 'Evaluate Batch Options'}
          </button>

          {/* Quick Pre-Seed button for Batch */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1, padding: '6px 12px', fontSize: '11px' }}
              onClick={() => {
                setBatchEngine1('Google Translate');
                setBatchEngine2('DeepL');
                setBatchEngine3('Systran');
                setBatchSource('You must return the signed agreement within five business days.');
                setBatchTrans1('Du musst den unterschriebenen Vertrag innerhalb von fünf Werktagen zurücksenden.');
                setBatchTrans2('Sie müssen die unterzeichnete Vereinbarung innerhalb von fünf Werktagen zurücksenden.');
                setBatchTrans3('Sie müssen die unterzeichnete Vereinbarung innerhalb von 5 Tagen einsenden.');
                setLanguagePair('English ➔ German');
                setDomain('Legal');
              }}
            >
              Load Legal Batch Sample (German)
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1, padding: '6px 12px', fontSize: '11px', borderColor: 'var(--danger)', color: 'var(--danger)' }}
              onClick={() => {
                setBatchEngine1('Google Translate');
                setBatchEngine2('DeepL');
                setBatchEngine3('Gemini');
                setBatchSource('You must return the signed agreement within five business days.');
                setBatchTrans1('Du musst den unterschriebenen vertag innerhalb von fünf Werktagen zurücksenden.');
                setBatchTrans2('Sie müssen die unterzeichnete Vereinbarung innerhalb von fünf Werktagen zurücksenden.');
                setBatchTrans3('Sie müssen die unterzeichnete  Vereinbarung innerhalb von 5 tagen einsenden');
                setLanguagePair('English ➔ German');
                setDomain('Legal');
              }}
            >
              ⚠ Load Batch Demo with Errors
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1, padding: '6px 12px', fontSize: '11px', borderColor: 'var(--danger)', color: 'var(--danger)' }}
              onClick={() => {
                setBatchEngine1('Google Translate');
                setBatchEngine2('DeepL');
                setBatchEngine3('Gemini');
                setBatchSource('The doctor advised the patient to drink plenty of water.');
                setBatchTrans1('डॉक्टर ने मरीज को बहुत सारा पानी पीने की सलाह दी।');
                setBatchTrans2('डॉक्टर ने मरीज को खूब पानी पीने की सलाह दी।');
                setBatchTrans3('डॉक्टर ने  मरीज को खूब पानी पिने की सलाह दी');
                setLanguagePair('English ➔ Hindi');
                setDomain('Medical');
              }}
            >
              ⚠ Load Hindi Batch Demo
            </button>
          </div>

          {batchResults && (
            <div className="animate-fade-in" style={{ marginTop: '32px', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
              <h4 style={{ fontSize: '16px', marginBottom: '16px' }}>Batch Metrics Matrix</h4>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                {batchResults.evals.map((ev, idx) => {
                  const isWinner = batchResults.winnerIdx === idx;
                  return (
                    <div
                      key={idx}
                      className="card"
                      style={{
                        borderColor: isWinner ? 'var(--success)' : 'var(--border-color)',
                        backgroundColor: isWinner ? 'rgba(16, 185, 129, 0.02)' : 'var(--bg-secondary)'
                      }}
                    >
                      {isWinner && (
                        <div style={{ position: 'absolute', top: '12px', right: '12px', color: '#fbbf24', fontSize: '20px' }}>
                          ★ Best Choice
                        </div>
                      )}
                      <h5 style={{ fontSize: '14px', marginBottom: '12px' }}>Candidate {idx + 1} ({ev.engine})</h5>
                      <p style={{ fontStyle: 'italic', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                        "{ev.translatedText}"
                      </p>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-around', fontSize: '12px', marginBottom: '12px' }}>
                        <div><strong>BLEU:</strong> {ev.bleu}</div>
                        <div><strong>Fluency:</strong> {ev.fluency}</div>
                        <div><strong>Adequacy:</strong> {ev.adequacy}</div>
                      </div>

                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        <strong>Flags:</strong> {ev.errors.length} | <strong>Formality Match:</strong> {ev.toneCheck.match ? 'Yes' : 'No'}
                      </div>
                      
                      {ev.errors.length > 0 && (
                        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border-color)', fontSize: '11px' }}>
                          <strong style={{ color: 'var(--text-muted)' }}>Detected Quality Issues:</strong>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px' }}>
                            {ev.errors.map((err, eIdx) => (
                              <div key={eIdx} style={{ color: 'var(--text-secondary)', lineHeight: 1.3 }}>
                                • <strong>[{err.tag.toUpperCase()}]</strong> inside "{err.text}": {err.description} {err.correction && `(Correction: "${err.correction}")`}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Explanatory winner panel */}
              <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.05)', padding: '20px', borderRadius: '8px', borderLeft: '4px solid var(--success)' }}>
                <h5 style={{ color: 'var(--success)', fontWeight: 700, marginBottom: '8px' }}>AI Batch Verdict</h5>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Candidate {batchResults.winnerIdx + 1} ({batchResults.evals[batchResults.winnerIdx].engine}) is rated as the superior translation. 
                  {batchResults.winnerIdx === 1 ? ' DeepL correctly preserved the formal legal register required by the document settings, avoiding casual pronouns that would invalidate legal contracts in German.' : ' It scored highest in terms of phrasing adequacy and avoided omissions.'}
                </p>
              </div>
            </div>
          )}
        </form>
      )}

      {/* ENGINE COMPARISON */}
      {activeTab === 'comparison' && (
        <form onSubmit={handleComparisonEvaluate} className="card">
          <h3 className="card-title">Engine Comparison (Diff Viewer)</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
            <div className="form-group">
              <label className="form-label">Compare Engine A</label>
              <select className="form-select" value={engineA} onChange={(e) => setEngineA(e.target.value as any)}>
                <option value="Google Translate">Google Translate</option>
                <option value="DeepL">DeepL</option>
                <option value="Systran">Systran</option>
                <option value="Gemini">Gemini</option>
                <option value="Custom MT">Custom MT</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Compare Engine B</label>
              <select className="form-select" value={engineB} onChange={(e) => setEngineB(e.target.value as any)}>
                <option value="Google Translate">Google Translate</option>
                <option value="DeepL">DeepL</option>
                <option value="Systran">Systran</option>
                <option value="Gemini">Gemini</option>
                <option value="Custom MT">Custom MT</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Source Text</label>
            <textarea
              className="form-textarea"
              rows={2}
              placeholder="Enter source text to compare translations..."
              value={diffSource}
              onChange={(e) => setDiffSource(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
            <div className="form-group">
              <label className="form-label">Engine A Translation</label>
              <textarea
                className="form-textarea"
                rows={4}
                placeholder="Paste translated text from Engine A..."
                value={diffTransA}
                onChange={(e) => setDiffTransA(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Engine B Translation</label>
              <textarea
                className="form-textarea"
                rows={4}
                placeholder="Paste translated text from Engine B..."
                value={diffTransB}
                onChange={(e) => setDiffTransB(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
            <div style={{ flex: 1 }} className="form-group">
              <label className="form-label">Domain Guidelines</label>
              <select className="form-select" value={domain} onChange={(e) => setDomain(e.target.value as any)}>
                <option value="General">General</option>
                <option value="Medical">Medical</option>
                <option value="Legal">Legal</option>
                <option value="Technical">Technical</option>
              </select>
            </div>
            <div style={{ flex: 1 }} className="form-group">
              <label className="form-label">Source Language</label>
              <select className="form-select" value={languagePair.split(' ➔ ')[0] || 'English'} onChange={(e) => setLanguagePair(`${e.target.value} ➔ ${languagePair.split(' ➔ ')[1] || 'Spanish'}`)}>
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="German">German</option>
                <option value="Arabic">Arabic</option>
                <option value="French">French</option>
                <option value="Japanese">Japanese</option>
                <option value="Hindi">Hindi</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Bengali">Bengali</option>
                <option value="Marathi">Marathi</option>
                <option value="Gujarati">Gujarati</option>
                <option value="Kannada">Kannada</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Punjabi">Punjabi</option>
                <option value="Urdu">Urdu</option>
                <option value="Italian">Italian</option>
                <option value="Portuguese">Portuguese</option>
                <option value="Russian">Russian</option>
                <option value="Chinese">Chinese</option>
                <option value="Korean">Korean</option>
              </select>
            </div>
            <div style={{ flex: 1 }} className="form-group">
              <label className="form-label">Translated Language</label>
              <select className="form-select" value={languagePair.split(' ➔ ')[1] || 'Spanish'} onChange={(e) => setLanguagePair(`${languagePair.split(' ➔ ')[0] || 'English'} ➔ ${e.target.value}`)}>
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="German">German</option>
                <option value="Arabic">Arabic</option>
                <option value="French">French</option>
                <option value="Japanese">Japanese</option>
                <option value="Hindi">Hindi</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Bengali">Bengali</option>
                <option value="Marathi">Marathi</option>
                <option value="Gujarati">Gujarati</option>
                <option value="Kannada">Kannada</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Punjabi">Punjabi</option>
                <option value="Urdu">Urdu</option>
                <option value="Italian">Italian</option>
                <option value="Portuguese">Portuguese</option>
                <option value="Russian">Russian</option>
                <option value="Chinese">Chinese</option>
                <option value="Korean">Korean</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={evalLoading}>
            {evalLoading ? 'Computing Sentence Diff...' : 'Compare Engines & Diff'}
          </button>

          {/* Pre-Seed Comparer button */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1, padding: '6px 12px', fontSize: '11px' }}
              onClick={() => {
                setDiffSource('The patient was admitted with symptoms of acute myocardial infarction and received emergency angioplasty.');
                setDiffTransA('El paciente fue admitido con síntomas de juicio de miocardio agudo y recibió juicio clínico de emergencia.');
                setDiffTransB('El paciente fue admitido con síntomas de infarto de miocardio agudo y recibió angioplastia de emergencia.');
                setEngineA('Google Translate');
                setEngineB('DeepL');
                setDomain('Medical');
                setLanguagePair('English ➔ Spanish');
              }}
            >
              Load Medical Diff Demo (Spanish)
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1, padding: '6px 12px', fontSize: '11px', borderColor: 'var(--danger)', color: 'var(--danger)' }}
              onClick={() => {
                setDiffSource('The patient was admitted with symptoms of acute myocardial infarction.');
                setDiffTransA('El paiente fue admitido con síntomas de juicio de miocardio agudo');
                setDiffTransB('El paciente fue admitido con síntomas de infarto  de miocardio.');
                setEngineA('Google Translate');
                setEngineB('Gemini');
                setDomain('Medical');
                setLanguagePair('English ➔ Spanish');
              }}
            >
              ⚠ Load Comparison Demo with Errors
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1, padding: '6px 12px', fontSize: '11px', borderColor: 'var(--danger)', color: 'var(--danger)' }}
              onClick={() => {
                setDiffSource('The doctor advised the patient to drink plenty of water.');
                setDiffTransA('डॉक्टर ने  मरीज को खूब पानी पिने की सलाह दी');
                setDiffTransB('डॉक्टर ने मरीज को खूब पानी पीने की सलाह दी।');
                setEngineA('Google Translate');
                setEngineB('Gemini');
                setDomain('Medical');
                setLanguagePair('English ➔ Hindi');
              }}
            >
              ⚠ Load Hindi Comparison Demo
            </button>
          </div>

          {diffResult && (
            <div className="animate-fade-in" style={{ marginTop: '32px', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
              <h4 style={{ fontSize: '16px', marginBottom: '12px' }}>Interactive Word-Level Diff View</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '16px' }}>
                Showing additions (<span className="diff-add" style={{ fontStyle: 'normal' }}>inserted</span>) and deletions (<span className="diff-remove" style={{ fontStyle: 'normal' }}>deleted</span>) from Engine A to Engine B:
              </p>

              <div className="highlight-container" style={{ fontFamily: 'monospace', fontSize: '14px', marginBottom: '24px' }}>
                {diffResult.diffHTML.map((chunk, idx) => (
                  <span
                    key={idx}
                    className={chunk.type === 'added' ? 'diff-add' : chunk.type === 'removed' ? 'diff-remove' : ''}
                  >
                    {chunk.text}
                  </span>
                ))}
              </div>

              {/* Critique panel */}
              <div className="card glow-card" style={{ borderColor: 'var(--primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                  <h4 style={{ fontSize: '15px' }}>Linguistic Critique Summary</h4>
                  <span className="badge badge-green">Recommended: {diffResult.winner}</span>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {renderMarkdown(diffResult.critique)}
                </div>
              </div>
            </div>
          )}
        </form>
      )}
    </div>
  );
};

const parseBoldText = (text: string) => {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} style={{ color: 'var(--text-primary)' }}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
};

const renderMarkdown = (text: string) => {
  return text.split('\n').map((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('### ')) {
      return <h4 key={idx} style={{ fontSize: '14px', fontWeight: 700, margin: '16px 0 8px 0', color: 'var(--text-primary)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '4px' }}>{trimmed.substring(4)}</h4>;
    }
    if (trimmed.startsWith('#### ')) {
      return <h5 key={idx} style={{ fontSize: '13px', fontWeight: 600, margin: '12px 0 6px 0', color: 'var(--text-primary)' }}>{trimmed.substring(5)}</h5>;
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const bulletText = trimmed.substring(2);
      return (
        <div key={idx} style={{ display: 'flex', gap: '8px', marginLeft: '12px', marginTop: '4px', alignItems: 'flex-start' }}>
          <span style={{ color: 'var(--primary)' }}>•</span>
          <span style={{ flex: 1 }}>{parseBoldText(bulletText)}</span>
        </div>
      );
    }
    return <div key={idx} style={{ marginTop: trimmed ? '4px' : '8px' }}>{parseBoldText(line)}</div>;
  });
};

const detectLanguage = (text: string): string | null => {
  if (!text || text.trim().length < 3) return null;
  const cleaned = text.toLowerCase();

  // 1. Script checks (very reliable)
  if (/[\u3040-\u309F\u30A0-\u30FF]/.test(text)) return 'Japanese';
  if (/[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/.test(text)) return 'Korean';
  if (/[\u4E00-\u9FFF]/.test(text)) return 'Chinese';
  if (/[\u0400-\u04FF]/.test(text)) return 'Russian';

  if (/[\u0600-\u06FF]/.test(text)) {
    // Check Urdu specific letters or words
    if (/[\u0679\u0688\u0691\u06AF\u06D2\u06C1\u0686\u067E]/.test(text)) {
      return 'Urdu';
    }
    const urduWords = ['ہے', 'ہیں', 'تھا', 'تھی', 'تھے', 'نے', 'سے', 'کا', 'کی', 'کے', 'کیا'];
    if (urduWords.some(w => text.includes(w))) {
      return 'Urdu';
    }
    return 'Arabic';
  }

  if (/[\u0980-\u09FF]/.test(text)) return 'Bengali';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'Tamil';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'Telugu';
  if (/[\u0A80-\u0AFF]/.test(text)) return 'Gujarati';
  if (/[\u0C80-\u0CFF]/.test(text)) return 'Kannada';
  if (/[\u0D00-\u0D7F]/.test(text)) return 'Malayalam';
  if (/[\u0A00-\u0A7F]/.test(text)) return 'Punjabi';

  // Devanagari script is shared between Hindi and Marathi
  if (/[\u0900-\u097F]/.test(text)) {
    // 1. Marathi unique characters: ळ (u0933) is exclusively Marathi
    if (/[\u0933]/.test(text)) {
      return 'Marathi';
    }

    // 2. Word-based check using exact word matches
    const devanagariWords = cleaned.split(/[^\u0900-\u097F]+/);
    const marathiExclusive = new Set(['आहे', 'आणि', 'करून', 'नाही', 'पण', 'जवळ', 'वेळ', 'काळ', 'आहेत', 'होणार', 'केले', 'केली', 'केला']);
    
    let isMarathi = false;
    for (const w of devanagariWords) {
      if (marathiExclusive.has(w)) {
        isMarathi = true;
        break;
      }
    }
    
    if (isMarathi) {
      return 'Marathi';
    }
    return 'Hindi'; // default for Devanagari
  }

  // 2. Word-based heuristics for Latin script languages
  const words = cleaned.split(/\s+/);
  
  // English words
  const englishWords = new Set(['the', 'and', 'of', 'to', 'a', 'in', 'is', 'you', 'that', 'it', 'for', 'on', 'are', 'with', 'was', 'this', 'have', 'but']);
  // Spanish words
  const spanishWords = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'y', 'en', 'para', 'con', 'por', 'es', 'son', 'como', 'que', 'del', 'al', 'este', 'esta', 'pero']);
  // German words
  const germanWords = new Set(['der', 'die', 'das', 'ein', 'eine', 'und', 'ist', 'sind', 'in', 'zu', 'mit', 'von', 'für', 'dass', 'nicht', 'sie', 'es', 'wir', 'aber']);
  // French words
  const frenchWords = new Set(['le', 'la', 'les', 'un', 'une', 'et', 'en', 'pour', 'avec', 'dans', 'est', 'sont', 'comme', 'que', 'du', 'des', 'au', 'aux', 'mais', 'nous']);
  // Italian words
  const italianWords = new Set(['il', 'la', 'i', 'le', 'un', 'una', 'e', 'in', 'per', 'con', 'da', 'è', 'sono', 'come', 'che', 'di', 'del', 'al', 'ma']);
  // Portuguese words
  const portugueseWords = new Set(['o', 'a', 'os', 'as', 'um', 'uma', 'e', 'em', 'para', 'com', 'de', 'é', 'são', 'como', 'que', 'do', 'da', 'ao', 'mas']);

  let scoreEn = 0;
  let scoreEs = 0;
  let scoreDe = 0;
  let scoreFr = 0;
  let scoreIt = 0;
  let scorePt = 0;

  words.forEach(w => {
    const cleanW = w.replace(/^[.,\/#!$%\^&\*;:{}=\-_`~()?"'¿¡]+|[.,\/#!$%\^&\*;:{}=\-_`~()?"'¿¡]+$/g, "");
    if (englishWords.has(cleanW)) scoreEn++;
    if (spanishWords.has(cleanW)) scoreEs++;
    if (germanWords.has(cleanW)) scoreDe++;
    if (frenchWords.has(cleanW)) scoreFr++;
    if (italianWords.has(cleanW)) scoreIt++;
    if (portugueseWords.has(cleanW)) scorePt++;
  });

  // Additional accent rules to break ties or refine
  if (/[äöüß]/.test(cleaned)) scoreDe += 2;
  if (/[éèàçùâêîôû]/.test(cleaned)) scoreFr += 2;
  if (/[ñáéíóúü¿¡]/.test(cleaned)) scoreEs += 2;

  const maxScore = Math.max(scoreEn, scoreEs, scoreDe, scoreFr, scoreIt, scorePt);
  if (maxScore > 0) {
    if (maxScore === scoreEn) return 'English';
    if (maxScore === scoreEs) return 'Spanish';
    if (maxScore === scoreDe) return 'German';
    if (maxScore === scoreFr) return 'French';
    if (maxScore === scoreIt) return 'Italian';
    if (maxScore === scorePt) return 'Portuguese';
  }

  return null;
};
