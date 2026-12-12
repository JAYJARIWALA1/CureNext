import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { api } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import CureNextLogo from '../components/CureNextLogo.jsx';

const Signup = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', age: '', gender: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.signup(form);
      login(data.token, data.user);
      navigate(location.state?.returnTo || '/check', { state: location.state?.returnState, replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page auth-page">
      <div className="container" style={{ maxWidth: 440 }}>
        <CureNextLogo className="auth-brand" />
        <h1 style={{ fontSize: 30 }}>{t('createAccountTitle')}</h1>
        <p className="muted" style={{ marginBottom: 28 }}>Takes less than a minute.</p>

        <form onSubmit={handleSubmit} className="card">
          {error && <div className="alert alert-severe">{error}</div>}

          <div className="field">
            <label htmlFor="name">{t('fullName')}</label>
            <input id="name" name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div className="field">
            <label htmlFor="email">{t('email')}</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
          </div>
          <div className="field">
            <label htmlFor="password">{t('password')}</label>
            <input id="password" name="password" type="password" value={form.password} onChange={handleChange} required minLength={6} />
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="age">Age</label>
              <input id="age" name="age" type="number" value={form.age} onChange={handleChange} />
            </div>
            <div className="field">
              <label htmlFor="gender">Gender</label>
              <select id="gender" name="gender" value={form.gender} onChange={handleChange}>
                <option value="">Select</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
                <option>Prefer not to say</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="phone">{t('phone')} ({t('optional')})</label>
            <input id="phone" name="phone" value={form.phone} onChange={handleChange} />
          </div>

          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Create account'}
          </button>
        </form>

        <p className="muted center" style={{ marginTop: 18 }}>
          Already have an account? <Link to="/login" state={location.state}>Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
