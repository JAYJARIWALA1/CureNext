import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { api } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import CureNextLogo from '../components/CureNextLogo.jsx';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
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
      const data = await api.login(form);
      login(data.token, data.user);
      const returnTo = location.state?.returnTo;
      const returnState = location.state?.returnState;
      navigate(returnTo || (data.user.role === 'admin' ? '/admin' : '/check'), { state: returnState });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page auth-page">
      <div className="container" style={{ maxWidth: 420 }}>
        <CureNextLogo className="auth-brand" />
        <h1 style={{ fontSize: 30 }}>{t('welcomeBackTitle')}</h1>
        <p className="muted" style={{ marginBottom: 28 }}>{t('loginSubtitle')}</p>

        <form onSubmit={handleSubmit} className="card">
          {error && <div className="alert alert-severe">{error}</div>}

          <div className="field">
            <label htmlFor="email">{t('email')}</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
          </div>
          <div className="field">
            <label htmlFor="password">{t('password')}</label>
            <input id="password" name="password" type="password" value={form.password} onChange={handleChange} required />
          </div>

          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? <span className="spinner" /> : t('logIn')}
          </button>
        </form>

        <p className="muted center" style={{ marginTop: 18 }}>
          No account yet? <Link to="/signup" state={location.state}>Sign up</Link>
        </p>
        <p className="muted center" style={{ marginTop: 8, fontSize: 13 }}>
          Admin demo login — admin@clinic.com / admin123
        </p>
      </div>
    </div>
  );
};

export default Login;
