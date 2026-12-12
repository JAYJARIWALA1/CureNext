import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/api.js';
import { useLanguage } from '../context/LanguageContext.jsx';

const Assistant = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const suggestedQuestions = ['What should I do for a fever?', 'When should I seek urgent care?', 'How can I prepare for a doctor visit?'];

  const submit = async (event) => {
    event.preventDefault();
    const text = question.trim();
    if (!text || loading) return;
    setQuestion('');
    setError('');
    setMessages((items) => [...items, { role: 'user', text }]);
    setLoading(true);
    try {
      const data = await api.askAssistant(text);
      setMessages((items) => [...items, { role: 'assistant', text: data.reply, emergency: data.emergency }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const askSuggested = (prompt) => {
    setQuestion(prompt);
    setTimeout(() => document.querySelector('.assistant-form textarea')?.focus(), 0);
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 820 }}>
        <div className="section-eyebrow">CureNext · Health Assistant</div>
        <h1 style={{ fontSize: 38 }}>{t('askQuestion')}</h1>
        <p className="muted" style={{ maxWidth: 650, margin: '14px 0 26px' }}>
          Get calm, general health information and suggestions for your next step. This assistant does not diagnose or prescribe.
        </p>

        <div className="card assistant-shell">
          <div className="assistant-messages" aria-live="polite">
            {messages.length === 0 && (
              <div className="assistant-empty">
                <div className="assistant-icon">+</div>
                <h2>{t('howHelpAssistant')}</h2>
                <p className="muted">Try asking about a symptom, a health topic, or when to seek care.</p>
                <div className="assistant-suggestions">{suggestedQuestions.map((prompt) => <button type="button" className="assistant-suggestion" key={prompt} onClick={() => askSuggested(prompt)}>{prompt}</button>)}</div>
              </div>
            )}
            {messages.map((item, index) => (
              <div key={`${item.role}-${index}`} className={`assistant-message ${item.role === 'user' ? 'assistant-user' : 'assistant-response'}`}>
                <span className="assistant-role">{item.role === 'user' ? 'You' : 'CureNext'}</span>
                <p>{item.text}</p>
                {item.emergency && <div className="alert alert-severe" style={{ margin: '12px 0 0' }}>Possible emergency detected. Call local emergency services or go to the nearest emergency department now.</div>}
                {item.role === 'assistant' && <div className="assistant-next-actions"><button type="button" className="btn btn-outline btn-sm" onClick={() => navigate('/check')}>Check symptoms</button><button type="button" className="btn btn-outline btn-sm" onClick={() => navigate('/doctors')}>Find a doctor</button>{item.emergency && <><Link className="btn btn-danger btn-sm" to="/nearby-care">Nearby hospitals</Link><a className="btn btn-danger btn-sm" href="tel:108">Call 108</a></>}</div>}
              </div>
            ))}
            {loading && <div className="assistant-message assistant-response"><span className="assistant-role">CureNext</span><p className="muted">Thinking…</p></div>}
          </div>
          {error && <div className="alert alert-severe">{error}</div>}
          <form onSubmit={submit} className="assistant-form">
            <textarea value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={t('describeQuestion')} rows="3" maxLength={2000} aria-label={t('askQuestion')} />
            <div className="assistant-form-footer">
              <span className="field-hint">General information only. For emergencies, call local emergency services.</span>
              <button className="btn btn-primary" disabled={loading || !question.trim()}>{loading ? 'Sending…' : t('askAssistant')}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Assistant;
