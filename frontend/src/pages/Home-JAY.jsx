import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import CureNextLogo from '../components/CureNextLogo.jsx';
import Avatar from '../components/ui/Avatar.jsx';

const quickActions = [
  { href: '/check', icon: '⌕', tone: 'blue', title: 'Check symptoms', text: 'Understand your next step' },
  { href: '/assistant', icon: '✦', tone: 'teal', title: 'AI health assistant', text: 'Get general health guidance' },
  { href: '/doctors', icon: '+', tone: 'green', title: 'Find a doctor', text: 'Browse trusted specialists' },
  { href: '/nearby-care', icon: '⌖', tone: 'amber', title: 'Nearby care', text: 'Find hospitals around you' },
];

const Home = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    if (user?.role !== 'patient') return;
    api.getMyAppointments().then((data) => setAppointments(data.appointments || [])).catch(() => {});
  }, [user]);

  const upcoming = appointments.find((appointment) => ['Pending', 'Confirmed'].includes(appointment.status));

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-container hero-layout">
          <div className="hero-content">
            <div className="hero-badge"><span className="hero-badge-dot" />{t('personalGuidance')}</div>
            <h1 className="home-title">{t('yourHealth')} <span>{t('simplified')}</span></h1>
            <p className="home-description">Understand your symptoms, check urgency, and find the right care — all in one place.</p>
            <div className="hero-buttons"><Link to="/check" className="home-primary-btn">Check symptoms <span>→</span></Link><Link to="/doctors" className="home-secondary-btn">Find a doctor</Link></div>
            <div className="hero-trust"><span className="trust-item"><b>✓</b> Explainable guidance</span><span className="trust-item"><b>✓</b> Specialist matching</span><span className="trust-item"><b>✓</b> Private by design</span></div>
          </div>
          <div className="hero-preview" aria-label="CureNext health assessment preview">
            <div className="preview-label"><CureNextLogo compact /> <span>● Personal care workspace</span></div>
            <div className="preview-heading"><div><small>HEALTH OVERVIEW</small><h2>How can we help today?</h2></div><div className="preview-heading-side"><Avatar name={user?.name || 'CureNext'} size="sm" className="preview-profile-avatar" /><span className="preview-check">✓</span></div></div>
            <div className="preview-quick-grid"><Link to="/check"><span className="preview-action-icon blue">⌕</span><strong>Check symptoms</strong><small>Understand urgency</small></Link><Link to="/assistant"><span className="preview-action-icon teal">✦</span><strong>AI Assistant</strong><small>Ask a question</small></Link><Link to="/doctors"><span className="preview-action-icon green">+</span><strong>Find a doctor</strong><small>Browse specialists</small></Link><Link to="/nearby-care"><span className="preview-action-icon amber">⌖</span><strong>Nearby hospitals</strong><small>Find care nearby</small></Link></div>
            <div className="preview-upcoming"><small>UPCOMING APPOINTMENT</small><div className="preview-upcoming-row"><span className="preview-calendar">＋</span><div><strong>{upcoming ? upcoming.doctor?.name || 'Your appointment' : 'Your next appointment'}</strong><p>{upcoming ? `${upcoming.date} · ${upcoming.timeSlot}` : 'Book a doctor when you are ready'}</p></div><Link to={user ? '/my-history' : '/doctors'}>View {upcoming ? 'appointment' : 'doctors'} →</Link></div></div>
            <div className="preview-float preview-doctor"><span className="mini-avatar">DR</span><span><small>Specialist matching</small><strong>Find care with confidence</strong></span></div>
          </div>
        </div>
      </section>

      <section className="home-tools"><div className="home-container">
        <div className="home-tools-heading"><div><span className="section-eyebrow">{t('quickActions')}</span><h2>{t('howHelp')}</h2></div>{user && <span className="home-welcome">{t('welcomeBack')}, {user.name.split(' ')[0]}</span>}</div>
        <div className="quick-actions-grid">{quickActions.map((action) => <Link to={action.href} className="quick-action-card" key={action.href}><span className={`quick-action-icon ${action.tone}`}>{action.icon}</span><span><strong>{action.title}</strong><small>{action.text}</small></span><b>→</b></Link>)}</div>
      </div></section>

      <section className="home-section"><div className="home-container"><div className="section-heading"><span className="section-eyebrow">HOW IT WORKS</span><h2>A clearer path to care.</h2><p>Three simple steps help you move from uncertainty to an informed next action.</p></div><div className="process-grid"><article className="process-card"><span className="process-number">01</span><div className="process-icon">⌕</div><h3>Describe</h3><p>Choose from a clear checklist or use voice input to tell us what you are feeling.</p><Link to="/check">Start a check →</Link></article><article className="process-card active-process"><span className="process-number">02</span><div className="process-icon">◉</div><h3>Understand</h3><p>See a clear urgency level and the reasoning behind your next step.</p><span>Explainable guidance</span></article><article className="process-card"><span className="process-number">03</span><div className="process-icon">+</div><h3>Take action</h3><p>Find a suitable specialist, compare availability, and book an appointment.</p><Link to="/doctors">Browse doctors →</Link></article></div></div></section>

      <section className="home-section home-features"><div className="home-container"><div className="section-heading"><span className="section-eyebrow">BUILT AROUND YOU</span><h2>Helpful at every step.</h2><p>One calm, consistent experience from your first question to your next appointment.</p></div><div className="feature-grid"><article className="feature-card"><span className="feature-icon blue">⌕</span><h3>Smart Symptom Checker</h3><p>Describe how you feel and get explainable urgency guidance.</p><Link to="/check">Start a check →</Link></article><article className="feature-card"><span className="feature-icon teal">✦</span><h3>AI Health Assistant</h3><p>Ask general health questions in a private, supportive space.</p><Link to="/assistant">Ask a question →</Link></article><article className="feature-card"><span className="feature-icon green">+</span><h3>Doctor Booking</h3><p>Find a specialist, compare availability, and request a slot.</p><Link to="/doctors">Browse doctors →</Link></article><article className="feature-card"><span className="feature-icon blue">⌖</span><h3>Nearby Hospitals</h3><p>Find hospitals and emergency centers near your location.</p><Link to="/nearby-care">Find nearby care →</Link></article><article className="feature-card"><span className="feature-icon red">!</span><h3>Emergency SOS</h3><p>Reach ambulance services and urgent-care actions quickly.</p><a href="tel:108">Call 108 →</a></article><article className="feature-card"><span className="feature-icon green">♡</span><h3>Emergency Contacts</h3><p>Keep trusted people ready for the moments that matter.</p><Link to={user ? '/emergency-contacts' : '/login'}>Manage contacts →</Link></article></div></div></section>

      <section className="home-appointment"><div className="home-container"><div className="home-context-grid"><div className="upcoming-card"><div className="context-heading"><span>UPCOMING APPOINTMENT</span><Link to="/my-history">View history</Link></div>{upcoming ? <div className="upcoming-content"><div className="upcoming-date"><strong>{upcoming.date?.slice(8, 10) || '--'}</strong><small>{upcoming.date?.slice(5, 7) || '--'}</small></div><div><h3>{upcoming.doctor?.name || 'Your doctor'}</h3><p>{upcoming.doctor?.specialty || 'Consultation'} · {upcoming.timeSlot}</p><span className={`badge badge-${(upcoming.status || 'Pending').toLowerCase()}`}>{upcoming.status}</span></div></div> : <div className="empty-context"><span className="quick-action-icon blue">＋</span><p>No upcoming appointments yet.</p><Link to="/check" className="btn btn-outline btn-sm">Start a check</Link></div>}</div><div className="health-note-card"><span className="context-heading-label">A LITTLE PREPARATION HELPS</span><h3>Keep your care details close.</h3><p>Save trusted contacts, note your questions, and bring context to your next appointment.</p><div className="health-note-links"><Link to="/emergency-contacts">Manage contacts →</Link><Link to="/assistant">Ask a question →</Link></div></div></div></div></section>

      <section className="emergency-home-section"><div className="home-container"><div className="emergency-home-card"><div><span className="section-eyebrow">EMERGENCY SUPPORT</span><h2>Need urgent help?</h2><p>If someone is in immediate danger, call local emergency services first.</p></div><div className="emergency-home-actions"><a href="tel:108" className="btn btn-danger">SOS 108</a><Link to="/emergency-contacts" className="btn btn-outline">Emergency contacts</Link><Link to="/nearby-care" className="btn btn-outline">Nearby hospitals</Link></div></div></div></section>

      <section className="final-cta"><div className="home-container"><div className="cta-box"><div><span className="cta-label">READY WHEN YOU ARE</span><h2>Take the next step with confidence.</h2><p>Start a quick assessment or connect with a doctor who can help.</p></div><Link to="/check" className="cta-button">Check my symptoms <span>→</span></Link></div><p className="medical-disclaimer">CureNext provides general health guidance only and is not a substitute for professional medical diagnosis or treatment.</p></div></section>
      <footer className="site-footer"><div className="home-container"><div className="footer-main"><div><CureNextLogo className="footer-brand" /><p>Helping you understand symptoms and find the right care.</p></div><div className="footer-links"><Link to="/check">Symptom Checker</Link><Link to="/doctors">Doctors</Link><Link to="/assistant">AI Assistant</Link><Link to="/nearby-care">Nearby Care</Link><a href="tel:108">Emergency</a></div></div><div className="footer-bottom"><span>General guidance only. Not a substitute for professional diagnosis.</span><span>© {new Date().getFullYear()} CureNext</span></div></div></footer>
    </main>
  );
};

export default Home;
