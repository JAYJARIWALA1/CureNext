import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import CareCompassLogo from './CareCompassLogo.jsx';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    const saved = window.localStorage.getItem('carecompass-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const isActive = (path) => location.pathname === path;
  const closeMobile = () => setMobileOpen(false);
  const initials = user?.name?.split(' ').filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'CC';
  const handleLogout = () => { logout(); setProfileOpen(false); closeMobile(); navigate('/'); };
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('carecompass-theme', theme);
  }, [theme]);
  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark');
  const linkClass = (path) => `nav-link ${isActive(path) ? 'active' : ''}`;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo" onClick={closeMobile} aria-label="CareCompass home"><CareCompassLogo compact /></Link>
        <button className="mobile-menu-button" type="button" onClick={() => setMobileOpen((open) => !open)} aria-label="Toggle navigation" aria-expanded={mobileOpen}><span /><span /><span /></button>
        <div className={`nav-links ${mobileOpen ? 'open' : ''}`}>
          <Link onClick={closeMobile} to="/check" className={linkClass('/check')}>Symptom Checker</Link>
          <Link onClick={closeMobile} to="/doctors" className={linkClass('/doctors')}>Doctors</Link>
          <Link onClick={closeMobile} to="/assistant" className={linkClass('/assistant')}>Health Assistant</Link>
          <Link onClick={closeMobile} to="/nearby-care" className={linkClass('/nearby-care')}>Nearby Care</Link>
          <a className="nav-sos" href="tel:108" onClick={closeMobile}>SOS <span>108</span></a>
          {user?.role === 'admin' && <Link onClick={closeMobile} to="/admin" className={linkClass('/admin')}>Admin</Link>}
          {user?.role === 'patient' && <><Link onClick={closeMobile} to="/my-history" className={linkClass('/my-history')}>My History</Link><Link onClick={closeMobile} to="/emergency-contacts" className={linkClass('/emergency-contacts')}>Emergency Contacts</Link></>}
          <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}><span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span><i><b /></i><small>{theme === 'dark' ? 'Light' : 'Dark'}</small></button>
          {!user && <Link onClick={closeMobile} to="/login" className={linkClass('/login')}>Login</Link>}
          {user ? <div className="profile-wrap">
            <button className="profile-trigger" type="button" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen}><span className="profile-avatar">{initials}</span><span className="profile-copy"><strong>{user.name}</strong><small>{user.role}</small></span><span className="profile-chevron" aria-hidden="true">⌄</span></button>
            {profileOpen && <div className="profile-dropdown"><div className="profile-dropdown-heading"><strong>{user.name}</strong><span>{user.email}</span></div>{user.role === 'patient' && <Link onClick={() => setProfileOpen(false)} to="/my-history">My history</Link>}{user.role === 'patient' && <Link onClick={() => setProfileOpen(false)} to="/emergency-contacts">Emergency contacts</Link>}{user.role === 'admin' && <Link onClick={() => setProfileOpen(false)} to="/admin">Admin dashboard</Link>}<button type="button" onClick={handleLogout}>Log out</button></div>}
          </div> : <Link onClick={closeMobile} to="/signup" className="btn btn-primary btn-sm nav-signup">Create account</Link>}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
