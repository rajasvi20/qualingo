import React, { useState, useEffect, useRef } from 'react';
import { MockDb, type ChatMessage } from '../data/mockDb';

interface AiAgentProps {
  initialQuery?: string;
  onClearInitialQuery?: () => void;
}

export const AiAgent: React.FC<AiAgentProps> = ({ initialQuery, onClearInitialQuery }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [agentLoading, setAgentLoading] = useState(false);
  const [thinkingLogs, setThinkingLogs] = useState<string[]>([]);
  const [showThinking, setShowThinking] = useState(true);
  
  const chatHistoryRef = useRef<HTMLDivElement>(null);

  // Initialize with greeting message
  useEffect(() => {
    setMessages([
      {
        id: 'msg-welcome',
        role: 'assistant',
        content: `### Welcome to Qualingo AI Analyst Console

I am your localized quality analyst. I have full read access to your local evaluation database. You can ask me to compile reports, identify error patterns, or run translation engine audits.

**Try asking me things like:**
* *"Why are Arabic translations underperforming this month?"*
* *"What are the common errors in Medical translations?"*
* *"Compare DeepL and Google Translate performance."*`,
        timestamp: new Date().toISOString()
      }
    ]);
  }, []);

  // Handle auto-query from dashboard
  useEffect(() => {
    if (initialQuery) {
      handleSendMessage(initialQuery);
      if (onClearInitialQuery) {
        onClearInitialQuery();
      }
    }
  }, [initialQuery]);

  // Auto scroll chat to bottom
  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    }
  }, [messages, thinkingLogs]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || agentLoading) return;

    const userMsg: ChatMessage = {
      id: 'msg-u-' + Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setAgentLoading(true);
    setThinkingLogs([]);
    setShowThinking(true);

    // Call Mock Database AI engine
    try {
      // Create message reference for response
      const response = await MockDb.handleAgentQuery(text, messages);

      // Animate the thinking logs step-by-step
      if (response.thinking) {
        for (let i = 0; i < response.thinking.length; i++) {
          await new Promise(resolve => setTimeout(resolve, 350));
          setThinkingLogs(prev => [...prev, response.thinking![i]]);
        }
      }

      await new Promise(resolve => setTimeout(resolve, 200));
      setMessages(prev => [...prev, response]);
    } catch (err) {
      console.error(err);
    } finally {
      setAgentLoading(false);
      setThinkingLogs([]);
    }
  };

  // Convert custom markdown in responses to basic HTML elements
  const renderMessageContent = (content: string) => {
    // Basic Markdown Table Parser
    if (content.includes('|')) {
      const lines = content.split('\n');
      const formattedLines: React.ReactNode[] = [];
      let inTable = false;
      let tableRows: string[][] = [];

      lines.forEach((line, lineIdx) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('|')) {
          inTable = true;
          // Skip divider rows e.g. |:---|:---:|
          if (trimmed.includes('---')) return;
          const cells = trimmed
            .split('|')
            .map(c => c.trim())
            .filter((_, i, arr) => i > 0 && i < arr.length - 1);
          tableRows.push(cells);
        } else {
          if (inTable && tableRows.length > 0) {
            // Render table accumulated so far
            const rowsCopy = [...tableRows];
            tableRows = [];
            inTable = false;
            formattedLines.push(
              <div className="table-container" key={`table-${lineIdx}`} style={{ margin: '14px 0' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-tertiary)' }}>
                      {rowsCopy[0].map((cell, cidx) => (
                        <th key={`th-${cidx}`} style={{ padding: '10px', border: '1px solid var(--border-color)', fontSize: '13px', fontWeight: 'bold' }}>
                          {cell}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rowsCopy.slice(1).map((row, ridx) => (
                      <tr key={`tr-${ridx}`}>
                        {row.map((cell, cidx) => (
                          <td key={`td-${cidx}`} style={{ padding: '8px 10px', border: '1px solid var(--border-color)', fontSize: '13px' }}>
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          
          // Parse Headings
          if (trimmed.startsWith('### ')) {
            formattedLines.push(<h3 key={lineIdx} style={{ fontSize: '16px', fontWeight: 700, margin: '16px 0 8px 0', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>{trimmed.slice(4)}</h3>);
          } else if (trimmed.startsWith('#### ')) {
            formattedLines.push(<h4 key={lineIdx} style={{ fontSize: '14px', fontWeight: 600, margin: '12px 0 6px 0' }}>{trimmed.slice(5)}</h4>);
          } else if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
            // Bold highlights in list
            const rawText = trimmed.slice(2);
            formattedLines.push(
              <li key={lineIdx} style={{ marginLeft: '20px', fontSize: '13px', marginBottom: '4px', color: 'var(--text-secondary)' }}>
                {parseBoldText(rawText)}
              </li>
            );
          } else if (trimmed.startsWith('1. ') || trimmed.startsWith('2. ') || trimmed.startsWith('3. ')) {
            formattedLines.push(
              <li key={lineIdx} style={{ marginLeft: '20px', listStyleType: 'decimal', fontSize: '13px', marginBottom: '4px', color: 'var(--text-secondary)' }}>
                {parseBoldText(trimmed.slice(3))}
              </li>
            );
          } else if (trimmed.length > 0) {
            formattedLines.push(<p key={lineIdx} style={{ margin: '8px 0', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{parseBoldText(trimmed)}</p>);
          }
        }
      });
      return formattedLines;
    }

    // Default parser for non-table responses
    return content.split('\n').map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('### ')) {
        return <h3 key={idx} style={{ fontSize: '16px', fontWeight: 700, margin: '14px 0 6px 0' }}>{trimmed.slice(4)}</h3>;
      }
      if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        return <li key={idx} style={{ marginLeft: '20px', fontSize: '13px', color: 'var(--text-secondary)' }}>{parseBoldText(trimmed.slice(2))}</li>;
      }
      return <p key={idx} style={{ margin: '6px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>{parseBoldText(trimmed)}</p>;
    });
  };

  // Replace **bold** structures with React strong tags
  const parseBoldText = (text: string) => {
    // Check for standard markdown links like [Evaluation eval-4](file:///...)
    const linkRegex = /\[(.*?)\]\((.*?)\)/g;
    const parts: React.ReactNode[] = [];
    let lastIdx = 0;
    let match;

    // We do simple bold + link parsing
    const processBolds = (subtext: string, keyPrefix: string) => {
      const boldParts = subtext.split('**');
      return boldParts.map((part, i) => {
        if (i % 2 === 1) {
          return <strong key={`${keyPrefix}-b-${i}`} style={{ color: 'var(--text-primary)' }}>{part}</strong>;
        }
        return part;
      });
    };

    while ((match = linkRegex.exec(text)) !== null) {
      if (match.index > lastIdx) {
        parts.push(...processBolds(text.substring(lastIdx, match.index), `p-${lastIdx}`));
      }
      const label = match[1];
      const url = match[2];
      parts.push(
        <a key={`link-${match.index}`} href={url} style={{ color: 'var(--primary)', textDecoration: 'underline' }}>
          {label}
        </a>
      );
      lastIdx = linkRegex.lastIndex;
    }

    if (lastIdx < text.length) {
      parts.push(...processBolds(text.substring(lastIdx), `p-end`));
    }

    return parts.length > 0 ? parts : text;
  };

  return (
    <div className="card chat-container animate-fade-in">
      <h3 className="card-title" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', margin: 0 }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--primary)' }}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
        AI Quality Analyst Chat Agent
      </h3>

      {/* Chat messages */}
      <div className="chat-history" ref={chatHistoryRef}>
        {messages.map((msg) => (
          <div key={msg.id} className={`chat-message-row ${msg.role}`}>
            <div className="user-avatar" style={{ alignSelf: 'flex-end', width: '28px', height: '28px', fontSize: '10px' }}>
              {msg.role === 'user' ? 'ME' : 'AI'}
            </div>
            <div className="chat-bubble">
              {msg.role === 'assistant' ? renderMessageContent(msg.content) : msg.content}
              <div style={{ fontSize: '9px', color: 'var(--text-muted)', textAlign: 'right', marginTop: '6px' }}>
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}

        {/* Thinking Agent Log Console */}
        {agentLoading && (
          <div className="chat-message-row assistant">
            <div className="user-avatar" style={{ alignSelf: 'flex-end', width: '28px', height: '28px', fontSize: '10px' }}>
              AI
            </div>
            <div style={{ width: '100%', maxWidth: '75%' }}>
              <div className="agent-thinking-box pulse-glow">
                <div className="thinking-header" onClick={() => setShowThinking(!showThinking)}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ animation: 'spin 1.5s linear infinite' }}>
                    <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                  </svg>
                  <span>AI Agent is thinking... {showThinking ? '(Hide Details)' : '(Show Details)'}</span>
                </div>
                {showThinking && (
                  <div className="thinking-log">
                    {thinkingLogs.map((log, idx) => (
                      <div key={idx} style={{ marginBottom: '2px' }}>&gt; {log}</div>
                    ))}
                    <div style={{ width: '4px', height: '12px', background: 'var(--text-secondary)', display: 'inline-block', animation: 'blink 0.8s infinite' }}></div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input query field */}
      <div className="chat-input-area" style={{ marginTop: '16px' }}>
        <input
          type="text"
          className="form-input"
          style={{ flex: 1, border: 'none', background: 'none' }}
          placeholder="Ask a question (e.g. 'Compare Google vs DeepL this month'...)"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
          disabled={agentLoading}
        />
        <button
          onClick={() => handleSendMessage(inputValue)}
          className="btn btn-primary"
          style={{ padding: '8px 16px' }}
          disabled={agentLoading}
        >
          Send Query
        </button>
      </div>

      <style>{`
        @keyframes blink {
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  );
};
