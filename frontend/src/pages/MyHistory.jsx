import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/api.js';
import Avatar from '../components/ui/Avatar.jsx';
import '../history.css';

const statusColor = { Pending: 'badge-moderate', Confirmed: 'badge-mild', Cancelled: 'badge-neutral', Completed: 'badge-neutral' };
const formatLabel = (value) => value.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
const getDoctor = (appointment) => (appointment?.doctor && typeof appointment.doctor === 'object' ? appointment.doctor : {});
const getDoctorName = (appointment) => getDoctor(appointment).name || appointment?.doctorName || 'Doctor';
const getDoctorId = (appointment) => getDoctor(appointment)._id || getDoctor(appointment).id || (typeof appointment?.doctor === 'string' ? appointment.doctor : '');

const MyHistory = () => {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('Upcoming');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [cancelId, setCancelId] = useState(null);
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    api.getMyAppointments().then((data) => {
      const items = data.appointments || [];
      setAppointments(items);
      if (!items.some((item) => ['Pending', 'Confirmed'].includes(item.status) && item.date >= today)) setFilter('Previous');
    }).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  const upcoming = useMemo(() => appointments.filter((item) => ['Pending', 'Confirmed'].includes(item.status) && item.date >= today), [appointments, today]);
  const previous = useMemo(() => appointments.filter((item) => ['Pending', 'Confirmed'].includes(item.status) && item.date < today), [appointments, today]);
  const completed = useMemo(() => appointments.filter((item) => item.status === 'Completed'), [appointments]);
  const cancelled = useMemo(() => appointments.filter((item) => item.status === 'Cancelled'), [appointments]);
  const groups = { Upcoming: upcoming, Previous: previous, Completed: completed, Cancelled: cancelled };
  const visibleAppointments = groups[filter] || [];
  const nextAppointment = upcoming[0];

  const cancelAppointment = async () => {
    if (!cancelId) return;
    setError(''); setMessage('');
    try {
      await api.cancelAppointment(cancelId);
      setAppointments((items) => items.map((item) => item._id === cancelId ? { ...item, status: 'Cancelled' } : item));
      setMessage('Appointment cancelled successfully.');
    } catch (err) { setError(err.message); } finally { setCancelId(null); }
  };

  const openReschedule = (appointment) => {
    const doctorId = getDoctorId(appointment);
    if (!doctorId) { setError('This appointment is missing doctor details. Please contact support.'); return; }
    navigate(`/book/${doctorId}`, { state: { rescheduleId: appointment._id, currentDate: appointment.date, currentTimeSlot: appointment.timeSlot } });
  };

  return (
    <main className="page history-page">
      <div className="container history-container">
        <div className="section-eyebrow">MY HISTORY</div>
        <div className="history-heading"><div><h1>Your appointments</h1><p className="muted">Keep track of upcoming visits and previous care in one place.</p></div><button className="btn btn-primary" onClick={() => navigate('/doctors')}>Book an appointment</button></div>
        {error && <div className="alert alert-severe">{error}</div>}
        {message && <div className="alert alert-mild">{message}</div>}

        {!loading && nextAppointment && <section className="history-next"><div><span className="history-label">NEXT APPOINTMENT</span><h2>{getDoctorName(nextAppointment)}</h2><p>{getDoctor(nextAppointment).specialty || 'Consultation'} - {nextAppointment.date} at {nextAppointment.timeSlot}</p></div><div className="history-next-side"><span className={`badge ${statusColor[nextAppointment.status] || 'badge-neutral'}`}>{nextAppointment.status}</span><button className="btn btn-outline btn-sm" onClick={() => openReschedule(nextAppointment)}>Reschedule</button></div></section>}

        <div className="history-tabs" role="tablist" aria-label="Appointment history filters">{Object.entries(groups).map(([name, items]) => <button type="button" role="tab" aria-selected={filter === name} className={filter === name ? 'active' : ''} onClick={() => setFilter(name)} key={name}>{name}<span>{items.length}</span></button>)}</div>
        {loading && <div className="history-list"><div className="history-skeleton" /><div className="history-skeleton" /></div>}
        {!loading && visibleAppointments.length === 0 && <div className="history-empty"><div className="history-empty-icon">+</div><h2>{filter === 'Upcoming' ? 'No upcoming appointments' : `No ${filter.toLowerCase()} appointments`}</h2><p>{filter === 'Upcoming' ? 'Start by finding a doctor that matches your care needs.' : 'Your appointment activity will appear here.'}</p>{filter === 'Upcoming' && <button className="btn btn-primary" onClick={() => navigate('/doctors')}>Find a doctor</button>}</div>}

        {!loading && visibleAppointments.length > 0 && <div className="history-list">{visibleAppointments.map((appointment) => <article className="history-card" key={appointment._id}><div className="history-card-main"><Avatar name={getDoctorName(appointment)} size="md" /><div className="history-doctor"><div className="history-card-title"><h2>{getDoctorName(appointment)}</h2><span className={`badge ${statusColor[appointment.status] || 'badge-neutral'}`}>{appointment.status}</span></div><p>{getDoctor(appointment).specialty || 'Specialist'}</p><div className="history-details"><span>{appointment.date}</span><span>{appointment.timeSlot}</span>{appointment.tokenNumber && <span>Token #{appointment.tokenNumber}</span>}</div>{appointment.predictedCondition && <small>Related to: <strong>{appointment.predictedCondition}</strong></small>}{appointment.reportedSymptoms?.length > 0 && <div className="history-symptoms">{appointment.reportedSymptoms.slice(0, 4).map((symptom) => <span className="badge badge-neutral" key={symptom}>{formatLabel(symptom)}</span>)}</div>}</div></div>{['Pending', 'Confirmed'].includes(appointment.status) && <div className="history-actions"><button className="btn btn-outline btn-sm" onClick={() => openReschedule(appointment)}>Reschedule</button><button className="btn btn-danger btn-sm" onClick={() => setCancelId(appointment._id)}>Cancel appointment</button></div>}</article>)}</div>}
      </div>
      {cancelId && <div className="history-modal-backdrop" role="presentation"><section className="history-modal" role="dialog" aria-modal="true" aria-labelledby="cancel-title"><h2 id="cancel-title">Cancel appointment?</h2><p>This action cannot be undone. You can book another appointment whenever you are ready.</p><div className="history-modal-actions"><button className="btn btn-outline" onClick={() => setCancelId(null)}>Keep appointment</button><button className="btn btn-danger" onClick={cancelAppointment}>Cancel appointment</button></div></section></div>}
    </main>
  );
};

export default MyHistory;
