import { useState } from 'react';
import axios from 'axios';
import { Loader2, Sparkles, FileText, Activity } from 'lucide-react';
import './App.css';

interface Highlight {
  sentence: string;
  emoji: string;
}

interface AnalysisResult {
  summary: string;
  sentiment: string;
  highlights: Highlight[];
}

function App() {
  const [text, setText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    
    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const response = await axios.post<AnalysisResult>('http://127.0.0.1:8001/api/analyze', { text });
      setResult(response.data);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'An error occurred while analyzing the text.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>AI Insight Translator</h1>
        <p>Paste up to two pages of text for an instant summary, sentiment analysis, and key highlights.</p>
      </header>

      <section className={`input-section ${isAnalyzing ? 'analyzing' : ''}`}>
        <textarea 
          className="textarea"
          placeholder="Paste your text here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={isAnalyzing}
        />
        {error && <div style={{ color: 'red', marginBottom: '1rem', fontWeight: 600 }}>{error}</div>}
        <button 
          className="submit-btn" 
          onClick={handleAnalyze}
          disabled={isAnalyzing || !text.trim()}
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="loading-spinner" />
              Analyzing patterns...
            </>
          ) : (
            <>
              <Sparkles />
              Analyze Text
            </>
          )}
        </button>
      </section>

      {result && (
        <section className="results-section">
          <div className="card">
            <div className="sentiment-header">
              <h2><Activity size={20} /> Overall Sentiment</h2>
              <div className={`sentiment-badge sentiment-${result.sentiment.toLowerCase()}`}>
                {result.sentiment}
              </div>
            </div>
            
            <h2><FileText size={20} /> 4-Line Summary</h2>
            <div className="summary-content">
              {result.summary}
            </div>
          </div>

          <div className="card">
            <h2>✨ Key Highlights & Emotions</h2>
            <div className="highlights-list">
              {result.highlights.map((highlight, index) => (
                <div key={index} className="highlight-item">
                  <div className="highlight-emoji">{highlight.emoji}</div>
                  <div className="highlight-text">{highlight.sentence}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default App;
