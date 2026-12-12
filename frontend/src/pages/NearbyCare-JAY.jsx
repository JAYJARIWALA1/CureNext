import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
const toRadians = (value) => (value * Math.PI) / 180;
const distanceKm = (lat1, lon1, lat2, lon2) => {
  const earthRadius = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const getCoordinates = (element) => ({ lat: element.lat ?? element.center?.lat, lon: element.lon ?? element.center?.lon });
const getAddress = (tags = {}) => [tags['addr:housenumber'], tags['addr:street'], tags['addr:suburb'], tags['addr:city'] || tags['addr:town']].filter(Boolean).join(', ');

const NearbyCare = () => {
  const { t } = useLanguage();
  const [places, setPlaces] = useState([]);
  const [location, setLocation] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  const findNearby = () => {
    if (!navigator.geolocation) { setError('Location is not supported by this browser.'); return; }
    setStatus('locating'); setError(''); setPlaces([]);
    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;
      setLocation({ lat: latitude, lon: longitude });
      setStatus('loading');
      const query = `[out:json][timeout:20];(nwr[amenity=hospital](around:10000,${latitude},${longitude});nwr[amenity=clinic][emergency](around:10000,${latitude},${longitude});nwr[healthcare=hospital](around:10000,${latitude},${longitude}););out center tags;`;
      try {
        const response = await fetch(OVERPASS_URL, { method: 'POST', body: query, headers: { 'Content-Type': 'text/plain' } });
        if (!response.ok) throw new Error('The map service is temporarily unavailable.');
        const data = await response.json();
        const results = data.elements.map((element) => {
          const coords = getCoordinates(element);
          return { id: `${element.type}-${element.id}`, ...coords, tags: element.tags || {}, distance: distanceKm(latitude, longitude, coords.lat, coords.lon) };
        }).filter((place) => Number.isFinite(place.distance)).sort((a, b) => a.distance - b.distance).slice(0, 30);
        setPlaces(results); setStatus('ready');
      } catch (err) { setError(err.message || 'Could not load nearby care locations.'); setStatus('error'); }
    }, () => { setError('Location permission was denied. Allow location access to find nearby care, or use Google Maps instead.'); setStatus('error'); }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  };

  const googleUrl = location ? `https://www.google.com/maps/search/hospital+emergency+center/@${location.lat},${location.lon},13z` : 'https://www.google.com/maps/search/hospitals+near+me';
  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 980 }}>
        <div className="section-eyebrow">CureNext · Nearby Care</div>
        <h1 style={{ fontSize: 38 }}>{t('nearbyTitle')}</h1>
        <p className="muted" style={{ maxWidth: 700, margin: '14px 0 24px' }}>Use your location to find hospitals and emergency centers within about 10 km. Your coordinates are used only in this browser search and are not saved by CureNext.</p>
        <div className="flex gap-8" style={{ flexWrap: 'wrap', marginBottom: 20 }}>
          <button className="btn btn-primary" onClick={findNearby} disabled={status === 'locating' || status === 'loading'}>{status === 'locating' ? 'Requesting location…' : status === 'loading' ? 'Finding care…' : t('useLocation')}</button>
          <a className="btn btn-outline" href={googleUrl} target="_blank" rel="noopener noreferrer">{t('maps')}</a>
        </div>
        {error && <div className="alert alert-severe">{error}</div>}
        {status === 'loading' && <div className="nearby-grid" aria-label="Loading nearby hospitals"><div className="card nearby-skeleton" /><div className="card nearby-skeleton" /><div className="card nearby-skeleton" /></div>}
        {status === 'ready' && places.length === 0 && <div className="alert alert-moderate">No nearby hospitals were returned. Try Google Maps for a broader search.</div>}
        {places.length > 0 && <div className="nearby-grid">{places.map((place) => {
          const tags = place.tags;
          const name = tags.name || tags['official_name'] || 'Unnamed hospital or emergency center';
          const address = getAddress(tags) || 'Address not listed in OpenStreetMap';
          const directions = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lon}`;
          const emergency = tags.emergency === 'yes' || tags.amenity === 'hospital';
          return <article className="card nearby-card" key={place.id}><div className="flex justify-between items-center gap-8"><h2>{name}</h2><span className="badge badge-severe">{place.distance.toFixed(1)} km</span></div><p className="muted nearby-address">{address}</p><div className="nearby-details"><span className={`badge ${emergency ? 'badge-severe' : 'badge-moderate'}`}>{emergency ? 'Emergency care listed' : 'Healthcare facility'}</span>{tags.phone && <a href={`tel:${tags.phone}`}>{tags.phone}</a>}</div><a className="btn btn-outline btn-sm" href={directions} target="_blank" rel="noopener noreferrer">Get directions</a></article>;
        })}</div>}
        <p className="field-hint" style={{ marginTop: 22 }}>Map data © OpenStreetMap contributors. Verify emergency availability by phone. If someone is in immediate danger, call local emergency services.</p>
      </div>
    </div>
  );
};

export default NearbyCare;
