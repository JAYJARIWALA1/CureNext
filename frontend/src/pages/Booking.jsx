import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';

// Matches the 3-letter day codes used in the Doctor model's
// availability array (Mon, Tue, Wed, Thu, Fri, Sat, Sun).
const DAY_CODES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// "2026-08-26" -> "Wed", using local date parts (not UTC) so the
// weekday matches what the user sees on their own calendar.
const dateToDayCode = (dateStr) => {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return DAY_CODES[dateObj.getDay()];
};

const Booking = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const context = location.state || {};
  const isEmergency = context.urgency === 'Severe';
  const isReschedule = Boolean(context.rescheduleId);

  const [doctor, setDoctor] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(context.selectedSlot || context.currentTimeSlot || '');
  const [dateInput, setDateInput] = useState(context.dateInput || context.currentDate || '');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [confirmedInfo, setConfirmedInfo] = useState(null);
  const [showManualForm, setShowManualForm] = useState(!isEmergency || isReschedule);
  const loginState = {
    returnTo: location.pathname,
    returnState: { ...context, dateInput, selectedSlot },
  };

  useEffect(() => {
    api.getDoctorById(id)
      .then((data) => setDoctor(data.doctor))
      .catch(() => setError('Could not load doctor details.'))
      .finally(() => setLoading(false));
  }, [id]);

  const selectedDayCode = dateToDayCode(dateInput);
  const dayAvailability = doctor?.availability?.find((a) => a.day === selectedDayCode);
  const daySlots = dayAvailability?.slots || [];

  const availableDayCodes = doctor?.availability?.map((a) => a.day) || [];
  const availableDayNames = {
    Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday',
    Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday',
  };

  const handleDateChange = (e) => {
    setDateInput(e.target.value);
    setSelectedSlot(''); // reset slot whenever the date changes
  };

  useEffect(() => {
    if (dateInput && selectedSlot && daySlots.length > 0 && !daySlots.includes(selectedSlot)) {
      setSelectedSlot('');
    }
  }, [dateInput, selectedSlot, daySlots]);

  // Emergency fast-track: skips manual date/slot picking entirely.
  // The backend finds the earliest open slot for this doctor and
  // confirms the appointment immediately (no Pending/admin-review step).
  const handleFastTrackBook = async () => {
    if (!user) {
      navigate('/login', { state: loginState });
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const data = await api.bookAppointment({
        doctor: id,
        fastTrack: true,
        reportedSymptoms: context.symptoms || [],
        predictedCondition: context.condition || '',
        urgency: context.urgency || 'Severe',
      });
      setConfirmedInfo(data.appointment);
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login', { state: loginState });
      return;
    }
    if (!dateInput) {
      setError('Please pick a date.');
      return;
    }
    if (!dayAvailability) {
      setError(`${doctor.name} is not available on this day. Please pick a different date.`);
      return;
    }
    if (!selectedSlot) {
      setError('Please pick a time slot.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const data = isReschedule
        ? await api.rescheduleAppointment(context.rescheduleId, { date: dateInput, timeSlot: selectedSlot })
        : await api.bookAppointment({
          doctor: id,
          date: dateInput,
          timeSlot: selectedSlot,
          reportedSymptoms: context.symptoms || [],
          predictedCondition: context.condition || '',
          urgency: context.urgency || 'Mild',
        });
      setConfirmedInfo(data.appointment);
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page"><div className="container"><p className="muted">Loading...</p></div></div>;
  if (!doctor) return <div className="page"><div className="container"><p className="muted">Doctor not found.</p></div></div>;

  if (success) {
    const wasFastTracked = confirmedInfo?.status === 'Confirmed' && confirmedInfo?.tokenNumber;
    return (
      <div className="page">
        <div className="container" style={{ maxWidth: 480 }}>
          <div className="card center">
            <h2 style={{ fontSize: 24 }}>
              {wasFastTracked ? 'Appointment confirmed ✓' : 'Appointment requested ✓'}
            </h2>
            <p className="muted">
              Your appointment with {doctor.name} on {confirmedInfo?.date} at {confirmedInfo?.timeSlot}{' '}
              {wasFastTracked
                ? `is confirmed. Your token number is #${confirmedInfo.tokenNumber}.`
                : 'has been requested. You\'ll see its status update in My History once confirmed.'}
            </p>
            {wasFastTracked && (
              <p className="muted" style={{ fontSize: 13 }}>
                This booking was auto-confirmed by our system for urgent cases. Actual arrival/response
                time still depends on real-world factors — please also use Call Ambulance or Video Call
                if you need help right away.
              </p>
            )}
            <button className="btn btn-primary" onClick={() => navigate('/my-history')}>
              View my appointments
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 560 }}>
        <div className="section-eyebrow">{isReschedule ? 'Reschedule Appointment' : 'Book Appointment'}</div>
        <h1 style={{ fontSize: 28 }}>{doctor.name}</h1>
        <p className="muted" style={{ marginBottom: 24 }}>
          {doctor.specialty} · {doctor.experienceYears} yrs experience · ₹{doctor.fee} fee
        </p>

        {context.condition && (
          <div className="alert alert-mild" style={{ fontSize: 14 }}>
            Booking based on your symptom check: <strong>{context.condition}</strong>
          </div>
        )}

        {isReschedule && (
          <div className="alert alert-mild" style={{ fontSize: 14 }}>
            Choose a new available date and time for this appointment. It will be sent for confirmation again.
          </div>
        )}

        {isEmergency && (
          <div className="emergency-panel">
            <div className="emergency-title">⚡ Emergency Fast-Track</div>
            <div className="emergency-sub">
              Skip the form — we'll automatically find {doctor.name}'s earliest open slot and confirm
              it immediately, no waiting for admin approval.
            </div>
            {error && <div className="field-error" style={{ marginBottom: 10 }}>{error}</div>}
            <button className="btn btn-danger" onClick={handleFastTrackBook} disabled={submitting}>
              {submitting ? <span className="spinner" /> : 'Auto-book earliest slot & confirm now'}
            </button>
            <div style={{ marginTop: 10 }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowManualForm((v) => !v)}
              >
                {showManualForm ? 'Hide manual date picker' : 'Prefer to pick the date myself'}
              </button>
            </div>
          </div>
        )}

        {showManualForm && (
          <>
            <div className="card" style={{ marginBottom: 20, padding: 16 }}>
              <div className="muted" style={{ fontSize: 12.5, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8 }}>
                Available days
              </div>
              <div className="flex gap-8" style={{ flexWrap: 'wrap' }}>
                {availableDayCodes.map((code) => (
                  <span
                    key={code}
                    className="badge"
                    style={{
                      background: code === selectedDayCode ? 'var(--primary)' : 'var(--surface-sunk)',
                      color: code === selectedDayCode ? '#fff' : 'var(--text-muted)',
                    }}
                  >
                    {availableDayNames[code]}
                  </span>
                ))}
              </div>
            </div>

            <form onSubmit={handleBook} className="card">
              {error && <div className="alert alert-severe">{error}</div>}

              <div className="field">
                <label htmlFor="date">Preferred date</label>
                <input
                  id="date"
                  type="date"
                  value={dateInput}
                  onChange={handleDateChange}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
                <div className="field-hint">
                  {dateInput
                    ? dayAvailability
                      ? `${doctor.name} is available on ${availableDayNames[selectedDayCode]}s.`
                      : `${doctor.name} is not available on ${availableDayNames[selectedDayCode] || 'this day'}. Try a date on ${availableDayCodes.map((c) => availableDayNames[c]).join(', ')}.`
                    : 'Pick a date — matching time slots will appear automatically.'}
                </div>
              </div>

              {dateInput && (
                <div className="field">
                  <label>Time slot</label>
                  <div className="flex gap-8" style={{ flexWrap: 'wrap' }}>
                    {daySlots.map((slot) => (
                      <button
                        type="button"
                        key={slot}
                        onClick={() => setSelectedSlot(slot)}
                        className="btn btn-sm"
                        style={{
                          background: selectedSlot === slot ? 'var(--primary)' : 'var(--surface-sunk)',
                          color: selectedSlot === slot ? '#fff' : 'var(--text)',
                          border: '1px solid ' + (selectedSlot === slot ? 'var(--primary)' : 'var(--border)'),
                        }}
                      >
                        {slot}
                      </button>
                    ))}
                    {daySlots.length === 0 && (
                      <span className="muted" style={{ fontSize: 14 }}>
                        No slots available on this date — please choose a different day.
                      </span>
                    )}
                  </div>
                </div>
              )}

              <button className="btn btn-primary btn-block" disabled={submitting || !dayAvailability || !selectedSlot}>
                {submitting ? <span className="spinner" /> : (user ? 'Confirm booking' : 'Log in to book')}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default Booking;
