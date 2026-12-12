
import React, { useEffect, useState } from 'react';
import { api } from '../api/api.js';

const statusColor = {
  Pending: 'badge-moderate',
  Confirmed: 'badge-mild',
  Cancelled: 'badge-neutral',
  Completed: 'badge-neutral',
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const emptyDoctorForm = {
  name: '',
  specialty: '',
  qualification: 'MBBS',
  experienceYears: '',
  fee: '',
  address: '',
};

const AdminOverview = () => {
  const [stats, setStats] = useState({ appointments: [], doctors: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getAllAppointments(), api.getDoctors()])
      .then(([appointments, doctors]) => setStats({ appointments: appointments.appointments || [], doctors: doctors.doctors || [] }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const pending = stats.appointments.filter((appointment) => appointment.status === 'Pending').length;
  const confirmed = stats.appointments.filter((appointment) => appointment.status === 'Confirmed').length;
  const severe = stats.appointments.filter((appointment) => appointment.urgency === 'Severe').length;
  const maxBar = Math.max(pending, confirmed, severe, 1);
  const metrics = [
    { label: 'Total appointments', value: stats.appointments.length, tone: 'blue' },
    { label: 'Pending review', value: pending, tone: 'amber' },
    { label: 'Urgent cases', value: severe, tone: 'red' },
    { label: 'Active doctors', value: stats.doctors.length, tone: 'teal' },
  ];

  return <div className="admin-overview">
    <div className="admin-metrics">{metrics.map((metric) => <div className={`admin-metric ${metric.tone}`} key={metric.label}><span>{metric.label}</span><strong>{loading ? '—' : metric.value}</strong><small>Live overview</small></div>)}</div>
    <div className="admin-insight"><div><span className="context-heading-label">WORKLOAD SNAPSHOT</span><h2>Care team activity</h2><p className="muted">A quick view of appointments that need attention.</p></div><div className="admin-bars"><div><span>Pending</span><i style={{ width: `${(pending / maxBar) * 100}%` }} /><b>{pending}</b></div><div><span>Confirmed</span><i className="teal-bar" style={{ width: `${(confirmed / maxBar) * 100}%` }} /><b>{confirmed}</b></div><div><span>Severe</span><i className="red-bar" style={{ width: `${(severe / maxBar) * 100}%` }} /><b>{severe}</b></div></div></div>
  </div>;
};

// ---------- Appointments tab ----------
const AppointmentsTab = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  const load = () => {
    setLoading(true);
    api.getAllAppointments()
      .then((data) => setAppointments(data.appointments))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleStatusChange = async (id, status) => {
    try {
      await api.updateAppointmentStatus(id, status);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const urgencyRank = { Severe: 0, Moderate: 1, Mild: 2 };
  const sorted = [...appointments].sort((a, b) => {
    if (a.status === 'Pending' && b.status !== 'Pending') return -1;
    if (a.status !== 'Pending' && b.status === 'Pending') return 1;
    return (urgencyRank[a.urgency] ?? 3) - (urgencyRank[b.urgency] ?? 3);
  });

  const filtered = filter === 'All' ? sorted : sorted.filter((a) => a.status === filter);
  const counts = appointments.reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <p className="muted" style={{ marginBottom: 24 }}>
        Pending and high-urgency cases are shown first.
      </p>

      <div className="flex gap-8" style={{ marginBottom: 24, flexWrap: 'wrap' }}>
        {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((f) => (
          <button
            key={f}
            className="btn btn-sm"
            onClick={() => setFilter(f)}
            style={{
              background: filter === f ? 'var(--primary)' : 'var(--surface-sunk)',
              color: filter === f ? '#fff' : 'var(--text)',
              border: '1px solid ' + (filter === f ? 'var(--primary)' : 'var(--border)'),
            }}
          >
            {f} {f !== 'All' && counts[f] ? `(${counts[f]})` : ''}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-severe">{error}</div>}
      {loading && <p className="muted">Loading...</p>}

      <div className="flex-col gap-16">
        {filtered.map((appt) => (
          <div key={appt._id} className="card">
            <div className="flex justify-between items-center" style={{ marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
              <div>
                <h3 style={{ fontSize: 17, marginBottom: 2 }}>
                  {appt.patient?.name} → {appt.doctor?.name}
                </h3>
                <p className="muted" style={{ fontSize: 13.5 }}>
                  {appt.doctor?.specialty} · {appt.date} at {appt.timeSlot} · {appt.patient?.email}
                </p>
              </div>
              <div className="flex gap-8 items-center">
                {appt.urgency && (
                  <span className={`badge badge-${appt.urgency.toLowerCase()}`}>{appt.urgency}</span>
                )}
                <span className={`badge ${statusColor[appt.status]}`}>{appt.status}</span>
              </div>
            </div>

            {appt.predictedCondition && (
              <p style={{ fontSize: 14, marginBottom: 10 }}>
                Reported condition: <strong>{appt.predictedCondition}</strong>
              </p>
            )}

            {appt.status === 'Pending' && (
              <div className="flex gap-8">
                <button className="btn btn-sm btn-primary" onClick={() => handleStatusChange(appt._id, 'Confirmed')}>
                  Confirm
                </button>
                <button className="btn btn-sm btn-danger" onClick={() => handleStatusChange(appt._id, 'Cancelled')}>
                  Cancel
                </button>
              </div>
            )}
            {appt.status === 'Confirmed' && (
              <div className="flex gap-8">
                <button className="btn btn-sm btn-outline" onClick={() => handleStatusChange(appt._id, 'Completed')}>
                  Mark completed
                </button>
                <button className="btn btn-sm btn-danger" onClick={() => handleStatusChange(appt._id, 'Cancelled')}>
                  Cancel appointment
                </button>
              </div>
            )}
          </div>
        ))}

        {!loading && filtered.length === 0 && (
          <p className="muted">No appointments in this filter.</p>
        )}
      </div>
    </div>
  );
};

// ---------- Manage Doctors tab ----------
const DoctorsTab = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(emptyDoctorForm);
  const [dayAvailability, setDayAvailability] = useState({}); // { Mon: "10:00 AM, 11:00 AM" }

  const loadDoctors = () => {
    setLoading(true);
    api.getDoctors()
      .then((data) => setDoctors(data.doctors))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(loadDoctors, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleDayChange = (day, value) => {
    setDayAvailability({ ...dayAvailability, [day]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name || !form.specialty) {
      setError('Doctor name and specialty are required.');
      return;
    }

    const availability = Object.entries(dayAvailability)
      .filter(([, slots]) => slots && slots.trim())
      .map(([day, slots]) => ({
        day,
        slots: slots.split(',').map((s) => s.trim()).filter(Boolean),
      }));

    setSubmitting(true);
    try {
      await api.createDoctor({
        ...form,
        experienceYears: Number(form.experienceYears) || 0,
        fee: Number(form.fee) || 0,
        availability,
      });
      setSuccess(`${form.name} was added successfully.`);
      setForm(emptyDoctorForm);
      setDayAvailability({});
      loadDoctors();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <p className="muted" style={{ marginBottom: 24 }}>
        Add a real doctor here — they'll immediately appear in the patient-facing doctor list and symptom-check recommendations that match their specialty.
      </p>

      <div className="card" style={{ marginBottom: 32 }}>
        <h3 style={{ fontSize: 18, marginBottom: 16 }}>Add a doctor</h3>
        <form onSubmit={handleSubmit}>
          {error && <div className="alert alert-severe">{error}</div>}
          {success && <div className="alert alert-mild">{success}</div>}

          <div className="grid-2">
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} placeholder="Dr. Full Name" required />
            </div>
            <div className="field">
              <label htmlFor="specialty">Specialty</label>
              <input id="specialty" name="specialty" value={form.specialty} onChange={handleChange} placeholder="e.g. Cardiologist" required />
            </div>
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="qualification">Qualification</label>
              <input id="qualification" name="qualification" value={form.qualification} onChange={handleChange} placeholder="MBBS, MD..." />
            </div>
            <div className="field">
              <label htmlFor="experienceYears">Experience (years)</label>
              <input id="experienceYears" name="experienceYears" type="number" value={form.experienceYears} onChange={handleChange} />
            </div>
          </div>

          <div className="field" style={{ maxWidth: 220 }}>
            <label htmlFor="fee">Consultation fee (₹)</label>
            <input id="fee" name="fee" type="number" value={form.fee} onChange={handleChange} />
          </div>

          <div className="field">
            <label htmlFor="address">Clinic address</label>
            <input id="address" name="address" value={form.address} onChange={handleChange} placeholder="Street, Area, City" />
          </div>

          <div className="field">
            <label>Availability</label>
            <div className="field-hint" style={{ marginBottom: 10 }}>
              For each day the doctor is available, enter time slots separated by commas (e.g. "10:00 AM, 11:00 AM, 4:00 PM"). Leave a day blank to skip it.
            </div>
            <div className="flex-col gap-8">
              {DAYS.map((day) => (
                <div key={day} className="flex gap-8 items-center">
                  <span className="badge badge-neutral" style={{ minWidth: 42, justifyContent: 'center' }}>{day}</span>
                  <input
                    placeholder="e.g. 10:00 AM, 11:00 AM"
                    value={dayAvailability[day] || ''}
                    onChange={(e) => handleDayChange(day, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          <button className="btn btn-primary" disabled={submitting}>
            {submitting ? <span className="spinner" /> : 'Add doctor'}
          </button>
        </form>
      </div>

      <h3 style={{ fontSize: 18, marginBottom: 12 }}>Current doctors ({doctors.length})</h3>
      {loading && <p className="muted">Loading...</p>}
      <div className="flex-col gap-10">
        {doctors.map((d) => (
          <div key={d._id} className="card" style={{ padding: 16 }}>
            <div className="flex justify-between items-center">
              <div>
                <strong>{d.name}</strong>
                <span className="muted" style={{ marginLeft: 8, fontSize: 14 }}>{d.specialty}</span>
              </div>
              <span className="muted" style={{ fontSize: 13.5 }}>{d.experienceYears} yrs · ₹{d.fee}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------- Video Call Requests tab ----------
const VideoCallsTab = () => {
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    api.getActiveEmergencyCalls()
      .then((data) => setCalls(data.calls))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // Poll every 5 seconds so a new incoming call shows up without
    // the admin having to manually refresh — this is what actually
    // makes the video call feature work end-to-end.
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleJoin = async (call) => {
    try {
      await api.updateEmergencyCallStatus(call._id, 'Joined');
      window.open(`https://meet.jit.si/${call.roomId}`, '_blank', 'noopener,noreferrer');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEnd = async (call) => {
    try {
      await api.updateEmergencyCallStatus(call._id, 'Ended');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <p className="muted" style={{ marginBottom: 24 }}>
        Live emergency video requests from patients. This list refreshes automatically every few seconds.
      </p>

      {error && <div className="alert alert-severe">{error}</div>}
      {loading && <p className="muted">Loading...</p>}

      <div className="flex-col gap-16">
        {calls.map((call) => (
          <div key={call._id} className="card">
            <div className="flex justify-between items-center" style={{ marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
              <div>
                <h3 style={{ fontSize: 17, marginBottom: 2 }}>{call.patient?.name}</h3>
                <p className="muted" style={{ fontSize: 13.5 }}>
                  {call.patient?.email}{call.condition ? ` · ${call.condition}` : ''}
                </p>
              </div>
              <span className={`badge ${call.status === 'Waiting' ? 'badge-severe' : 'badge-mild'}`}>
                {call.status === 'Waiting' ? 'Waiting to be joined' : 'Joined'}
              </span>
            </div>
            <div className="flex gap-8">
              <button className="btn btn-sm btn-danger" onClick={() => handleJoin(call)}>
                {call.status === 'Waiting' ? 'Join call' : 'Rejoin call'}
              </button>
              <button className="btn btn-sm btn-outline" onClick={() => handleEnd(call)}>
                Mark ended
              </button>
            </div>
          </div>
        ))}

        {!loading && calls.length === 0 && (
          <p className="muted">No active video call requests right now.</p>
        )}
      </div>
    </div>
  );
};

// ---------- Ambulance requests tab ----------
const AmbulanceRequestsTab = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    api.getActiveAmbulanceRequests()
      .then((data) => setRequests(data.requests || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.updateAmbulanceRequestStatus(id, status);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return <div>
    <p className="muted" style={{ marginBottom: 24 }}>Live ambulance requests. Dispatch the closest available vehicle and update its status here.</p>
    {error && <div className="alert alert-severe">{error}</div>}
    {loading && <p className="muted">Loading...</p>}
    <div className="flex-col gap-16">
      {requests.map((request) => (
        <div key={request._id} className="card">
          <div className="flex justify-between items-center" style={{ marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h3 style={{ fontSize: 17, marginBottom: 2 }}>{request.patient?.name} · {request.ambulanceType}</h3>
              <p className="muted" style={{ fontSize: 13.5 }}>{request.phone} · {request.patient?.email}</p>
            </div>
            <span className={`badge ${request.status === 'Requested' ? 'badge-severe' : 'badge-moderate'}`}>{request.status}</span>
          </div>
          {request.condition && <p style={{ fontSize: 13, marginBottom: 8 }}>Condition: <strong>{request.condition}</strong></p>}
          {request.location?.lat && <a href={`https://www.google.com/maps?q=${request.location.lat},${request.location.lng}`} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm" style={{ marginBottom: 10 }}>Open location</a>}
          <div className="flex gap-8">
            {request.status === 'Requested' && <button className="btn btn-sm btn-primary" onClick={() => updateStatus(request._id, 'Dispatched')}>Dispatch ambulance</button>}
            {request.status === 'Dispatched' && <button className="btn btn-sm btn-outline" onClick={() => updateStatus(request._id, 'Completed')}>Mark completed</button>}
            <button className="btn btn-sm btn-danger" onClick={() => updateStatus(request._id, 'Cancelled')}>Cancel</button>
          </div>
        </div>
      ))}
      {!loading && requests.length === 0 && <p className="muted">No active ambulance requests right now.</p>}
    </div>
  </div>;
};

// ---------- Main dashboard with tabs ----------
const AdminDashboard = () => {
  const [tab, setTab] = useState('appointments');

  return (
    <div className="page">
      <div className="container">
        <div className="section-eyebrow">Admin</div>
        <h1 style={{ fontSize: 30, marginBottom: 20 }}>Admin Dashboard</h1>

        <AdminOverview />

        <div className="flex gap-8" style={{ marginBottom: 28 }}>
          <button
            className="btn btn-sm"
            onClick={() => setTab('appointments')}
            style={{
              background: tab === 'appointments' ? 'var(--primary)' : 'var(--surface-sunk)',
              color: tab === 'appointments' ? '#fff' : 'var(--text)',
              border: '1px solid ' + (tab === 'appointments' ? 'var(--primary)' : 'var(--border)'),
            }}
          >
            Appointments
          </button>
          <button
            className="btn btn-sm"
            onClick={() => setTab('doctors')}
            style={{
              background: tab === 'doctors' ? 'var(--primary)' : 'var(--surface-sunk)',
              color: tab === 'doctors' ? '#fff' : 'var(--text)',
              border: '1px solid ' + (tab === 'doctors' ? 'var(--primary)' : 'var(--border)'),
            }}
          >
            Manage Doctors
          </button>
          <button
            className="btn btn-sm"
            onClick={() => setTab('video')}
            style={{
              background: tab === 'video' ? 'var(--primary)' : 'var(--surface-sunk)',
              color: tab === 'video' ? '#fff' : 'var(--text)',
              border: '1px solid ' + (tab === 'video' ? 'var(--primary)' : 'var(--border)'),
            }}
          >
            Video Requests
          </button>
          <button
            className="btn btn-sm"
            onClick={() => setTab('ambulance')}
            style={{
              background: tab === 'ambulance' ? 'var(--primary)' : 'var(--surface-sunk)',
              color: tab === 'ambulance' ? '#fff' : 'var(--text)',
              border: '1px solid ' + (tab === 'ambulance' ? 'var(--primary)' : 'var(--border)'),
            }}
          >
            Ambulance Requests
          </button>
        </div>

        {tab === 'appointments' && <AppointmentsTab />}
        {tab === 'doctors' && <DoctorsTab />}
        {tab === 'video' && <VideoCallsTab />}
        {tab === 'ambulance' && <AmbulanceRequestsTab />}
      </div>
    </div>
  );
};

export default AdminDashboard;
