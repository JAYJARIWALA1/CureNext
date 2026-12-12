import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

// India's national ambulance helpline. Real hospitals would swap this
// for their own dispatch number — kept as a constant so it's a
// one-line change to configure per deployment.

const EmergencyActions = ({ condition, onFindDoctorsClick }) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [location, setLocation] = useState(null);
  const [locError, setLocError] = useState('');
  const [locLoading, setLocLoading] = useState(false);

  const [callStarting, setCallStarting] = useState(false);
  const [callError, setCallError] = useState('');
  const [callStarted, setCallStarted] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [ambulanceLoading, setAmbulanceLoading] = useState('');
  const [ambulanceError, setAmbulanceError] = useState('');
  const [ambulancePhone, setAmbulancePhone] = useState('');

  useEffect(() => {
    if (user?.phone) setAmbulancePhone(user.phone);
  }, [user?.phone]);
  const isAuthenticated = Boolean(sessionStorage.getItem('token'));

  useEffect(() => {
    if (!isAuthenticated) return;
    setContactsLoading(true);
    api.getEmergencyContacts()
      .then((data) => setContacts(data.contacts || []))
      .catch(() => {})
      .finally(() => setContactsLoading(false));
  }, []);

  // Starting a video call now actually notifies the clinic: it logs
  // a request in the database first (so it shows up live on the
  // admin dashboard with a "Join call" button), THEN opens the room
  // for the patient. Previously this just opened a private Jitsi
  // room that nobody else knew existed — nobody could ever join it.
  const handleStartVideoCall = async () => {
    setCallStarting(true);
    setCallError('');
    try {
      const data = await api.createEmergencyCall({ condition });
      window.open(`https://meet.jit.si/${data.call.roomId}`, '_blank', 'noopener,noreferrer');
      setCallStarted(true);
    } catch (err) {
      setCallError(err.message);
    } finally {
      setCallStarting(false);
    }
  };

  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      setLocError('Location is not supported on this device/browser.');
      return;
    }
    setLocLoading(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocLoading(false);
      },
      () => {
        setLocError('Could not get your location. Please allow location access and try again.');
        setLocLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleAmbulanceRequest = async (ambulanceType, number) => {
    if (!user) {
      navigate('/login', { state: { returnTo: '/check' } });
      return;
    }
    setAmbulanceLoading(ambulanceType);
    setAmbulanceError('');
    try {
      await api.createAmbulanceRequest({ ambulanceType, condition, location, phone: ambulancePhone });
      window.location.href = `tel:${number}`;
    } catch (err) {
      setAmbulanceError(err.message);
    } finally {
      setAmbulanceLoading('');
    }
  };

  const mapEmbedUrl = location
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${location.lng - 0.01}%2C${location.lat - 0.01}%2C${location.lng + 0.01}%2C${location.lat + 0.01}&layer=mapnik&marker=${location.lat}%2C${location.lng}`
    : null;
  const directionsUrl = location
    ? `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`
    : null;

  return (
    <div className="emergency-panel">
      <div className="emergency-title">🚨 This looks urgent</div>
      <div className="emergency-sub">
        Based on your symptoms, please consider one of these right away, or visit the nearest emergency room.
      </div>

      <div className="emergency-actions">
        <div className="emergency-action">
          <div className="emergency-action-title">📹 Video call a doctor</div>
          <div className="emergency-action-desc">
            {callStarted
              ? 'Request sent — an on-duty doctor has been notified and can join any moment.'
              : 'Notifies an on-duty doctor immediately and opens a live video call.'}
          </div>
          {callError && <div className="field-error">{callError}</div>}
          <button className="btn btn-danger btn-sm" onClick={handleStartVideoCall} disabled={callStarting}>
            {callStarting ? <span className="spinner" /> : (callStarted ? 'Call again' : 'Start video call')}
          </button>
        </div>

        <div className="emergency-action">
          <div className="emergency-action-title">⚡ Priority booking</div>
          <div className="emergency-action-desc">
            Skip ahead — auto-book the earliest available in-person slot.
          </div>
          <button className="btn btn-danger btn-sm" onClick={onFindDoctorsClick}>
            Find urgent slot
          </button>
        </div>

        <div className="emergency-action">
          <div className="emergency-action-title">🚑 Call ambulance</div>
          <div className="emergency-action-desc">
            Basic Ambulance — if this is a medical emergency, call for immediate help.
          </div>
          <button className="btn btn-danger btn-sm" onClick={() => handleAmbulanceRequest('Basic', '108')} disabled={ambulanceLoading === 'Basic'}>
            {ambulanceLoading === 'Basic' ? <span className="spinner" /> : 'Request & call 108'}
          </button>
        </div>
      </div>

      <div className="emergency-action ambulance-option" style={{ marginTop: 10 }}>
        <div className="emergency-action-title">{t('icuAmbulance')}</div>
        <div className="emergency-action-desc">For critical patients who may need advanced life support.</div>
        <button className="btn btn-danger btn-sm" onClick={() => handleAmbulanceRequest('ICU / ALS', '112')} disabled={ambulanceLoading === 'ICU / ALS'}>
          {ambulanceLoading === 'ICU / ALS' ? <span className="spinner" /> : 'Request & call 112'}
        </button>
        {ambulanceError && <div className="field-error" style={{ marginTop: 8 }}>{ambulanceError}</div>}
      </div>

      {user && <div className="field" style={{ marginTop: 12 }}>
        <label htmlFor="ambulance-phone">{t('dispatchNumber')}</label>
        <input id="ambulance-phone" type="tel" value={ambulancePhone} onChange={(event) => setAmbulancePhone(event.target.value)} placeholder={t('enterPhone')} required />
      </div>}

      <div className="emergency-contacts-sos">
        <div className="emergency-action-title">Your emergency contacts</div>
        {!isAuthenticated && <p className="muted" style={{ fontSize: 12, margin: '5px 0 10px' }}>Log in to keep trusted contacts ready during an emergency.</p>}
        {contactsLoading && <p className="muted" style={{ fontSize: 12, margin: '5px 0 10px' }}>Loading saved contacts…</p>}
        {!contactsLoading && contacts.length === 0 && isAuthenticated && <p className="muted" style={{ fontSize: 12, margin: '5px 0 10px' }}>No contacts saved yet. Add someone you trust for quick access.</p>}
        {contacts.length > 0 && <div className="sos-contact-list">{contacts.map((contact) => <a className="sos-contact" key={contact._id} href={`tel:${contact.phone}`}><strong>{contact.name}</strong><span>{contact.relationship} · {contact.phone}</span></a>)}</div>}
        <Link className="btn btn-outline btn-sm" to="/emergency-contacts">{contacts.length ? 'Manage contacts' : 'Add emergency contact'}</Link>
      </div>

      <div style={{ marginTop: 16 }}>
        <button className="btn btn-outline btn-sm" onClick={handleShareLocation} disabled={locLoading}>
          {locLoading ? <span className="spinner" style={{ borderTopColor: 'var(--primary)' }} /> : '📍 Share my location for the ambulance'}
        </button>
        {locError && <div className="field-error" style={{ marginTop: 8 }}>{locError}</div>}

        {location && (
          <div>
            <iframe
              title="Your location"
              className="sos-map-frame"
              src={mapEmbedUrl}
              loading="lazy"
            />
            <a href={directionsUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13.5, display: 'inline-block', marginTop: 6 }}>
              Open in Google Maps →
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmergencyActions;
