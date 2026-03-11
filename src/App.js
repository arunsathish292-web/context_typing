import { useState, useRef } from 'react';
import { correctText } from './api';
import { highlightOriginal, highlightCorrected, EXAMPLES, TYPE_COLORS } from './utils';
import './App.css';

export default function App() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [tooltip, setTooltip] = useState(null);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef(null);

  const handleCorrect = async () => {
    if (!input.trim() || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await correctText(input.trim());
      setResult(res);
      setHistory((h) => [{ input: input.trim(), result: res }, ...h.slice(0, 4)]);
    } catch (e) {
      if (e.message === 'API_KEY_MISSING') {
        setError('⚠ Please add your Gemini API key to the .env file and restart the server.');
      } else {
        setError(`⚠ Error: ${e.message}`);
      }
    }
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleCorrect();
  };

  const handleCopy = () => {
    if (result?.corrected) {
      navigator.clipboard.writeText(result.corrected);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const wordCount = input.trim().split(/\s+/).filter(Boolean).length;
  const originalParts = result ? highlightOriginal(input.trim(), result.changes) : [];
  const correctedParts = result ? highlightCorrected(result.corrected, result.changes) : [];

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="logo-icon">✦</div>
          <div>
            <h1 className="logo-title">ContextCorrect</h1>
            <p className="logo-sub">ML-Powered Context-Aware Error Correction</p>
          </div>
        </div>
        <div className="badge">Semantic · NLP · Gemini AI</div>
      </header>

      <main className="main">
        {/* Input Card */}
        <div className="card">
          <div className="card-body">
            <label className="field-label">INPUT SENTENCE</label>
            <textarea
              ref={textareaRef}
              className="textarea"
              value={input}
              onChange={(e) => { setInput(e.target.value); setResult(null); setError(null); }}
              onKeyDown={handleKey}
              placeholder="Type a sentence with errors... (Ctrl+Enter to correct)"
              rows={4}
            />
            <div className="input-footer">
              <span className="char-count">{input.length} chars · {wordCount} words</span>
              <button
                className={`btn-correct ${loading ? 'loading' : ''}`}
                onClick={handleCorrect}
                disabled={loading || !input.trim()}
              >
                {loading ? <><span className="spinner">◌</span> Analyzing...</> : <>✦ Correct Text</>}
              </button>
            </div>
          </div>

          {/* Examples */}
          <div className="examples-section">
            <span className="field-label">TRY EXAMPLES</span>
            <div className="examples-list">
              {EXAMPLES.map((ex, i) => (
                <button key={i} className="example-btn" onClick={() => {
                  setInput(ex); setResult(null); setError(null);
                  textareaRef.current?.focus();
                }}>
                  {ex.length > 42 ? ex.slice(0, 42) + '…' : ex}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error Banner */}
        {error && <div className="error-banner">{error}</div>}

        {/* Results */}
        {result && (
          <div className="results">
            {/* Confidence */}
            <div className="confidence-row">
              <div className="confidence-bar-bg">
                <div
                  className="confidence-bar-fill"
                  style={{
                    width: `${result.confidence}%`,
                    background: result.confidence > 80
                      ? 'linear-gradient(90deg,#34d399,#059669)'
                      : result.confidence > 50
                        ? 'linear-gradient(90deg,#fbbf24,#d97706)'
                        : 'linear-gradient(90deg,#f87171,#dc2626)',
                  }}
                />
              </div>
              <span className="confidence-label">{result.confidence}% confidence</span>
            </div>

            {/* Side-by-side */}
            <div className="comparison-grid">
              {/* Original */}
              <div className="compare-box original-box">
                <div className="field-label error-label">✗ ORIGINAL</div>
                <p className="compare-text">
                  {originalParts.map((part, i) =>
                    part.type === 'error' ? (
                      <span
                        key={i}
                        className="word-error"
                        onMouseEnter={() => setTooltip(i)}
                        onMouseLeave={() => setTooltip(null)}
                        style={{ position: 'relative' }}
                      >
                        {part.text}
                        {tooltip === i && (
                          <span className="tooltip">
                            → {part.change?.corrected}
                            <span className="tooltip-reason">{part.change?.reason}</span>
                          </span>
                        )}
                      </span>
                    ) : (
                      <span key={i}>{part.text}</span>
                    )
                  )}
                </p>
              </div>

              {/* Corrected */}
              <div className="compare-box corrected-box">
                <div className="field-label correct-label">✓ CORRECTED</div>
                <p className="compare-text corrected-text">
                  {correctedParts.map((part, i) =>
                    part.type === 'fixed' ? (
                      <span key={i} className="word-fixed">{part.text}</span>
                    ) : (
                      <span key={i}>{part.text}</span>
                    )
                  )}
                </p>
              </div>
            </div>

            {/* Changes breakdown */}
            {result.changes && result.changes.length > 0 ? (
              <div className="changes-card">
                <div className="field-label" style={{ marginBottom: 14 }}>
                  CORRECTIONS — {result.changes.length} CHANGE{result.changes.length !== 1 ? 'S' : ''}
                </div>
                {result.changes.map((c, i) => {
                  const colors = TYPE_COLORS[c.type] || TYPE_COLORS.semantic;
                  return (
                    <div key={i} className="change-row">
                      <span className="change-original">{c.original}</span>
                      <span className="change-arrow">→</span>
                      <span className="change-corrected">{c.corrected}</span>
                      <span
                        className="change-type"
                        style={{ background: colors.bg, color: colors.text, border: `1px solid ${colors.border}` }}
                      >
                        {c.type}
                      </span>
                      <span className="change-reason">{c.reason}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="no-errors">✓ No errors found — your sentence is correct!</div>
            )}

            {/* Copy */}
            <div style={{ textAlign: 'right', marginTop: 12 }}>
              <button className="btn-copy" onClick={handleCopy}>
                {copied ? '✓ Copied!' : '⎘ Copy corrected text'}
              </button>
            </div>
          </div>
        )}

        {/* History */}
        {history.length > 1 && (
          <div className="history-section">
            <div className="field-label" style={{ marginBottom: 12 }}>RECENT CORRECTIONS</div>
            {history.slice(1).map((h, i) => (
              <div key={i} className="history-row" onClick={() => { setInput(h.input); setResult(h.result); }}>
                <span className="history-text">
                  {h.input.length > 65 ? h.input.slice(0, 65) + '…' : h.input}
                </span>
                <span className="history-count">
                  {h.result.changes?.length || 0} fix{h.result.changes?.length !== 1 ? 'es' : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
