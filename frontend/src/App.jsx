import React, { useState } from 'react';
import { Sparkles, Loader2, Baby, PersonStanding, CheckCircle2, Globe2, Package } from 'lucide-react';
import './index.css';

function App() {
  const [type, setType] = useState('pregnancy');
  const [week, setWeek] = useState(20);
  const [age, setAge] = useState('0-3 months');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [viewLang, setViewLang] = useState('english');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setViewLang('english');

    const payload = type === 'pregnancy' 
      ? { type, week: parseInt(week) } 
      : { type, age };

    try {
      const API_URL = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${API_URL}/guide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error('Failed to fetch from the server.');

      const data = await response.json();
      
      if (data === "I don't know") {
        setError("I don't know - The input seems out of bounds or invalid based on the current dataset.");
      } else {
        setResult(data);
      }
    } catch (err) {
      setError("Error connecting to the server. Is it running on port 3000?");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>Mumzworld AI Guide</h1>
        <p>Your personalized journey from pregnancy to baby's first year</p>
      </header>

      <div className="toggle-container">
        <button 
          className={`toggle-btn ${type === 'pregnancy' ? 'active' : ''}`}
          onClick={() => { setType('pregnancy'); setResult(null); setError(null); }}
        >
          <PersonStanding size={20} /> Pregnancy
        </button>
        <button 
          className={`toggle-btn ${type === 'baby' ? 'active' : ''}`}
          onClick={() => { setType('baby'); setResult(null); setError(null); }}
        >
          <Baby size={20} /> Baby
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {type === 'pregnancy' ? (
          <div className="input-group">
            <label>Select Pregnancy Week (1 - 40)</label>
            <input 
              type="number" 
              min="1" 
              max="40" 
              value={week} 
              onChange={(e) => setWeek(e.target.value)} 
              required
            />
          </div>
        ) : (
          <div className="input-group">
            <label>Select Baby's Age</label>
            <select value={age} onChange={(e) => setAge(e.target.value)}>
              <option value="0-3 months">0-3 months</option>
              <option value="3-6 months">3-6 months</option>
              <option value="6-12 months">6-12 months</option>
            </select>
          </div>
        )}

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? <Loader2 className="spinner" /> : <Sparkles />}
          {loading ? 'Consulting AI...' : 'Get My Guide'}
        </button>
      </form>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {result && (
        <div className="results-container">
          <div className="stage-badge">Stage: {result.stage}</div>
          
          <div className="toggle-container" style={{ marginBottom: '1.5rem', background: 'rgba(0,0,0,0.1)' }}>
            <button 
              className={`toggle-btn ${viewLang === 'english' ? 'active' : ''}`}
              onClick={() => setViewLang('english')}
            >
              English
            </button>
            <button 
              className={`toggle-btn ${viewLang === 'arabic' ? 'active' : ''}`}
              onClick={() => setViewLang('arabic')}
            >
              الترجمة العربية
            </button>
          </div>

          {viewLang === 'english' ? (
            <>
              <div className="section-title">
                <Package size={24} color="var(--accent-color)" /> Recommended Products
              </div>
              <div className="products-grid">
                {result.products.map((item, idx) => (
                  <div key={idx} className="product-card">
                    <h3>{item.name}</h3>
                    <p>{item.reason}</p>
                  </div>
                ))}
              </div>

              <div className="section-title">
                <Sparkles size={24} color="var(--accent-color)" /> Expert Tips
              </div>
              <ul className="tips-list">
                {result.tips.map((tip, idx) => (
                  <li key={idx}>
                    <CheckCircle2 size={20} />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <div className="section-title">
                <Globe2 size={24} color="var(--accent-color)" /> الترجمة العربية
              </div>
              <div className="arabic-section" style={{ direction: 'rtl', textAlign: 'right', fontFamily: 'Arial, sans-serif' }}>
                <p style={{ whiteSpace: 'pre-wrap' }}>{result.arabic_version}</p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
